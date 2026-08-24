# Phase 2: Architecture Blueprint & Technical Specification

## 1. System Architecture Overview (Go + React Layered Architecture)

The system is designed as a high-performance, single-executable or modular service using **Go (Golang)** for the backend and **React + Vite + Tailwind CSS** for the frontend SPA.

```mermaid
graph TD
    subgraph Frontend_SPA [React + Vite + Tailwind CSS]
        UI[Dashboard & Data Tables]
        Visualizer[2D Interactive 42U Rack Elevation View]
        Scanner[Barcode & QR Hardware/Camera Listener]
    end

    subgraph Go_Backend [Go Layered Modular Backend]
        Router[HTTP Router: Chi / REST API]
        Middleware[Auth, RBAC, CORS, Request Logger]
        ServiceLayer[Service / UseCase Layer: Asset, Location, Ledger, Audit]
        RepoPort[Repository Interface Ports]
    end

    subgraph Database_Layer [Dual SQL Database Engine]
        RepoPort -->|SQLite Driver: modernc.org/sqlite| SQLiteDB[(SQLite DB - Local WAL Mode)]
        RepoPort -->|Postgres Driver: pgx| PGDB[(PostgreSQL - Network / Cloud)]
    end

    Frontend_SPA -->|REST JSON API / Port 8080| Router
    Go_Backend -.->|go:embed dist/| Frontend_SPA
```

---

## 2. Go Backend Modular Layout (< 300 LOC Cap per file)

```text
storage-management/
├── docs/                        # Architecture & Planning specifications
├── backend/                     # Go Modular Backend Application
│   ├── cmd/
│   │   └── server/
│   │       └── main.go          # Entrypoint, CLI flags, graceful shutdown (< 100 LOC)
│   ├── internal/
│   │   ├── config/              # Dynamic DB config (SQLite path vs Postgres DSN)
│   │   ├── domain/              # Pure entity models, enums, repository interfaces
│   │   │   ├── location.go      # Location node, rack specs, hierarchy types
│   │   │   ├── item.go          # Item catalog & consumable types
│   │   │   ├── asset.go         # Serialized IT asset & lifecycle states
│   │   │   ├── ledger.go        # Movement ledger & audit record types
│   │   │   └── user.go          # User & RBAC roles
│   │   ├── repository/          # Dual Database Adapters
│   │   │   ├── repository.go    # Unified Repository interface contract
│   │   │   ├── sqlite/          # SQLite implementation (pure Go, CGO-free)
│   │   │   └── postgres/        # PostgreSQL implementation (pgx connection pool)
│   │   ├── service/             # Business Logic & ACID Transactions
│   │   │   ├── location_service.go
│   │   │   ├── asset_service.go
│   │   │   ├── consumable_service.go
│   │   │   └── ledger_service.go
│   │   ├── handler/             # HTTP Controllers (JSON in/out)
│   │   │   ├── location_handler.go
│   │   │   ├── asset_handler.go
│   │   │   ├── consumable_handler.go
│   │   │   ├── ledger_handler.go
│   │   │   └── auth_handler.go
│   │   └── middleware/          # Auth, RBAC guard, logger, recovery
│   └── migrations/              # SQL DDL migration files (SQLite & Postgres compatible)
└── frontend/                    # React + Vite + Tailwind CSS SPA
    ├── src/
    │   ├── components/
    │   │   ├── visualizer/      # 2D 42U/48U Rack Elevation Canvas & Unit Occupancy
    │   │   ├── scanner/         # Global Keyboard & Camera Barcode Scanner Hook
    │   │   └── ui/              # Animated Modals, Drawers, Stat Cards
    │   ├── features/            # Feature modules (Assets, Locations, Inbound, Outbound)
    │   ├── store/               # State (Zustand & TanStack Query)
    │   └── services/            # Axios / Fetch API client
```

---

## 3. Relational SQL Data Model (Dual Engine Compatible)

### 3.1 SQL Table Definitions

#### `locations` (Custom Tree Hierarchy)
```sql
CREATE TABLE locations (
    id VARCHAR(36) PRIMARY KEY,
    parent_id VARCHAR(36) REFERENCES locations(id) ON DELETE CASCADE,
    location_type VARCHAR(32) NOT NULL, -- 'facility', 'room', 'row', 'rack', 'shelf', 'bin'
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    barcode VARCHAR(64) UNIQUE,
    path VARCHAR(512) NOT NULL, -- Materialized path: e.g. "/DC1/ROOM1/RACK04"
    capacity_total INT DEFAULT 0, -- Total U for racks (e.g. 42), or max volume/slots
    metadata_json TEXT, -- Extra specs: e.g. {"max_u": 42, "power_limit_kw": 5.0}
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_locations_parent_path ON locations(parent_id, path);
```

#### `items` (Catalog Definitions)
```sql
CREATE TABLE items (
    id VARCHAR(36) PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL, -- 'server', 'networking', 'cable', 'drive', 'ram'
    is_serialized BOOLEAN NOT NULL DEFAULT 0, -- 1/TRUE for servers, 0/FALSE for patch cords
    unit_of_measure VARCHAR(16) DEFAULT 'pcs',
    min_stock_alert INT DEFAULT 0,
    max_stock_level INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `assets` (Serialized IT Hardware Units)
```sql
CREATE TABLE assets (
    id VARCHAR(36) PRIMARY KEY,
    item_id VARCHAR(36) NOT NULL REFERENCES items(id),
    asset_tag VARCHAR(64) NOT NULL UNIQUE,
    serial_number VARCHAR(128) NOT NULL UNIQUE,
    mac_address VARCHAR(32),
    location_id VARCHAR(36) REFERENCES locations(id),
    rack_unit_start INT, -- Starting U (e.g. 12)
    rack_unit_height INT DEFAULT 1, -- Height in U (e.g. 2 for 2U server)
    status VARCHAR(32) NOT NULL, -- 'in_stock', 'deployed', 'in_repair', 'reserved', 'decommissioned'
    specifications_json TEXT, -- CPU, RAM, Disk, Form factor
    warranty_expiry DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_assets_location_status ON assets(location_id, status);
CREATE INDEX idx_assets_rack_pos ON assets(location_id, rack_unit_start);
```

#### `consumable_balances` (Bulk Stock by Location)
```sql
CREATE TABLE consumable_balances (
    id VARCHAR(36) PRIMARY KEY,
    item_id VARCHAR(36) NOT NULL REFERENCES items(id),
    location_id VARCHAR(36) NOT NULL REFERENCES locations(id),
    quantity_on_hand INT NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
    quantity_reserved INT NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_item_location UNIQUE (item_id, location_id)
);
```

#### `movement_ledger` (Immutable Audit & Movement Journal)
```sql
CREATE TABLE movement_ledger (
    id VARCHAR(36) PRIMARY KEY,
    movement_type VARCHAR(32) NOT NULL, -- 'inbound', 'outbound', 'relocation', 'deployment', 'adjustment'
    asset_id VARCHAR(36) REFERENCES assets(id),
    item_id VARCHAR(36) REFERENCES items(id),
    source_location_id VARCHAR(36) REFERENCES locations(id),
    dest_location_id VARCHAR(36) REFERENCES locations(id),
    quantity INT NOT NULL,
    performed_by_user_id VARCHAR(36) NOT NULL,
    reference_ticket VARCHAR(64),
    notes TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_ledger_timestamp ON movement_ledger(timestamp DESC);
```

---

## 4. Subsystem Technical Specifications

### 4.1 Rack Elevation & U-Space Collision Engine
- **Validation Rule**: When mounting an asset into a Rack (`location_type = 'rack'`), the system computes occupied U-slots:
  $$\text{Occupied Slots} = [\text{rack\_unit\_start}, \text{rack\_unit\_start} + \text{rack\_unit\_height} - 1]$$
- **Collision Check**: Query if any active asset exists in the same `location_id` where:
  $$\max(\text{start}_A, \text{start}_B) \le \min(\text{end}_A, \text{end}_B)$$
- Returns a strict `409 Conflict: Rack Unit Collision` if overlapping.

### 4.2 Barcode & Rapid Scanner Subsystem
- **Dual Mode Input**:
  1. **Hardware Wedge (USB/Bluetooth)**: React hook listens to fast buffered keystrokes ($< 50\text{ms}$ inter-key delay followed by `Enter`), routing directly to the active operational action without requiring focus on a specific input box.
  2. **Camera Scan**: Uses `html5-qrcode` component for mobile/tablet browser scanning with automatic lighting and focus detection.

### 4.3 Dual-Database Adapter Strategy
- **SQLite Engine**: `modernc.org/sqlite` with PRAGMAs:
  - `PRAGMA journal_mode = WAL;`
  - `PRAGMA synchronous = NORMAL;`
  - `PRAGMA foreign_keys = ON;`
- **PostgreSQL Engine**: `jackc/pgx/v5` with connection pooling (`MaxConns: 25`, `MinConns: 5`).
- **Dynamic Config**: Loaded from `.env` or application config modal:
  - `DB_DRIVER=sqlite` + `DB_SQLITE_PATH=./data/storage.db` OR
  - `DB_DRIVER=postgres` + `DB_POSTGRES_DSN=postgres://user:pass@host:5432/dbname`
