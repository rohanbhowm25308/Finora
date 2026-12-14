@echo off
cd /d "%~dp0"
echo Starting Finora at http://127.0.0.1:5000
py app.py
if errorlevel 1 pause
