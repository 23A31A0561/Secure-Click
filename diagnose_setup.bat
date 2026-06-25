@echo off
echo ===================================================
echo SecureClick System Diagnosis Utility
echo ===================================================
echo.

set LOG_FILE=diagnosis_report.txt
echo SecureClick Diagnosis Report > %LOG_FILE%
echo Date: %date% %time% >> %LOG_FILE%
echo --------------------------------------------------- >> %LOG_FILE%

echo Checking system tools...

python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is NOT installed or NOT on your PATH. >> %LOG_FILE%
    echo Python: Missing
) else (
    for /f "delims=" %%i in ('python --version') do set pyver=%%i
    echo [OK] Python is installed: %%pyver%% >> %LOG_FILE%
    echo Python: OK (%%pyver%%)
)

node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT installed or NOT on your PATH. >> %LOG_FILE%
    echo Node.js: Missing
) else (
    for /f "delims=" %%i in ('node --version') do set nodever=%%i
    echo [OK] Node.js is installed: %%nodever%% >> %LOG_FILE%
    echo Node.js: OK (%%nodever%%)
)

npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is NOT installed or NOT on your PATH. >> %LOG_FILE%
    echo npm: Missing
) else (
    for /f "delims=" %%i in ('npm --version') do set npmver=%%i
    echo [OK] npm is installed: %%npmver%% >> %LOG_FILE%
    echo npm: OK (%%npmver%%)
)

echo.
echo Checking project directories...

if not exist backend\main.py (
    echo [ERROR] backend\main.py was not found. >> %LOG_FILE%
    echo Backend main: Missing
) else (
    echo [OK] backend\main.py found. >> %LOG_FILE%
    echo Backend main: OK
)

if not exist frontend\package.json (
    echo [ERROR] frontend\package.json was not found. >> %LOG_FILE%
    echo Frontend config: Missing
) else (
    echo [OK] frontend\package.json found. >> %LOG_FILE%
    echo Frontend config: OK
)

if not exist frontend\node_modules (
    echo [ERROR] frontend\node_modules is missing. Run install_dependencies.bat first! >> %LOG_FILE%
    echo Frontend Node Packages: Missing
) else (
    echo [OK] frontend\node_modules folder found. >> %LOG_FILE%
    echo Frontend Node Packages: OK
)

echo.
echo ---------------------------------------------------
echo Diagnosis complete!
echo A report has been saved to "diagnosis_report.txt".
echo.
echo Please review "diagnosis_report.txt" or share its content.
echo ---------------------------------------------------
pause
