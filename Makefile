.PHONY: test-backend test-all build-frontend build-linux build-windows package dev dev-down prod

dev:
	docker compose -f docker-compose.dev.yml up

dev-down:
	docker compose -f docker-compose.dev.yml down

prod:
	docker compose up -d --build

test-backend:
	cd backend && go test -v ./...

build-frontend:
	cd frontend && npm install && npm run build
	mkdir -p backend/internal/web/dist
	cp -r frontend/dist/* backend/internal/web/dist/

build-linux: build-frontend
	mkdir -p bin
	cd backend && CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o ../bin/storage-app-linux ./cmd/server

build-windows: build-frontend
	mkdir -p bin
	cd backend && CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -ldflags="-s -w" -o ../bin/storage-app.exe ./cmd/server

package: build-linux build-windows
	@echo "All binaries packaged successfully in bin/"
