@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Limud self-check
echo Checking every answer in the course on this computer. This takes about a minute...
echo.
"python\python.exe" -X utf8 "app\selftest\check_lessons.py" > check_result.txt 2>&1
type check_result.txt
echo.
echo The result was saved to check_result.txt (next to this file).
pause
