# Run in PowerShell 7 after building frontend and publishing BatonLocal.cs.
param([switch]$Rollback, [switch]$Automatic)
$ErrorActionPreference = 'Stop'
$homeDir = Join-Path $env:LOCALAPPDATA BatonLocal
$exe = Join-Path $homeDir BatonLocal.exe
$build = Join-Path $PSScriptRoot '../../frontend/dist/baton/browser'
if ($Automatic -and !(Test-Path "$homeDir/active.txt")) { return }
if (!(Test-Path $exe)) { throw 'Publish the static host first.' }
if ('127.0.0.3' -notin [Net.Dns]::GetHostAddresses('baton.local').IPAddressToString) {
    throw 'Map baton.local to 127.0.0.3 in the Windows hosts file first.'
}
$cert = Get-ChildItem Cert:/CurrentUser/My | Where-Object {
    $_.FriendlyName -eq 'Baton local HTTPS' -and $_.HasPrivateKey -and
    $_.Subject -eq 'CN=baton.local' -and $_.NotAfter -gt (Get-Date).AddDays(7)
} | Sort-Object NotAfter -Descending | Select-Object -First 1
if ($Automatic -and (!$cert -or !(Test-Path "Cert:/CurrentUser/Root/$($cert.Thumbprint)"))) {
    throw 'Run a manual deployment to renew the local certificate.'
}
if (!$cert) {
    $cert = New-SelfSignedCertificate -DnsName baton.local -CertStoreLocation Cert:/CurrentUser/My `
        -FriendlyName 'Baton local HTTPS' -KeyExportPolicy NonExportable -NotAfter (Get-Date).AddDays(180)
}
if (!(Test-Path "Cert:/CurrentUser/Root/$($cert.Thumbprint)")) {
    $roots = [Security.Cryptography.X509Certificates.X509Store]::new('Root','CurrentUser')
    $roots.Open('ReadWrite')
    try { $roots.Add([Security.Cryptography.X509Certificates.X509Certificate2]::new($cert.RawData)) }
    finally { $roots.Close() }
}
$current = Get-Content "$homeDir/active.txt" -ErrorAction SilentlyContinue
if ($Rollback) {
    $candidate = Get-Content "$homeDir/previous.txt"
} else {
    if ($Automatic) {
        npm run build
        if ($LASTEXITCODE) { throw 'Build failed' }
    }
    $version = Get-Content "$PSScriptRoot/../../VERSION"
    if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid release' }
    $candidate = "$version-$([guid]::NewGuid())"
    $main = Get-ChildItem "$build/main-*.js"
    if ($main.Count -ne 1 -or !(Select-String -LiteralPath $main.FullName -SimpleMatch $version -Quiet)) {
        throw 'Rebuild the frontend for this version.'
    }
    Copy-Item -LiteralPath $build -Destination "$homeDir/$candidate" -Recurse
}
function Start-BatonRelease([string]$release) {
    if ($release -notmatch '^\d+\.\d+\.\d+-[a-f0-9-]{36}$' -or !(Test-Path "$homeDir/$release/index.html")) {
        throw 'Missing or invalid release'
    }
    Get-Process -Name BatonLocal -ErrorAction SilentlyContinue | Where-Object Path -eq $exe | Stop-Process
    $process = Start-Process -FilePath $exe -ArgumentList $cert.Thumbprint,$release -WindowStyle Hidden -PassThru
    Start-Sleep -Seconds 2
    if ($process.HasExited) { throw 'Static host stopped during startup.' }
    $page = Invoke-WebRequest https://baton.local/connect -TimeoutSec 8
    $asset = (Get-ChildItem "$homeDir/$release/main-*.js").Name
    if (!$page.Content.Contains($asset) -or (Invoke-WebRequest "https://baton.local/$asset").StatusCode -ne 200) {
        throw 'Unexpected release assets'
    }
}
try { Start-BatonRelease $candidate }
catch {
    if ($current) { Start-BatonRelease $current }
    throw
}
if ($current) { Set-Content "$homeDir/previous.txt" $current }
Set-Content "$homeDir/active.txt" $candidate
$startup = [Environment]::GetFolderPath('Startup')
$link = (New-Object -ComObject WScript.Shell).CreateShortcut("$startup/BatonLocal.lnk")
$link.TargetPath = $exe
$link.Arguments = "$($cert.Thumbprint) $candidate"
$link.WindowStyle = 7
$link.Save()
Write-Output "Serving $candidate at https://baton.local"
