@echo off
echo ========================================
echo Starting Backend Server...
echo ========================================
echo.

cd server

echo Checking for virtual environment...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Checking dependencies...
pip install -r requirements.txt --quiet

echo.
echo ========================================
echo Backend server starting on port 8000
echo API Documentation: http://localhost:8000/docs
echo ========================================
echo.

python main.py

