@echo off
title chaiY server (keep this window open)
cd /d "%~dp0"
set PORT=3000
rem Remove "rem" on the next line and set your own owner password BEFORE the first run
rem set OWNER_PASSWORD=YourPasswordHere
:loop
node server.js
echo Server stopped. Restarting in 5 seconds...
timeout /t 5 >nul
goto loop
