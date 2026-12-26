@echo off
cd /d "%~dp0"
call npm install
start "" /min cmd /c "timeout /t 8 >nul & start http://localhost:3000"
call npm run dev
pause
