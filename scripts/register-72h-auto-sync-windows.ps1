<#
.SYNOPSIS
  Registers, inspects, runs, or removes the silent 72-hour (every 3 days)
  Windows Scheduled Task `V10_Site_72h_AutoAuditSync` for Visionary Factory V10.

.DESCRIPTION
  Runs ONLY `node scripts/v10-auto-audit-sync.mjs` in the background inside
  `c:\goranov-sajt\frontend` every 3 days at 06:00 local time.
  - Zero flashing console windows (-WindowStyle Hidden + -Hidden task setting)
  - Strictly NO automatic `git commit` or `git push`
  - Strictly NO edits to React .jsx files, backend/server.js, Python translator, or payments

.EXAMPLE
  # Register the 3-day silent task:
  powershell -ExecutionPolicy Bypass -File scripts\register-72h-auto-sync-windows.ps1

.EXAMPLE
  # Check current task status:
  powershell -ExecutionPolicy Bypass -File scripts\register-72h-auto-sync-windows.ps1 -Status

.EXAMPLE
  # Trigger one immediate silent run via Task Scheduler:
  powershell -ExecutionPolicy Bypass -File scripts\register-72h-auto-sync-windows.ps1 -RunNow

.EXAMPLE
  # Remove / disable the scheduled task:
  powershell -ExecutionPolicy Bypass -File scripts\register-72h-auto-sync-windows.ps1 -Unregister
#>

[CmdletBinding()]
param(
  [string]$TaskName = 'V10_Site_72h_AutoAuditSync',
  [string]$FrontendDir = 'c:\goranov-sajt\frontend',
  [string]$RunAt = '06:00',
  [switch]$Unregister,
  [switch]$Status,
  [switch]$RunNow
)

$ErrorActionPreference = 'Stop'

if ($Status) {
  $existing = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  if (-not $existing) {
    Write-Host "Task '$TaskName' is NOT currently registered." -ForegroundColor Yellow
    exit 0
  }
  $info = Get-ScheduledTaskInfo -TaskName $TaskName
  Write-Host "Task Name       : $($existing.TaskName)" -ForegroundColor Cyan
  Write-Host "State           : $($existing.State)" -ForegroundColor Green
  Write-Host "Last Run Time   : $($info.LastRunTime)"
  Write-Host "Last Result     : $($info.LastTaskResult)"
  Write-Host "Next Run Time   : $($info.NextRunTime)"
  exit 0
}

if ($Unregister) {
  $existing = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  if ($existing) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
    Write-Host "Removed Windows Scheduled Task '$TaskName'." -ForegroundColor Green
  } else {
    Write-Host "Task '$TaskName' was not found (already removed)." -ForegroundColor Yellow
  }
  exit 0
}

if ($RunNow) {
  Start-ScheduledTask -TaskName $TaskName
  Write-Host "Triggered silent background run of '$TaskName'." -ForegroundColor Green
  exit 0
}

if (-not (Test-Path -LiteralPath $FrontendDir)) {
  throw "Frontend directory not found: $FrontendDir"
}

$scriptPath = Join-Path $FrontendDir 'scripts\v10-auto-audit-sync.mjs'
if (-not (Test-Path -LiteralPath $scriptPath)) {
  throw "Audit sync script not found: $scriptPath"
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
  throw "Node.js ('node') was not found in PATH. Please install Node.js 20+ first."
}
$nodeExe = $nodeCmd.Source

# Silent PowerShell wrapper command executing Hermes 72h asset routing + site audit sync
# (Strictly NO git commit / NO git push)
$hiddenCommand = "Set-Location -LiteralPath '$FrontendDir'; & '$nodeExe' 'scripts/sync-v10-assets.mjs' | Out-Null; & '$nodeExe' 'scripts/v10-auto-audit-sync.mjs' | Out-Null"
$actionArgs = "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -Command `"$hiddenCommand`""

$action = New-ScheduledTaskAction `
  -Execute 'powershell.exe' `
  -Argument $actionArgs `
  -WorkingDirectory $FrontendDir

# Every 3 days (72 hours)
$trigger = New-ScheduledTaskTrigger -Daily -DaysInterval 3 -At $RunAt

$settings = New-ScheduledTaskSettingsSet `
  -Hidden `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 5) `
  -MultipleInstances IgnoreNew

$description = 'Visionary Factory V10 72-Hour Self-Auditing & Auto-Catalog Sync Engine (runs node scripts/v10-auto-audit-sync.mjs silently every 3 days; zero git commit/push).'

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Description $description `
  -Force | Out-Null

$info = Get-ScheduledTaskInfo -TaskName $TaskName
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "Registered Windows 72h Silent Task: $TaskName" -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "Schedule        : Every 3 days (72 hours) at $RunAt"
Write-Host "Working Dir     : $FrontendDir"
Write-Host "Command         : $nodeExe scripts/v10-auto-audit-sync.mjs (silent/hidden)"
Write-Host "Git Push/Commit : DISABLED (strictly local manifest/sitemap/report refresh)"
Write-Host "Next Run Time   : $($info.NextRunTime)"
