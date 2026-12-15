@echo off
title RTM English Academy
cd /d "%~dp0"
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Created .env from .env.example - open .env to add your API keys.
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
