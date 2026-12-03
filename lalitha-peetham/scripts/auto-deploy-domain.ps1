# Retries `wrangler deploy` until srilalithapeetam.com is attached to the Worker, then removes
# its own scheduled task. Run by Windows Task Scheduler (task "LalithaPeetam-AutoDeploy").
# It deploys the already-built ./dist only (no rebuild), so half-finished edits are never shipped.
# Log: lalitha-peetham/scripts/auto-deploy.log
$ErrorActionPreference = 'Continue'
$TaskName = 'LalithaPeetam-AutoDeploy'
$Site = Split-Path -Parent $PSScriptRoot
$Log = Join-Path $PSScriptRoot 'auto-deploy.log'
function Write-Log($m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  $m" | Out-File -FilePath $Log -Append -Encoding utf8 }

Set-Location $Site
Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $Site 'dist\_redirects')
Write-Log 'Deploying...'
$out = (& npx.cmd wrangler deploy 2>&1 | Out-String)
$failed = $LASTEXITCODE -ne 0 -or $out -match 'ERROR|only partially updated'
if ($failed) {
  $reason = ($out -split "`n" | Where-Object { $_ -match "Hostname '" } | Select-Object -First 2) -join ' | '
  if (-not $reason) { $reason = 'wrangler deploy failed (run it by hand to see why)' }
  Write-Log "Not attached yet: $($reason.Trim())"
  exit 1
}

# Deploy went through: confirm the domain answers over HTTPS, then stop retrying.
try {
  $r = Invoke-WebRequest -Uri 'https://srilalithapeetam.com/' -UseBasicParsing -TimeoutSec 30
  Write-Log "SUCCESS: srilalithapeetam.com is live (HTTP $($r.StatusCode)). Removing scheduled task."
  schtasks.exe /Delete /TN $TaskName /F | Out-Null
} catch {
  Write-Log "Deployed, but https://srilalithapeetam.com is not answering yet (certificate may still be issuing): $($_.Exception.Message)"
}
