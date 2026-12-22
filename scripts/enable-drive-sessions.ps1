# Run locally from an interactive terminal. All secrets are entered only
# through Wrangler's own masked prompt, never as PowerShell arguments.
[CmdletBinding()]
param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $root
try {
    $config = 'backend/wrangler.jsonc'
    $service = 'https://learning-lab-history.oxsum324-learning.workers.dev/config'
    $cli = @('--yes','wrangler@4.149.0')
    $worker = Get-Content -LiteralPath $config -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($worker.name -ne 'learning-lab-history') { throw 'Unexpected worker name' }
    $origin = @{Origin = 'https://oxsum324.github.io'}
    $live = Invoke-RestMethod -Uri $service -Headers $origin
    if (-not $live.ready -or $live.clientId -ne $worker.vars.GOOGLE_CLIENT_ID) {
        throw 'The deployed OAuth client does not match this project.'
    }
    & npx.cmd @cli deploy --config $config --dry-run --outdir output/drive-worker-check
    if ($LASTEXITCODE) { throw 'Worker build failed.' }
    if ($CheckOnly) {
        Write-Output ('Production device renewal enabled: ' + [bool]$live.deviceSessions)
        return
    }
    $identity = & npx.cmd @cli whoami --config $config
    if ($LASTEXITCODE -or -not ($identity | Select-String 'logged in with')) {
        & npx.cmd @cli login --scopes account:read user:read workers_scripts:write
        if ($LASTEXITCODE) { throw 'Cloudflare login was not completed.' }
    }
    $names = & npx.cmd @cli secret list --config $config --format json
    if ($LASTEXITCODE) { throw 'Cannot verify existing Worker secrets.' }
    $keys = @((($names -join [Environment]::NewLine) | ConvertFrom-Json) | ForEach-Object { $_.name })
    if ($keys -notcontains 'ALLOWED_EMAIL') { throw 'Check the Cloudflare account and allowed email setting.' }
    if ($keys -notcontains 'GOOGLE_CLIENT_SECRET') {
        Write-Output 'Enter the Google OAuth web client secret in Wrangler. Do not paste it into chat.'
        & npx.cmd @cli secret put GOOGLE_CLIENT_SECRET --config $config
        if ($LASTEXITCODE) { throw 'Google OAuth secret was not configured.' }
    }
    & npx.cmd @cli deploy --config $config
    if ($LASTEXITCODE) { throw 'Worker deployment failed.' }
    for ($i = 0; $i -lt 12; $i++) {
        Start-Sleep -Seconds 4
        $live = Invoke-RestMethod -Uri $service -Headers $origin
        if ($live.ready -and $live.deviceSessions -and $live.clientId -eq $worker.vars.GOOGLE_CLIENT_ID) {
            Write-Output 'Device renewal enabled. Authorize each personal browser once.'
            return
        }
    }
    throw 'Deployment has not yet confirmed device renewal support.'
} finally {
    Pop-Location
}
