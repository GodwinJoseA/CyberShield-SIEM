$ErrorActionPreference = "SilentlyContinue"
$projectRoot = $PSScriptRoot
$state = Join-Path $projectRoot ".cybershield"
$backendPidFile = Join-Path $state "backend.pid"

if (Test-Path $backendPidFile) {
    $pidToStop = Get-Content $backendPidFile
    if ($pidToStop -and [int]$pidToStop -gt 4) {
        Stop-Process -Id [int]$pidToStop -Force
    }
    Remove-Item $backendPidFile -Force
}

# Stop any non-system process listening on port 8000
$conns = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
foreach ($conn in $conns) {
    if ($conn.OwningProcess -gt 4) {
        Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "CyberShield SIEM stopped successfully." -ForegroundColor Yellow
