# Phase 3: Phased Build Roadmap

```mermaid
flowchart TD
    M1[Milestone 1: Domain & Architecture Finalization ✅] --> M2[Milestone 2: Go Backend Skeleton & Dual-SQL Database Adapters]
    M2 --> M3[Milestone 3: Core Domain Services, U-Space Collision & Ledger Engine]
    M3 --> M4[Milestone 4: REST API, RBAC Middleware & OpenAPI]
    M4 --> M5[Milestone 5: React SPA, 42U Rack Elevation Visualizer & Scanner Hook]
    M5 --> M6[Milestone 6: Asset Embedding go:embed & Desktop Packaging]
```

---

## Milestone Breakdown & Verifiable Deliverables

### 🎯 Milestone 1: Domain & Architecture Blueprint ✅ *(COMPLETED)*
- [x] Comprehensive requirements codified in [`docs/01_requirements_scope.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/01_requirements_scope.md).
- [x] Layered Go architecture and dual SQL schema codified in [`docs/02_architecture_blueprint.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture_blueprint.md).
- [x] Defined U-Space collision detection and barcode hardware listener specifications.

---

### 🎯 Milestone 2: Go Backend Skeleton & Dual-SQL Layer
- [ ] Initialize Go module (`go.mod`) with `chi`, `modernc.org/sqlite`, and `jackc/pgx/v5`.
- [ ] Implement SQL migrations (`migrations/001_initial_schema.sql`).
- [ ] Create repository interfaces (`LocationRepo`, `AssetRepo`, `ItemRepo`, `LedgerRepo`, `UserRepo`).
- [ ] Implement SQLite repository adapter (with WAL mode) and PostgreSQL adapter.
- [ ] **Verification**: Automated tests running migrations and CRUD operations against both SQLite and PostgreSQL.

---

### 🎯 Milestone 3: Core Domain Services & Transaction Engine
- [ ] `LocationService`: Materialized path calculations, subtree queries, capacity validation.
- [ ] `AssetService`: Lifecycle status state machine & **U-space collision detection engine** for server racks.
- [ ] `ConsumableService`: Balance mutations with min/max threshold checks.
- [ ] `LedgerService`: Atomic double-entry movement logging (`BEGIN TRANSACTION` $\rightarrow$ balance modify $\rightarrow$ ledger write $\rightarrow$ `COMMIT`).
- [ ] **Verification**: Concurrency tests verifying race condition protection on asset moves and balance deductions.

---

### 🎯 Milestone 4: REST API & Security Handlers
- [ ] Chi HTTP router setup with structured JSON error handling.
- [ ] Controllers: `LocationHandler`, `AssetHandler`, `ConsumableHandler`, `LedgerHandler`, `AuthHandler`.
- [ ] Middleware: JWT authentication, 4-tier RBAC (`Admin`, `Manager`, `Operator`, `Viewer`), CORS, request logging.
- [ ] Healthcheck & dynamic database status endpoints.
- [ ] **Verification**: Comprehensive HTTP API test suite validating status codes, payload validations, and unauthorized access blocks.

---

### 🎯 Milestone 5: React SPA & Interactive Visualizers
- [ ] Initialize Vite + React + Tailwind CSS + Lucide Icons + Framer Motion.
- [ ] Build **Interactive 2D 42U Rack Elevation Component** (visual U-occupancy, tooltips, drag/click mounting).
- [ ] Build **Location Tree Visualizer** (interactive drill-down from Facility $\rightarrow$ Room $\rightarrow$ Rack $\rightarrow$ Bin).
- [ ] Build **Rapid Barcode Scanner Hook** (handling both hardware keyboard wedge and camera feed).
- [ ] Build Inbound, Outbound/Deploy, Relocate, and Cycle Count workflow modals.
- [ ] **Verification**: End-to-end user experience testing and responsive layout checks.

---

### 🎯 Milestone 6: Single-Binary Packaging & End-to-End Release
- [ ] Wire React build output into Go backend with `//go:embed dist/*`.
- [ ] Cross-compile standalone executables for Linux and Windows.
- [ ] Verification of single double-click startup opening `http://localhost:8080`.
