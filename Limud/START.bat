@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Limud
echo Starting Limud (desktop window)...
echo Keep this window open (you can minimize it).
"python\python.exe" -X utf8 "app\desktop.py"
if errorlevel 1 (
  echo.
  echo Limud closed with an error. Send a photo of this window.
  pause
)
