# Server Backend: Runtime Lifecycle & Middleware Pipeline

## 1. Server Architecture & Startup Lifecycle

The Go backend runs as a self-contained desktop daemon or standalone server.

```mermaid
sequenceDiagram
    autonumber
    participant Main as cmd/server/main.go
    participant Config as internal/config
    participant DB as Dynamic DB Driver
    participant Migrate as Auto-Migrator
    participant Router as Chi HTTP Router
    participant Client as Web Browser

    Main->>Config: Parse CLI Flags & .env (--port, --db, --dsn)
    Main->>DB: Initialize SQLite (WAL) OR PostgreSQL (pgxpool)
    Main->>Migrate: Run Up Migrations (Idempotent DDL)
    Main->>Router: Mount Middleware, REST API (/api/v1/*), & Embedded SPA (/)
    Main->>Client: Bind Port (Default: 8080) & Listen
    Note over Main: Wait for OS Interrupt (SIGINT/SIGTERM) -> Graceful Shutdown (5s)
```

---

## 2. CLI Flags & Dynamic Runtime Config

```go
type ServerConfig struct {
    Port         int    `env:"PORT" default:"8080"`
    Host         string `env:"HOST" default:"0.0.0.0"`
    DBDriver     string `env:"DB_DRIVER" default:"sqlite"` // "sqlite" or "postgres"
    SQLitePath   string `env:"DB_SQLITE_PATH" default:"./data/storage.db"`
    PostgresDSN  string `env:"DB_POSTGRES_DSN" default:""`
    JWTSecret    string `env:"JWT_SECRET" default:"generate-secure-key"`
    TokenTTLHour int    `env:"TOKEN_TTL_HOURS" default:"72"`
}
```

- **CLI Usage**:
  - Desktop Mode: `./storage-app` (Runs embedded SQLite, opens `http://localhost:8080`).
  - Custom Port: `./storage-app --port 3000`.
  - Enterprise Mode: `./storage-app --db postgres --dsn "postgres://user:pass@localhost:5432/storage"`.

---

## 3. Middleware Execution Pipeline

Every HTTP request traverses an ordered middleware chain:

```mermaid
graph LR
    Req[Inbound HTTP Request] --> M1[1. Panic Recovery]
    M1 --> M2[2. Structured JSON Logger]
    M2 --> M3[3. CORS Handler]
    M3 --> M4[4. Rate Limiter / Body Size Limit 10MB]
    M4 --> M5[5. JWT Authenticator Context Injection]
    M5 --> M6[6. 4-Tier RBAC Guard]
    M6 --> Handler[Target HTTP Controller]
```

### RBAC Permission Matrix

| Endpoint Group | Admin | Manager | Operator / Tech | Viewer / Auditor |
|---|---|---|---|---|
| `/api/v1/locations/*` (Create/Delete) | ✅ | ❌ | ❌ | ❌ |
| `/api/v1/assets/*` (Mount/Move/Scan) | ✅ | ✅ | ✅ | ❌ (Read-only) |
| `/api/v1/orders/*` (Approve Write-off)| ✅ | ✅ | ❌ | ❌ (Read-only) |
| `/api/v1/cycle-counts/*` (Perform) | ✅ | ✅ | ✅ | ❌ (Read-only) |
| `/api/v1/settings/*` (DB Config) | ✅ | ❌ | ❌ | ❌ |

---

## 4. Static SPA Embedding Pipeline (`go:embed`)

```go
//go:embed all:dist
var frontendDist embed.FS

func RegisterStaticSPA(r chi.Router) {
    fsys, _ := fs.Sub(frontendDist, "dist")
    fileServer := http.FileServer(http.FS(fsys))
    
    // Serve API on /api/v1/*
    // Catch-all for SPA client routing (React Router) on root /
    r.Get("/*", func(w http.ResponseWriter, r *http.Request) {
        path := strings.TrimPrefix(r.URL.Path, "/")
        if _, err := fsys.Open(path); err != nil {
            // File not found -> fallback to index.html for client routing
            indexHTML, _ := fsys.Open("index.html")
            io.Copy(w, indexHTML)
            return
        }
        fileServer.ServeHTTP(w, r)
    })
}
```
