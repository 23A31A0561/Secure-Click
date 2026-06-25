@echo off
echo ===================================================
echo Starting SecureClick Backend Server...
echo ===================================================
cd backend
python main.py
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to start backend server.
    echo 1. Ensure Python 3 is installed: https://www.python.org/downloads/
    echo 2. Ensure Python is added to your Windows PATH during installation.
    echo 3. Run: pip install -r requirements.txt
    echo.
    pause
)
