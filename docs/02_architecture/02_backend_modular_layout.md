# Backend Modular Layout & Package Organization

All source files enforce a strict $< 300\text{ LOC}$ cap.

```text
backend/
├── cmd/server/
│   └── main.go                  # Bootstrap, config loading, graceful shutdown (< 100 LOC)
├── internal/
│   ├── config/
│   │   └── config.go            # Environment & dynamic DB settings parser (< 150 LOC)
│   ├── domain/                  # Entity definitions & Repository Interface Ports
│   │   ├── location.go          # Location node & hierarchy interfaces (< 150 LOC)
│   │   ├── asset.go             # Serialized IT device model (< 150 LOC)
│   │   ├── item.go              # Catalog & consumable items (< 120 LOC)
│   │   ├── ledger.go            # Movement ledger record model (< 120 LOC)
│   │   └── user.go              # User & RBAC roles (< 100 LOC)
│   ├── repository/              # Pluggable SQL Adapters
│   │   ├── sqlite/
│   │   │   ├── db.go            # SQLite connection with WAL mode (< 100 LOC)
│   │   │   ├── location_repo.go # Location SQLite queries (< 200 LOC)
│   │   │   ├── asset_repo.go    # Asset SQLite queries (< 250 LOC)
│   │   │   └── ledger_repo.go   # Ledger SQLite queries (< 200 LOC)
│   │   └── postgres/
│   │       ├── db.go            # PostgreSQL connection with pgxpool (< 100 LOC)
│   │       ├── location_repo.go # Location PostgreSQL queries (< 200 LOC)
│   │       ├── asset_repo.go    # Asset PostgreSQL queries (< 250 LOC)
│   │       └── ledger_repo.go   # Ledger PostgreSQL queries (< 200 LOC)
│   ├── service/                 # Business Logic & Validation Engines
│   │   ├── location_service.go  # Path & tree logic (< 200 LOC)
│   │   ├── asset_service.go     # U-space collision & lifecycle transitions (< 250 LOC)
│   │   ├── consumable_service.go# Balance checks & safety stock alerts (< 200 LOC)
│   │   └── ledger_service.go    # Atomic transaction logging (< 200 LOC)
│   ├── handler/                 # HTTP Transport (JSON in/out)
│   │   ├── router.go            # Chi route mounting (< 150 LOC)
│   │   ├── location_handler.go  # Location HTTP endpoints (< 250 LOC)
│   │   ├── asset_handler.go     # Asset HTTP endpoints (< 250 LOC)
│   │   ├── consumable_handler.go# Consumable HTTP endpoints (< 200 LOC)
│   │   ├── ledger_handler.go    # Ledger query HTTP endpoints (< 180 LOC)
│   │   └── auth_handler.go      # Login, token refresh & RBAC checks (< 200 LOC)
│   └── middleware/
│       ├── auth.go              # JWT validation & user context injection (< 120 LOC)
│       ├── rbac.go              # Role-based endpoint guards (< 100 LOC)
│       └── logger.go            # Structured JSON request logging (< 80 LOC)
└── migrations/
    ├── 001_initial_schema.sql   # Core tables DDL (< 200 LOC)
    └── 002_indexes.sql          # Performance indexes (< 100 LOC)
```
