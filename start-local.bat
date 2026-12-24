@echo off
setlocal
cd /d "%~dp0"
title Credence Bright Labs - Local Website ^& Backend

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo [NODE.JS MISSING]
  echo Node.js is not installed on this Windows PC yet.
  echo.
  echo Please install the free Node.js LTS version from:
  echo   https://nodejs.org/
  echo.
  echo After installing Node.js, double-click start-local.bat again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\vite" (
  echo.
  echo First-time setup: installing required website packages. Please wait...
  echo.
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo [INSTALL ERROR] Could not install packages. Check your internet connection and try again.
    echo.
    pause
    exit /b 1
  )
)

node scripts\start-local.mjs
if errorlevel 1 (
  echo.
  echo Fix the item shown above, then double-click start-local.bat again.
  echo.
  pause
  exit /b 1
)
