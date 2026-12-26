@echo off
cd /d "%~dp0"

echo Checking if One Point Dashboard server is already running on port 4174...
netstat -ano | findstr ":4174" | findstr "LISTENING" >nul
if errorlevel 1 (
    echo Starting One Point Standalone Dashboard server on port 4174...
    start "One Point Service OS - Dashboard (4174)" cmd /k "node server.js"
    timeout /t 2 /nobreak >nul
) else (
    echo Dashboard server already running on port 4174.
)

start http://localhost:4174/dashboard/
