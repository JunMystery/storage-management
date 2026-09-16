# Stage 1: Build Frontend Assets
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Backend Standalone Binary
FROM golang:1.22-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/go.mod backend/go.sum* ./
RUN go mod download
COPY backend/ ./
COPY --from=frontend-builder /app/frontend/dist/ ./internal/web/dist/
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /app/storage-app ./cmd/server

# Stage 3: Runtime Container
FROM alpine:3.19
RUN apk --no-cache add ca-certificates tzdata
WORKDIR /app
COPY --from=backend-builder /app/storage-app /app/storage-app
COPY backend/migrations /app/migrations
COPY backend/migrations /app/backend/migrations

ENV PORT=11259
ENV HOST=0.0.0.0
ENV DB_DRIVER=sqlite
ENV DB_SQLITE_PATH=/app/data/storage.db
ENV JWT_SECRET=local-test-secret-key-storage-manager-2026

EXPOSE 11259
VOLUME ["/app/data"]

CMD ["/app/storage-app"]
