[CmdletBinding()]
param(
    [switch]$Build
)

$ErrorActionPreference = "Stop"
$projectRoot = $PSScriptRoot
$state = Join-Path $projectRoot ".cybershield"
$logs = Join-Path $projectRoot "logs"
$backendPidFile = Join-Path $state "backend.pid"
New-Item -ItemType Directory -Force -Path $state, $logs | Out-Null

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " Starting CyberShield SIEM System       " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Check if backend port 8000 is occupied by a running server
$portConns = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.OwningProcess -gt 4 }
if ($portConns) {
    try {
        $health = Invoke-RestMethod "http://127.0.0.1:8000/health" -TimeoutSec 2
        if ($health.status -eq "healthy" -and -not $Build) {
            Write-Host "CyberShield backend is already running at http://127.0.0.1:8000" -ForegroundColor Green
            Write-Host "Opening web browser..." -ForegroundColor Green
            Start-Process "http://127.0.0.1:8000"
            exit 0
        }
    } catch {
        foreach ($c in $portConns) {
            Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Seconds 1
    }
}

if (Test-Path $backendPidFile) {
    Remove-Item $backendPidFile -Force -ErrorAction SilentlyContinue
}

# 2. Check Python virtual environment
$python = Join-Path $projectRoot "backend\venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    throw "Python virtual environment not found at $python. Run: cd backend; python -m venv venv"
}

# 3. Frontend rebuild logic
$distHtml = Join-Path $projectRoot "frontend\dist\index.html"
$needsBuild = $Build.IsPresent -or (-not (Test-Path $distHtml))

if (-not $needsBuild) {
    $distTime = (Get-Item $distHtml).LastWriteTime
    $srcFiles = Get-ChildItem -Path (Join-Path $projectRoot "frontend\src") -Recurse -File -ErrorAction SilentlyContinue
    $pkgJson = Join-Path $projectRoot "frontend\package.json"
    $pkgLock = Join-Path $projectRoot "frontend\package-lock.json"

    if ($pkgJson -and (Get-Item $pkgJson).LastWriteTime -gt $distTime) { $needsBuild = $true }
    if ($pkgLock -and (Test-Path $pkgLock) -and (Get-Item $pkgLock).LastWriteTime -gt $distTime) { $needsBuild = $true }

    if (-not $needsBuild) {
        foreach ($file in $srcFiles) {
            if ($file.LastWriteTime -gt $distTime) {
                $needsBuild = $true
                break
            }
        }
    }
}

if ($needsBuild) {
    $npm = Get-Command npm.cmd -ErrorAction SilentlyContinue
    if ($npm) {
        Write-Host "Rebuilding CyberShield frontend bundle..." -ForegroundColor Yellow
        Push-Location (Join-Path $projectRoot "frontend")
        try {
            & $npm.Source run build
            if ($LASTEXITCODE -ne 0) {
                throw "Frontend build failed with code $LASTEXITCODE"
            }
        } finally {
            Pop-Location
        }
    } else {
        Write-Host "Warning: npm command not found; skipping frontend rebuild." -ForegroundColor Yellow
    }
}

# 4. Launch backend in background process
Start-Process powershell.exe -WindowStyle Hidden -ArgumentList @(
  "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", (Join-Path $projectRoot "scripts\run-cybershield.ps1"), "-ProjectRoot", $projectRoot
)

Write-Host "Waiting for CyberShield backend health check at http://127.0.0.1:8000/health..." -ForegroundColor Yellow
$logFile = Join-Path $logs "backend.log"

for ($attempt = 1; $attempt -le 30; $attempt++) {
    try {
        $health = Invoke-RestMethod "http://127.0.0.1:8000/health" -TimeoutSec 2
        if ($health.status -eq "healthy") {
            Write-Host "CyberShield SIEM started successfully!" -ForegroundColor Green
            Write-Host "Dashboard URL: http://127.0.0.1:8000" -ForegroundColor Green
            Start-Process "http://127.0.0.1:8000"
            exit 0
        }
    } catch {}
    Start-Sleep -Seconds 1
}

Write-Host "Fatal Error: CyberShield backend failed to start." -ForegroundColor Red
if (Test-Path $logFile) {
    Write-Host "--- Last 50 lines of backend.log ---" -ForegroundColor Red
    Get-Content $logFile -Tail 50
}
exit 1
