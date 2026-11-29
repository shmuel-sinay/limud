@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Limud
echo Starting Limud in the browser...
echo Keep this window open while learning (you can minimize it).
"python\python.exe" -X utf8 "app\server.py"
if errorlevel 1 (
  echo.
  echo Limud closed with an error. Send a photo of this window.
)
echo.
echo Limud stopped. Press any key to close.
pause >nul
