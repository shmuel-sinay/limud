@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Limud self-check
echo Checking the course on this computer. This takes about a minute...
echo.
(
  echo ===== 1. Every answer, run for real =====
  "python\python.exe" -X utf8 "app\selftest\check_lessons.py"
  echo.
  echo ===== 2. Every lesson opened in the window version =====
  "python\python.exe" -X utf8 "app\selftest\smoke_desktop.py"
) > check_result.txt 2>&1
type check_result.txt
echo.
echo The result was saved to check_result.txt (next to this file).
pause
