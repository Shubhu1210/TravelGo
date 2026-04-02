@echo off
setlocal
cd /d %~dp0

echo ======================================================
echo           TravelGo - Starting Application          
echo ======================================================
echo.
echo [1/2] Starting Backend Server (Port 5000)...
start "TravelGo Backend" cmd /k "cd backend && npm run dev"

echo [2/2] Starting Frontend Application (Port 5173)...
start "TravelGo Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ======================================================
echo SUCCESS: Both servers are booting up in separate windows.
echo.
echo 1. Backend: http://localhost:5000
echo 2. Frontend: http://localhost:5173
echo.
echo NOTE: Keep this window and the others open during use.
echo ======================================================
pause
