@echo off
title BookStore System - Startup Script
echo ==============================================================================
echo                 STARTING BOOKSTORE MANAGEMENT SYSTEM
echo ==============================================================================
echo.

echo [1/4] Setting up SQL Server Database...
sqlcmd -S localhost\SQLEXPRESS -E -i database\schema.sql
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Database schema execution failed. Please verify SQLEXPRESS is running.
) else (
    echo Database schema initialized.
)

sqlcmd -S localhost\SQLEXPRESS -E -i database\seed.sql
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Database seeding failed.
) else (
    echo Database seeded successfully.
)
echo.

echo [2/4] Building C# Backend Solution...
cd services
dotnet build BookStore.slnx
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed! Exiting.
    pause
    exit /b %ERRORLEVEL%
)
cd ..
echo C# Solution built successfully.
echo.

echo [3/4] Starting C# Microservices in background...
echo Starting AuthService (Port 5001)...
start "BookStore - AuthService" cmd /k "cd services\AuthService && dotnet run"

echo Starting OrderService (Port 5002)...
start "BookStore - OrderService" cmd /k "cd services\OrderService && dotnet run"

echo Starting InventoryService (Port 5003)...
start "BookStore - InventoryService" cmd /k "cd services\InventoryService && dotnet run"

echo Starting ReportService (Port 5004)...
start "BookStore - ReportService" cmd /k "cd services\ReportService && dotnet run"
echo.

echo [4/4] Starting React Frontend in background...
start "BookStore - React Frontend" cmd /k "cd web && npm run dev"
echo.

echo Waiting 5 seconds for services to initialize...
timeout /t 5 /nobreak

echo Opening application in your default browser...
start http://localhost:3000

echo ==============================================================================
echo BookStore System is now running!
echo Please keep all command prompt windows open to maintain the system connections.
echo ==============================================================================
pause
