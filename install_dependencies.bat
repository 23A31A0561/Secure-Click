@echo off
echo ===================================================
echo Installing SecureClick Dependencies...
echo ===================================================
echo.
echo [1/2] Installing Backend Python Requirements...
cd backend
python -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo.
    echo [WARNING] Python dependencies installation failed. 
    echo Ensure Python is installed and pip is on your PATH.
) else (
    echo Backend requirements installed successfully.
)
cd ..

echo.
echo [2/2] Installing Frontend Node Packages...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [WARNING] Node dependencies installation failed.
    echo Ensure Node.js and npm are installed and on your PATH.
) else (
    echo Frontend packages installed successfully.
)
cd ..

echo.
echo Setup completed. Press any key to exit.
pause > nul
