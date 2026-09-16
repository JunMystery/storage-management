# Detailed Milestone Execution Tasks

### Milestone 1: Domain & Architecture Blueprint ✅
- [x] Create modular token-bounded documentation files under `docs/`.
- [x] Codify dual SQL schema and DDL.
- [x] Codify U-space collision and barcode hook designs.

---

### Milestone 2: Go Backend Skeleton & Dual-SQL Layer ✅
- [x] Initialize `go.mod` with `chi`, `modernc.org/sqlite`, `jackc/pgx/v5`.
- [x] Write SQL migrations `backend/migrations/001_initial_schema.sql`.
- [x] Implement `domain/` interfaces and entity structs (`user.go`, `location.go`, `asset.go`, `item.go`, `ledger.go`, `order.go`, `errors.go`).
- [x] Implement SQLite repository adapter (with WAL PRAGMAs).
- [x] Implement PostgreSQL repository adapter (`pgxpool`).
- [x] Implement repository integration test suite in `sqlite_test.go`.

---

### Milestone 3: Core Domain Services & Transaction Engine ✅
- [x] Implement `AuthService` (Argon2id password hashing, constant-time verify, JWT token generation & refresh rotation, brute-force lockout handling).
- [x] Implement `LocationService` (materialized path calculations, subtree querying, capacity tracking).
- [x] Implement `AssetService` (lifecycle state machine & U-space collision engine for server racks).
- [x] Implement `ConsumableService` (balance updates, threshold alerts).
- [x] Implement `LedgerService` (atomic transaction recording between balance/asset update and audit ledger).
- [x] Implement automated service unit tests in `service_test.go`.

---

### Milestone 4: REST API & Security Handlers ✅
- [x] Setup Chi HTTP router and global middleware (`RequestID`, `Logger`, `Recoverer`, `CORS`).
- [x] Implement JWT authentication and 4-tier RBAC guard middleware.
- [x] Implement handlers for auth (`/setup`, `/login`, `/refresh`, `/logout`, `/me`), locations, assets, items, and movement ledger.
- [x] Implement server entrypoint with graceful shutdown in `cmd/server/main.go`.
- [x] Implement automated HTTP test suite in `handler_test.go`.

---

### Milestone 5: React SPA & Interactive Visualizers ✅
- [x] Initialize Vite + React + Tailwind + Lucide React app shell.
- [x] Implement 2D Interactive Rack Elevation Visualizer with custom U-heights, status colors, and safety edit lock.
- [x] Implement Location Tree topology navigator.
- [x] Implement Global Barcode Scanner keyboard wedge hook with Web Audio API feedback chimes.
- [x] Implement 4-Tab Asset Detail Drawer with IPMI console launcher.
- [x] Implement Operations Dashboard, Dual Inventory Data Grid, and Floor Scanner Terminal views.

---

### Milestone 6: Desktop Embedding & Packaging ✅
- [x] Connect Go backend `//go:embed all:dist/*` to serve the compiled SPA with client-side SPA routing fallback.
- [x] Create cross-platform automated build scripts `scripts/build_desktop.sh`, `scripts/build_desktop.bat`, and `Makefile`.
- [x] Package standalone single-binary distributions (`storage-app.exe` / `storage-app-linux`).
