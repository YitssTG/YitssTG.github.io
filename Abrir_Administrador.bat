@echo off
cd /d "%~dp0"
start "Portfolio Manager" cmd /k "npm run admin"
timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:4177/"
