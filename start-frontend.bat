@echo off
echo ========================================
echo Starting Frontend Server...
echo ========================================
echo.

cd client

echo Checking dependencies...
if not exist "node_modules" (
    echo Installing all dependencies...
    call npm install
) else (
    echo Dependencies found, ensuring up to date...
    call npm install --silent
)
echo.

echo ========================================
echo Frontend server starting on port 5173
echo Application: http://localhost:5173
echo ========================================
echo.

call npm run dev

