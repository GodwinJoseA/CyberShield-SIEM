param([string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot))

$ErrorActionPreference = "Stop"
$logs = Join-Path $ProjectRoot "logs"
$state = Join-Path $ProjectRoot ".cybershield"
New-Item -ItemType Directory -Force -Path $logs, $state | Out-Null

$backendPidFile = Join-Path $state "backend.pid"
Set-Content -Path $backendPidFile -Value $PID -NoNewline

$python = Join-Path $ProjectRoot "backend\venv\Scripts\python.exe"
if (-not (Test-Path $python)) { throw "Python virtual environment not found: $python" }

$logFile = Join-Path $logs "backend.log"

try {
  "[$(Get-Date -Format o)] Starting CyberShield backend process (PID $PID)" | Add-Content $logFile
  & $python -m uvicorn main:app --host 127.0.0.1 --port 8000 --app-dir (Join-Path $ProjectRoot "backend") *>> $logFile
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0) {
    "[$(Get-Date -Format o)] Backend server exited with error code $exitCode" | Add-Content $logFile
    exit $exitCode
  }
} finally {
  Remove-Item $backendPidFile -Force -ErrorAction SilentlyContinue
}
