@echo off
setlocal enabledelayedexpansion

echo 🚀 Setting up Scalable Web App - Frontend Developer Internship Assignment
echo ==========================================================================

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ and try again.
    pause
    exit /b 1
)

REM Get Node.js version
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js version %NODE_VERSION% detected

REM Check if MongoDB is available
where mongod >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ MongoDB detected
) else (
    echo ⚠️  MongoDB not detected. Make sure MongoDB is installed and running, or update the connection string in backend\.env
)

REM Install root dependencies
echo 📦 Installing root dependencies...
call npm install

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
call npm install
cd ..

REM Install frontend dependencies  
echo 📦 Installing frontend dependencies...
cd frontend
call npm install
cd ..

REM Create environment file if it doesn't exist
if not exist backend\.env (
    echo 📝 Creating backend environment file...
    copy backend\.env.example backend\.env
    echo ⚠️  Please update backend\.env with your MongoDB connection string and other settings
)

REM Create frontend environment file if it doesn't exist
if not exist frontend\.env (
    echo 📝 Creating frontend environment file...
    (
        echo REACT_APP_API_URL=http://localhost:5000/api
        echo REACT_APP_APP_NAME=TaskFlow
        echo REACT_APP_VERSION=1.0.0
    ) > frontend\.env
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo Next steps:
echo 1. Update backend\.env with your MongoDB connection string
echo 2. Start MongoDB service
echo 3. Run 'npm run dev' to start both frontend and backend
echo.
echo Available commands:
echo   npm run dev          - Start both frontend and backend in development mode
echo   npm run server       - Start backend only
echo   npm run client       - Start frontend only
echo   npm run install-all  - Reinstall all dependencies
echo.
echo 🌐 Application URLs:
echo   Frontend: http://localhost:3000
echo   Backend API: http://localhost:5000/api
echo   API Health: http://localhost:5000/api/health
echo.
echo 📚 Documentation:
echo   API Docs: docs\API-Documentation.md
echo   Postman Collection: docs\postman-collection.json
echo   Scaling Notes: docs\SCALING-NOTES.md
echo.
echo Happy coding! 🚀

pause
