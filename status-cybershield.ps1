$ErrorActionPreference = "SilentlyContinue"

Write-Host "Checking CyberShield SIEM status..." -ForegroundColor Cyan

try {
    $health = Invoke-RestMethod "http://127.0.0.1:8000/health" -TimeoutSec 2
    if ($health.status -eq "healthy") {
        Write-Host "[OK] CyberShield backend is healthy at http://127.0.0.1:8000" -ForegroundColor Green
    } else {
        Write-Host "[WARN] CyberShield backend returned: $($health.status)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "[OFFLINE] CyberShield backend is not responding on port 8000." -ForegroundColor Red
}

try {
    $status = Invoke-RestMethod "http://127.0.0.1:8000/api/system/status" -TimeoutSec 3
    Write-Host "System Diagnostics:" -ForegroundColor Cyan
    Write-Host ($status.dependencies | ConvertTo-Json -Depth 3)
} catch {}
