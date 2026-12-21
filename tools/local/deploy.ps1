# Run in PowerShell 7 after building frontend and publishing BatonLocal.cs.
$ErrorActionPreference = 'Stop'
$homeDir = Join-Path $env:LOCALAPPDATA BatonLocal
$exe = Join-Path $homeDir BatonLocal.exe
$build = Join-Path $PSScriptRoot '../../frontend/dist/baton/browser'
if (!(Test-Path "$build/index.html") -or !(Test-Path $exe)) { throw 'Build the site and host first.' }
if ('127.0.0.3' -notin [Net.Dns]::GetHostAddresses('baton.local').IPAddressToString) {
    throw 'Map baton.local to 127.0.0.3 in the Windows hosts file first.'
}
$cert = Get-ChildItem Cert:/CurrentUser/My | Where-Object {
    $_.FriendlyName -eq 'Baton local HTTPS' -and $_.HasPrivateKey -and
    $_.Subject -eq 'CN=baton.local' -and $_.NotAfter -gt (Get-Date).AddDays(7)
} | Sort-Object NotAfter -Descending | Select-Object -First 1
if (!$cert) {
    $cert = New-SelfSignedCertificate -DnsName baton.local -CertStoreLocation Cert:/CurrentUser/My `
        -FriendlyName 'Baton local HTTPS' -KeyExportPolicy NonExportable -NotAfter (Get-Date).AddDays(180)
    $roots = [Security.Cryptography.X509Certificates.X509Store]::new('Root','CurrentUser')
    $roots.Open('ReadWrite')
    try { $roots.Add([Security.Cryptography.X509Certificates.X509Certificate2]::new($cert.RawData)) }
    finally { $roots.Close() }
}
$running = Get-Process -Name BatonLocal -ErrorAction SilentlyContinue | Where-Object Path -eq $exe
if ($running) { $running | Stop-Process }
$web = Join-Path $homeDir wwwroot
New-Item -ItemType Directory -Path $web -Force | Out-Null
Copy-Item "$build/*" $web -Recurse -Force
Start-Process -FilePath $exe -ArgumentList $cert.Thumbprint -WindowStyle Hidden
Start-Sleep -Seconds 2
(Invoke-WebRequest https://baton.local/).StatusCode
