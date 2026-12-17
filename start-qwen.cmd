@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 20+ from https://nodejs.org/ and try again. & pause & exit /b 1)
node local/setup.mjs
if errorlevel 1 goto error
set "LOCAL_QWEN=1"
set "HOST=127.0.0.1"
set "PORT=8050"
set "OPEN_GAME=1"
node server/member05.mjs
if not errorlevel 1 exit /b 0
:error
echo Local Qwen did not start. See docs/member05-integration.md for help.
pause
