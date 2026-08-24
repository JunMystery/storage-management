@echo off
echo =================================================
echo ⚡ Building Storage Manager Windows Executable
echo =================================================

echo [1/3] Building React SPA...
cd frontend
call npm install
call npm run build
cd ..

echo [2/3] Syncing dist to backend...
if not exist "backend\internal\web\dist" mkdir "backend\internal\web\dist"
xcopy /E /Y "frontend\dist\*" "backend\internal\web\dist\"

echo [3/3] Compiling Single Desktop Binary...
cd backend
if not exist "..\bin" mkdir "..\bin"
set CGO_ENABLED=0
go build -ldflags="-s -w" -o "..\bin\storage-app.exe" .\cmd\server
cd ..

echo ✅ Successfully packaged standalone storage-app.exe!
pause
