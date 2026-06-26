@echo off
echo [ AI_SYSTEM ]: Initializing Institutional ML Environment...

:: Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ ERROR ]: Python not detected in PATH.
    echo Please install Python from https://www.python.org/downloads/
    echo Make sure to check "Add Python to PATH" during installation.
    pause
    exit /b 1
)

:: Install Dependencies
echo [ AI_SYSTEM ]: Installing neural dependencies...
cd ai_service
pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo [ ERROR ]: Dependency installation failed.
    pause
    exit /b 1
)

echo [ SUCCESS ]: Institutional AI Engine ready.
pause
