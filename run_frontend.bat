@echo off
echo ===================================================
echo Starting SecureClick Next.js Frontend...
echo ===================================================
cd frontend
npm run dev
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to start frontend server.
    echo 1. Ensure Node.js is installed: https://nodejs.org/
    echo 2. Ensure Node.js is added to your Windows PATH.
    echo 3. Run: npm install (to install dependencies)
    echo.
    pause
)
