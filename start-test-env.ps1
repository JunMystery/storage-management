# PowerShell Local Test Environment Launcher
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "🧪 Storage Manager - Local Test Environment Launcher" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""

# Check Docker
$dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
if ($dockerCmd) {
    $dockerRunning = docker info 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Docker daemon detected. Starting containerized test stack..." -ForegroundColor Green
        docker compose up --build
        exit 0
    }
}

# Check Go
$goCmd = Get-Command go -ErrorAction SilentlyContinue
if ($goCmd) {
    Write-Host "✓ Go toolchain detected. Booting server directly on http://localhost:8080..." -ForegroundColor Green
    if (-not (Test-Path "./data")) { New-Item -ItemType Directory -Path "./data" | Out-Null }
    Set-Location "$PSScriptRoot/backend"
    go run ./cmd/server
    exit 0
}

Write-Host "⚠️ Docker Desktop is not running and Go runtime was not found." -ForegroundColor Yellow
Write-Host ""
Write-Host "To launch the test environment, you can either:" -ForegroundColor White
Write-Host "  1. Start Docker Desktop and run:" -ForegroundColor Gray
Write-Host "     docker compose up --build" -ForegroundColor Cyan
Write-Host "  2. Or install Go 1.22+ via winget and run:" -ForegroundColor Gray
Write-Host "     winget install GoLang.Go.1.22" -ForegroundColor Cyan
Write-Host "     cd backend; go run ./cmd/server" -ForegroundColor Cyan
Write-Host ""
