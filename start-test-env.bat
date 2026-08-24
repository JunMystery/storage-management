@echo off
setlocal
echo ===================================================
echo 🧪 Starting Local Storage Manager Test Environment
echo ===================================================
echo.

where docker >nul 2>nul
if %errorlevel% equ 0 (
    docker info >nul 2>nul
    if %errorlevel% equ 0 (
        echo [INFO] Docker daemon detected. Spinning up full containerized test stack...
        docker compose up --build
        goto end
    )
)

where go >nul 2>nul
if %errorlevel% equ 0 (
    echo [INFO] Go runtime detected. Running backend directly...
    if not exist "data" mkdir "data"
    cd backend
    go run ./cmd/server
    cd ..
    goto end
)

echo [WARNING] Neither Docker daemon nor Go runtime was found in PATH.
echo.
echo Options to run the local test environment:
echo 1) Start Docker Desktop and re-run this script:
echo    ^> docker compose up --build
echo.
echo 2) Install Go via winget:
echo    ^> winget install GoLang.Go.1.22
echo    ^> cd backend ^&^& go run ./cmd/server
echo.
pause

:end
