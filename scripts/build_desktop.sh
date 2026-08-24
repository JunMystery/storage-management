#!/usr/bin/env bash
set -euo pipefail

echo "================================================="
echo "⚡ Building Storage Manager Standalone Executable"
echo "================================================="

# 1. Build React Frontend
echo "📦 Step 1: Building React Vite SPA..."
cd frontend
npm install --silent
npm run build
cd ..

# 2. Sync dist to backend internal/web/dist
echo "🔄 Step 2: Syncing static assets to backend/internal/web/dist..."
mkdir -p backend/internal/web/dist
rm -rf backend/internal/web/dist/*
cp -r frontend/dist/* backend/internal/web/dist/

# 3. Compile Standalone Linux Binary
echo "🔨 Step 3: Compiling Linux Standalone Executable..."
cd backend
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o ../bin/storage-app-linux-amd64 ./cmd/server
echo "✅ Built: bin/storage-app-linux-amd64"

# 4. Cross-Compile Standalone Windows Binary (.exe)
echo "🔨 Step 4: Compiling Windows Standalone Executable..."
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -ldflags="-s -w" -o ../bin/storage-app-windows-amd64.exe ./cmd/server
echo "✅ Built: bin/storage-app-windows-amd64.exe"

cd ..
echo "🎉 Build Complete! Single double-click binary is ready in bin/"
