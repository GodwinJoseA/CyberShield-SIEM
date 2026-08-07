& (Join-Path $PSScriptRoot "stop-cybershield.ps1")
Start-Sleep -Seconds 1
& (Join-Path $PSScriptRoot "start-cybershield.ps1")
