@echo off
cd /d D:\CyberShield-SIEM
echo Publishing CyberShield SIEM to GitHub...
echo.
git add -A
git commit -m "Add SOC detections, incident reports, screenshots and security hardening" -m "Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_01T8AGwjLegL1Aotn2Bojg7c"
git push
echo.
echo ==================================================================
echo   DONE. Open: https://github.com/GodwinJoseA/CyberShield-SIEM
echo ==================================================================
pause
