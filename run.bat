@echo off
title Mekor
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python is not installed. Opening the download page...
  start https://www.python.org/downloads/
  pause
  exit /b 1
)
if not exist .venv (
  echo First run: setting things up, this takes a minute...
  python -m venv .venv
)
call .venv\Scripts\activate.bat
python -m pip install -q --disable-pip-version-check -r requirements.txt
python -m mekor
pause
