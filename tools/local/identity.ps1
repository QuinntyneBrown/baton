# Acceptance Test
# Traces to: L2-001, L2-035, L2-036
# Description: Verify two temporary local identities and clean up only their tokens.
$ErrorActionPreference = 'Stop'
$base = 'https://tutti.local'
$origin = 'https://baton.local'
$owner = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$null = Invoke-WebRequest "$base/" -WebSession $owner -MaximumRedirection 0
$csrf = $owner.Cookies.GetCookies([uri]$base)['__Host-Tutti-CSRF'].Value
if (!$csrf) { throw 'Tutti owner session unavailable' }
$headers = @{'X-CSRF-Token'=$csrf; Origin=$base}
$created = @()
try {
    foreach ($label in 'A','B') {
        $body = @{name="Baton test $label $([guid]::NewGuid().ToString('N').Substring(0,8))"; allowedOrigins=@($origin)} | ConvertTo-Json
        $client = Invoke-RestMethod "$base/api/client-tokens" -Method Post -WebSession $owner -Headers $headers -ContentType application/json -Body $body -MaximumRedirection 0
        $created += $client.id
        if (!$client.token -or !$client.id) { throw 'Incomplete client token response' }
        $preflight = @{Origin=$origin; 'Access-Control-Request-Method'='GET'; 'Access-Control-Request-Headers'='authorization'}
        $check = Invoke-WebRequest "$base/api/client" -Method Options -Headers $preflight -MaximumRedirection 0
        if ($check.StatusCode -ne 204 -or $check.Headers['Access-Control-Allow-Origin'] -notcontains $origin) { throw 'Origin not accepted' }
        $auth = @{Origin=$origin; Authorization="Bearer $($client.token)"}
        $response = Invoke-WebRequest "$base/api/client" -Headers $auth -MaximumRedirection 0
        $identity = $response.Content | ConvertFrom-Json
        if ($identity.id -ne $client.id -or $identity.name -ne $client.name -or $response.Headers['Access-Control-Allow-Origin'] -notcontains $origin) { throw 'Identity mismatch' }
        $auth.Origin = 'https://unlisted.invalid'
        $denied = Invoke-WebRequest "$base/api/client" -Headers $auth -MaximumRedirection 0 -SkipHttpErrorCheck
        if ($denied.StatusCode -ne 403 -or $denied.Headers['Access-Control-Allow-Origin']) { throw 'Unexpected origin access' }
        Write-Output "Client $label passed preflight, identity and denied-origin checks"
    }
    if ($created[0] -eq $created[1]) { throw 'Expected separate identities' }
} finally {
    $failed = 0
    foreach ($id in $created) {
        try {
            $null = Invoke-RestMethod "$base/api/client-tokens/$id" -Method Delete -WebSession $owner -Headers $headers -MaximumRedirection 0
        } catch { $failed++ }
    }
    if ($failed) { throw "Could not revoke $failed temporary test clients" }
    Write-Output "Revoked $($created.Count) temporary test clients"
}
