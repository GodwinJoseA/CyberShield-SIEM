$taskName = "CyberShield SIEM"
$script = Join-Path $PSScriptRoot "start-cybershield.ps1"
schtasks.exe /Create /TN $taskName /SC ONLOGON /RL HIGHEST /TR "powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$script`"" /F
Write-Host "Startup task installed. CyberShield will start after you sign in."
