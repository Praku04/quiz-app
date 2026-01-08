@echo off
echo 🚀 Quiz App Quick Start for Windows
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed or not in PATH
    pause
    exit /b 1
)

echo ✅ Node.js and npm are available
echo.

REM Run quick setup
echo 📝 Running quick setup...
call npm run quick-setup
if %errorlevel% neq 0 (
    echo ❌ Setup failed
    pause
    exit /b 1
)

echo.
echo 🚀 Starting the application...
echo.
echo 📋 The app will be available at: http://localhost:5000
echo 🔑 Default login: admin@quizapp.com / Admin123!
echo.
echo ⚠️  Note: You may need to seed the database first
echo    Open another terminal and run: npm run seed
echo.

REM Start the application
call npm start

pause