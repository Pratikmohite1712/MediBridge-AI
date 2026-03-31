@echo off
title MediBridge AI TeleHealth Server Startup
echo =========================================================
echo       Starting MediBridge AI TeleHealth System
echo =========================================================

echo.
echo [1/3] Checking Backend API Server...
cd backend
IF EXIST "venv\Scripts\python.exe" (
    echo [INFO] virtual environment found. Starting FastAPI Backend on Port 8000...
    start "MediBridge Backend API" cmd /k ".\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000"
) ELSE (
    echo [ERROR] Python Virtual Environment not found in backend\venv!
    echo Please make sure the backend is fully initialized.
    echo Backend might fail to start!
)
cd ..

echo.
echo [2/3] Installing Frontend Dependencies...
call npm install
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] NPM install failed! Please check your Node.js setup.
) ELSE (
    echo [INFO] Node framework and dependencies verified.
)

echo.
echo [3/3] Starting Frontend React Server...
echo [INFO] Starting Vite Server on Port 8080 (Switching automatically if blocked)...
start "MediBridge Frontend" cmd /k "npm run dev"

echo.
echo =========================================================
echo                SERVICES LAUNCHED!
echo.
echo Frontend: http://localhost:8080
echo Backend API : http://localhost:8000
echo.
echo * Note: If the browser says 'ERR_CONNECTION_REFUSED', please make sure no old processes are holding the ports!
echo =========================================================
pause
