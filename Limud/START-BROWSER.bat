@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Limud (browser)
echo Starting Limud in the browser...
"python\python.exe" -X utf8 "app\server.py"
echo.
echo Limud stopped. Press any key to close.
pause >nul
