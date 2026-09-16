# 🏗️ Storage Engine: System Architecture & Technical Blueprint

> **System Designation**: IT Infrastructure, Datacenter & Warehouse Asset Management System  
> **Target Environment**: Bare-metal Datacenters, Edge Computing Clusters, Enterprise Warehouses  
> **Binary Model**: Single-binary zero-dependency distribution with embedded React 18 SPA  
> **Code Modularity**: Clean Architecture (Hexagonal) with bounded $< 200$ LOC modules across all source layers.

---

## Table of Contents
1. [Executive Summary & High-Level Architecture](#1-executive-summary--high-level-architecture)
2. [Architectural Principles & Quality Attributes](#2-architectural-principles--quality-attributes)
3. [Hexagonal Layer Boundaries & Component Decomposition](#3-hexagonal-layer-boundaries--component-decomposition)
4. [Database & Storage Engine Architecture](#4-database--storage-engine-architecture)
5. [Core Subsystem Specifications & Algorithms](#5-core-subsystem-specifications--algorithms)
   - 5.1 [Datacenter Spatial Topology Engine](#51-datacenter-spatial-topology-engine)
   - 5.2 [Rack U-Space & Elevation Collision Detection](#52-rack-u-space--elevation-collision-detection)
   - 5.3 [Consumable Stock Balances & 2-Phase Order Fulfillment](#53-consumable-stock-balances--2-phase-order-fulfillment)
   - 5.4 [Optical Barcode Scanner & Floor Operations](#54-optical-barcode-scanner--floor-operations)
   - 5.5 [Physical Cycle Counting & Discrepancy Reconciliation](#55-physical-cycle-counting--discrepancy-reconciliation)
   - 5.6 [Dual-Token Cryptographic Authentication & RBAC](#56-dual-token-cryptographic-authentication--rbac)
6. [Frontend Architecture & UI/UX State Orchestration](#6-frontend-architecture--uiux-state-orchestration)
7. [REST API Endpoints & Contract Matrix](#7-rest-api-endpoints--contract-matrix)
8. [Concurrency, Transactions & Integrity Invariants](#8-concurrency-transactions--integrity-invariants)
9. [Build, Embedded Binary Packaging & Deployment](#9-build-embedded-binary-packaging--deployment)

---

## 1. Executive Summary & High-Level Architecture

**Storage Engine** is engineered to unify physical datacenter hardware elevation, warehouse consumable inventory, procurement workflows, and optical floor scanning into a singular, highly cohesive platform.

```mermaid
flowchart TD
    subgraph Client Layer ["Frontend Presentation (React 18 + Vite + Tailwind CSS)"]
        UI_Dash["Dashboard / KPI Widgets"]
        UI_Topo["Datacenter Topology Tree"]
        UI_Rack["Interactive Rack Canvas"]
        UI_Assets["Serialized Assets Registry"]
        UI_Inv["Consumables Inventory Grid"]
        UI_Proc["Procurement & Orders"]
        UI_Audit["Cycle Count Sessions"]
        UI_Scan["Optical Barcode Scanner"]
        UI_Users["RBAC & User Governance"]
    end

    subgraph Transport Layer ["HTTP Transport & Security (Go Chi Router)"]
        MW_Auth["JWT & Session Auth Guard"]
        MW_CORS["CORS & Request ID Tracing"]
        MW_Recover["Panic Recovery & Loggers"]
        Handlers["Handler Controllers (< 150 LOC)"]
    end

    subgraph Service Layer ["Domain Application Services (Hexagonal Core)"]
        Svc_Auth["Auth & JWT Service"]
        Svc_Asset["Asset & Rack Mount Service"]
        Svc_Loc["Location Hierarchy Service"]
        Svc_Cons["Consumables Balance Service"]
        Svc_Proc["Procurement & Order Tx Service"]
        Svc_Audit["Cycle Count & Audit Service"]
        Svc_User["User & RBAC Service"]
    end

    subgraph Persistence Layer ["Storage Adapters (SQLite / PostgreSQL)"]
        Repo_Asset["Asset & Elevation Repos"]
        Repo_Loc["Location Topology Repo"]
        Repo_Cons["Consumable Balance Repo"]
        Repo_Order["Order & Receive Tx Repos"]
        Repo_Audit["Audit & Items Repos"]
        Repo_Ledger["Append-Only Movement Ledger"]
        Repo_User["User & Session Hash Repos"]
    end

    Client Layer -->|REST API (HTTPS/JSON)| Transport Layer
    Transport Layer --> Service Layer
    Service Layer --> Persistence Layer
    Persistence Layer --> DB[(Relational Storage Engine)]
    Service Layer --> Ledger[(Immutable Movement Ledger)]
```

---

## 2. Architectural Principles & Quality Attributes

| Attribute | Architectural Implementation |
|---|---|
| **Single-Binary Zero-Dependency** | Go standard `embed.FS` packages the production Vite React 18 SPA directly into the compiled executable. No Node.js runtime, reverse proxy, or external static file server is required. |
| **Strict Modularity & Cohesion** | Bounded $< 200$ LOC limit enforced across all Go and TypeScript files. Complex aggregates are split into discrete sub-repositories, sub-services, and dedicated UI components. |
| **Dual-Engine Persistence** | Unified SQL repository interfaces supporting SQLite (with Write-Ahead Logging `WAL`, foreign keys enabled, and in-memory test harness) and PostgreSQL for enterprise horizontal scaling. |
| **Immutable Auditability** | No destructive in-place mutations of physical coordinates or stock quantities occur without generating a corresponding traceable entry in `movement_ledger`. |
| **Defensive Input & Monetary Precision** | Line item prices, inventory quantities, and coordinates undergo strict boundary checks. All monetary arithmetic is rounded to 2 decimal places (cents) to prevent floating-point drift. |
| **Granular Access Control** | Layered authorization combining security roles (`admin`, `manager`, `operator`, `viewer`) with granular `allowed_views` module capability masking. |

---

## 3. Hexagonal Layer Boundaries & Component Decomposition

The project strictly implements the **Ports and Adapters (Hexagonal)** architectural pattern:

```text
[ External HTTP Requests ] ---> [ Handlers (Driving Adapters) ]
                                            │
                                            ▼
                               [ Services (Use Cases) ]
                                            │
                                            ▼
                                [ Domain Entities & Ports ]
                                            ▲
                                            │
                             [ Repositories (Driven Adapters) ] <--- [ Relational Database ]
```

### 3.1 Domain Layer (`backend/internal/domain/`)
- Contains pure entity models (`Asset`, `Location`, `Item`, `ConsumableBalance`, `Order`, `OrderItem`, `MovementLedgerEntry`, `CycleCount`, `User`, `UserSession`).
- Defines repository interfaces (`AssetRepository`, `LocationRepository`, `OrderRepository`, etc.) that decouple business rules from persistence engines.
- Holds canonical sentinel errors (`ErrNotFound`, `ErrUnauthorized`, `ErrForbidden`, `ErrRackUnitOccupied`, `ErrOutOfBounds`, `ErrInsufficientBalance`, `ErrSelfRoleDemotion`, `ErrLastAdmin`).

### 3.2 Service Layer (`backend/internal/service/`)
- Orchestrates transactional workflows, business invariant validations, spatial interval collision checks, and cryptographic token issuance.
- **Decomposed Units**:
  - `asset_service.go` & `asset_rack_service.go`: Asset registration, updates, 3D rack mounting, unmounting, and spatial relocations.
  - `auth_service.go` & `jwt_token_service.go`: Password hashing (bcrypt cost 12), JWT signing/verification, refresh session hashing (SHA-256).
  - `consumable_service.go`: Consumable catalog management and atomic stock balance adjustments.
  - `location_service.go`: Hierarchical facility tree traversal and cascade validation.
  - `procurement_service.go`: Order authorization, status state machines, and supplier invoicing.
  - `audit_service.go`: Cycle count initialization, discrepancy tracking, and reconciliation.
  - `user_service.go`: User account lifecycles and administrative access controls.

### 3.3 Repository Layer (`backend/internal/repository/sqlite/`)
- Implements driven persistence adapters with parameterized SQL queries, explicit transaction rollbacks, and schema integrity guards.
- **Decomposed Units**:
  - `asset_repo.go` & `asset_elevation_repo.go`: Serialized hardware queries and elevation interval collision filtering.
  - `order_repo.go`, `order_receive_tx.go`, & `order_query_repo.go`: Order creation, line-item fulfillment transactions, and query dispatchers.
  - `audit_repo.go` & `audit_items_repo.go`: Audit master headers, item scan upserts, and match status computation.
  - `location_repo.go`: Hierarchical tree queries and recursive path aggregations.
  - `user_repo.go`: User persistence, session invalidation, and password rotation.

### 3.4 Handler Layer (`backend/internal/handler/`)
- Acts as the driving adapter translating HTTP requests to service calls and mapping domain errors to standard HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`).
- **Decomposed Units**:
  - `asset_handler.go` & `asset_rack_handler.go`: Hardware registry and rack mount/unmount REST endpoints.
  - `auth_handler.go`: Authentication login, refresh, setup, and logout handlers.
  - `location_handler.go`, `consumable_handler.go`, `procurement_handler.go`, `audit_handler.go`, `user_handler.go`, `transactions_handler.go`.

---

## 4. Database & Storage Engine Architecture

### 4.1 Schema Overview & Relational ER Diagram

```mermaid
erDiagram
    LOCATIONS ||--o{ LOCATIONS : "parent_id"
    LOCATIONS ||--o{ ASSETS : "houses"
    LOCATIONS ||--o{ CONSUMABLE_BALANCES : "stores"
    LOCATIONS ||--o{ ORDERS : "targets"
    LOCATIONS ||--o{ CYCLE_COUNTS : "audits"

    ITEMS ||--o{ CONSUMABLE_BALANCES : "quantifies"
    ITEMS ||--o{ ORDER_ITEMS : "orders"
    ITEMS ||--o{ CYCLE_COUNT_ITEMS : "verifies"
    ITEMS ||--o{ MOVEMENT_LEDGER : "tracks"

    ASSETS ||--o{ MOVEMENT_LEDGER : "tracks"
    ASSETS ||--o{ CYCLE_COUNT_ITEMS : "verifies"

    INVOICES ||--o{ ORDERS : "bills"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--o{ MOVEMENT_LEDGER : "fulfills"

    CYCLE_COUNTS ||--o{ CYCLE_COUNT_ITEMS : "lists"

    USERS ||--o{ USER_SESSIONS : "authenticates"
    USERS ||--o{ ORDERS : "assigned / approved"
    USERS ||--o{ CYCLE_COUNTS : "conducts"
    USERS ||--o{ MOVEMENT_LEDGER : "performed_by"
```

### 4.2 SQLite Pragma Configuration & Concurrency Controls
- `PRAGMA journal_mode = WAL;` (Write-Ahead Logging ensures concurrent reads alongside active writes without reader blocking).
- `PRAGMA foreign_keys = ON;` (Strict relational integrity across parent-child keys).
- `PRAGMA busy_timeout = 5000;` (5-second lock acquisition timeout prevents immediate busy errors during burst writes).
- `PRAGMA synchronous = NORMAL;` (Balances ACID crash resilience with high-throughput SSD performance).

---

## 5. Core Subsystem Specifications & Algorithms

### 5.1 Datacenter Spatial Topology Engine
The spatial engine models datacenter facilities as an N-ary tree:
- Supported node types: `facility` $\rightarrow$ `room` $\rightarrow$ `row` $\rightarrow$ `rack` $\rightarrow$ `shelf` $\rightarrow$ `bin`.
- **Path Resolution**: The path is stored as `name_path` (e.g. `DC-01 / Room 102 / Row A / Rack 04`) and updated dynamically during parent relocations.
- **Cascade Deletion Guard**: A location cannot be deleted if it contains active deployed hardware assets or positive consumable balances.

### 5.2 Rack U-Space & Elevation Collision Detection
Every server rack has a total capacity $C \in [1, 48]$ (standard $42\text{U}$ or $48\text{U}$).
A hardware device $A$ is defined by:
- Starting unit slot: $U_{\text{start}} \in [1, C]$
- Form factor height: $H \ge 1$
- Occupied unit interval: $I_A = [U_{\text{start}}, U_{\text{start}} + H - 1]$
- Mounting face: $F_A \in \{\text{"front"}, \text{"rear"}, \text{"both"}\}$

#### Collision Theorem & Evaluation Rule
Two assets $A$ and $B$ within the same rack collide if and only if their unit intervals intersect **and** their mounting faces conflict:
$$\text{Collision}(A, B) \iff \left( I_A \cap I_B \ne \emptyset \right) \land \left( F_A = F_B \lor F_A = \text{"both"} \lor F_B = \text{"both"} \right)$$

```mermaid
sequenceDiagram
    participant User as Operator UI
    participant Handler as AssetRackHandler
    participant Service as AssetRackService
    participant Repo as AssetElevationRepo
    participant DB as SQLite DB

    User->>Handler: POST /api/v1/assets/:id/mount {rack_id, u_start, face}
    Handler->>Service: MountAssetIntoRack(ctx, id, rack_id, u_start, face, user)
    Service->>Repo: GetRackCollisions(rack_id, exclude_id, u_start, height, face)
    Repo->>DB: SELECT * FROM assets WHERE location_id=? AND status='deployed' AND (face conflict) AND (interval overlap)
    DB-->>Repo: Return conflicting assets list
    alt Collision Detected (len > 0)
        Repo-->>Service: [Asset A, Asset B]
        Service-->>Handler: Error: ErrRackUnitOccupied (409 Conflict)
        Handler-->>User: 409 Conflict ("U-slot collision detected")
    else Slot Free
        Repo-->>Service: []
        Service->>Repo: Update asset coordinates & status='deployed'
        Service->>Repo: Record movement_ledger entry (Deployment)
        Service-->>Handler: Return updated Asset
        Handler-->>User: 200 OK (Asset Mounted)
    end
```

### 5.3 Consumable Stock Balances & 2-Phase Order Fulfillment
Consumables (patch cords, transceivers, optic modules, DAC cables) are tracked with bulk on-hand and reserved balances across locations:
- **Order Types**: `inbound_po` (Supplier Purchase Order), `outbound_rma` (Defective Return), `internal_transfer`.
- **Order State Machine**: `draft` $\rightarrow$ `pending_approval` $\rightarrow$ `approved` $\rightarrow$ `partially_fulfilled` $\rightarrow$ `fulfilled` (or `cancelled`).
- **Atomic Line-Item Receipt (`order_receive_tx.go`)**:
  1. Increment `quantity_fulfilled` on `order_items`.
  2. If `quantity_fulfilled >= quantity_requested`, mark item as `fulfilled`; otherwise `partial`.
  3. Upsert `consumable_balances` at target location (`quantity_on_hand = quantity_on_hand + quantity`).
  4. Append record to `movement_ledger` with `order_id`, line item references, timestamp, and operator signature.

### 5.4 Optical Barcode Scanner & Floor Operations
- Built-in optical scanner interface with dual-mode operational support:
  1. **Camera Scanner**: Real-time barcode video parsing using HTML5 Canvas and video stream capture.
  2. **Handheld Scanner Input**: Hardware wedge scanner input buffering with automatic carriage-return detection.
- Instantly identifies Asset Tags (`SRV-001`), Serial Numbers (`SN-DELL-9001`), and Consumable SKUs (`SKU-SFP-10G-LR`), providing direct routing to elevation placement or stock adjustment workflows.

### 5.5 Physical Cycle Counting & Discrepancy Reconciliation
- Periodic inventory verification for compliance and spatial integrity.
- **Audit Workflow**:
  1. Create `cycle_counts` session for target facility, room, or rack.
  2. System pre-populates `cycle_count_items` with snapshot expected quantities.
  3. Operator scans barcodes on floor via `RecordScan`.
  4. Real-time discrepancy calculation:
     $$\Delta = Q_{\text{counted}} - Q_{\text{expected}}$$
  5. Items with $\Delta = 0$ mark as `matched`; items with $\Delta \ne 0$ mark as `discrepant`.
  6. Reconcile action automatically adjusts consumable ledger balances and logs discrepancy resolution notes.

### 5.6 Dual-Token Cryptographic Authentication & RBAC
- **Access Token**: Short-lived JWT (HMAC-SHA256, 15-minute TTL) containing `user_id`, `username`, and `role`.
- **Refresh Token**: High-entropy cryptographically secure UUID token (`uuid + "-" + uuid`). Stored in database as a **SHA-256 hash** (`refresh_token_hash`) with a 7-day TTL.
- **Session Revocation**: Logging out deletes the session hash from the database, instantly invalidating token refresh chains.
- **Role Hierarchy**:
  - `admin`: Full system read/write, user governance, database configuration, audit approvals.
  - `manager`: Procurement approvals, stock adjustments, audit cycle reviews.
  - `operator`: Hardware mount/unmount, barcode scanning, order line-item intake.
  - `viewer`: Read-only telemetry, elevation visualization, stock inquiry.
- **Granular View Matrix (`allowed_views`)**: Restricts access to specific frontend routes (`dashboard`, `locations`, `assets`, `inventory`, `transactions`, `procurement`, `audits`, `scanner`, `users`).

---

## 6. Frontend Architecture & UI/UX State Orchestration

### 6.1 Component & View Hierarchy
- **Framework**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons.
- **Routing & Guarding (`App.tsx`)**: Synchronous session hydration from `localStorage` (`token`, `user`). Inspects `user.allowed_views` before rendering top-level views.
- **Views Decomposition (< 150 LOC each)**:
  - `DashboardView.tsx`: Metric KPI cards grid + spatial capacity summary + recent movement ledger stream.
  - `LocationsView.tsx`: Tree explorer + rack visualizer elevation slot grid + mounting modals.
  - `CatalogView.tsx`: Master Catalog parts & hardware models grid + batch creation + metadata editor.
  - `AssetsView.tsx`: Serialized hardware inventory table + bulk CSV importer + hardware specs inspector.
  - `InventoryView.tsx`: Consumables catalog table + stock level health indicators + adjustment modal.
  - `ProcurementView.tsx`: Orders table + PO intake workflow + supplier invoice ledger.
  - `AuditView.tsx`: Active cycle count session grid + barcode scanning panel + discrepancy reconciliation.
  - `ScannerView.tsx`: Floor barcode scanner intake canvas.
  - `TransactionsView.tsx`: Filterable chronological audit log.
  - `UsersView.tsx`: User accounts listing + granular role and view permissions matrix modal.

### 6.2 Modular i18n Translation Engine
- English (`en`) and Vietnamese (`vi`) language packs modularized into cohesive feature namespaces:
  - `types/core.ts` & `types/modules.ts`
  - `locales/en/core.ts` & `locales/en/modules.ts`
  - `locales/vi/core.ts` & `locales/vi/modules.ts`
- All UI strings, error alerts, table column headers, and action buttons are translated via `useI18n()` hook.

---

## 7. REST API Endpoints & Contract Matrix

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Authenticate with username & password; returns JWT & refresh token | Public |
| `POST` | `/api/v1/auth/refresh` | Exchange refresh token for fresh access token | Public |
| `POST` | `/api/v1/auth/setup` | Initialize first-time master administrator | Public (Initial only) |
| `POST` | `/api/v1/auth/logout` | Revoke current user refresh session | User |
| `GET` | `/api/v1/locations` | List datacenter locations tree | User |
| `POST` | `/api/v1/locations` | Create spatial location node | Manager / Admin |
| `GET` | `/api/v1/assets` | Filter and paginate hardware assets | User |
| `POST` | `/api/v1/assets` | Register new hardware asset | Operator+ |
| `POST` | `/api/v1/assets/bulk` | Bulk import hardware assets from CSV/table | Operator+ |
| `GET` | `/api/v1/assets/elevation/:rackID` | Get rack elevation slot allocation list | User |
| `POST` | `/api/v1/assets/:id/mount` | Mount hardware into specific rack U-slot and face | Operator+ |
| `POST` | `/api/v1/assets/:id/unmount` | Unmount hardware to staging storage | Operator+ |
| `POST` | `/api/v1/assets/:id/relocate` | Relocate asset to different room or facility | Operator+ |
| `GET` | `/api/v1/consumables/items` | List consumable part catalog and balances | User |
| `POST` | `/api/v1/consumables/adjust` | Adjust consumable stock with reason and ticket | Operator+ |
| `GET` | `/api/v1/procurement/orders` | List purchase orders and RMA transfers | User |
| `POST` | `/api/v1/procurement/orders` | Create new purchase order or transfer | Operator+ |
| `POST` | `/api/v1/procurement/orders/:id/receive` | Receive line item stock with atomic balance update | Operator+ |
| `POST` | `/api/v1/procurement/orders/:id/approve` | Approve purchase order | Manager / Admin |
| `GET` | `/api/v1/audit/cycle-counts` | List physical cycle count audit sessions | User |
| `POST` | `/api/v1/audit/cycle-counts` | Start new physical cycle count session | Manager / Admin |
| `POST` | `/api/v1/audit/cycle-counts/:id/scan` | Record floor barcode scan during audit | Operator+ |
| `POST` | `/api/v1/audit/cycle-counts/:id/reconcile`| Reconcile discrepancies and complete cycle count | Manager / Admin |
| `GET` | `/api/v1/transactions` | Query immutable movement ledger audit log | User |
| `POST` | `/api/v1/transfers/batch` | Atomic multi-item, multi-destination relocation session | Operator+ |
| `POST` | `/api/v1/items` | Declare master catalog blueprint without inventory side-effects | Manager+ |
| `POST` | `/api/v1/items/bulk` | Batch declare multiple catalog items in an atomic transaction | Manager+ |
| `PUT` | `/api/v1/items/:id` | Update master catalog item definition & hardware specifications | Manager+ |
| ⛔ `DELETE` | `/api/v1/items/:id` | Permanently prohibited to safeguard transaction history | Blocked |
| `GET` | `/api/v1/sync/delta` | Cursor-based incremental delta synchronization for edge clients | Operator+ |
| `GET` | `/api/v1/users` | List system user accounts | Admin |
| `POST` | `/api/v1/users` | Create user account with roles & view permissions | Admin |
| `PUT` | `/api/v1/users/:id` | Update user roles, active status, or allowed views | Admin |

---

## 8. Concurrency, Transactions & Integrity Invariants

1. **Transactional Boundary Enforcement**:
   - Complex state transitions (`ReceiveOrderItemTx`, `MountAssetIntoRack`, `AdjustBalance`, `ReconcileCycleCount`) execute within explicit SQL transactions (`BeginTx`).
   - If any step fails (e.g. insufficient stock, out-of-bounds U-height, duplicate asset tag), `defer tx.Rollback()` ensures zero partial state leaks.
2. **Double-Mount Prevention**:
   - Hardware assets must be in `in_stock` status to mount. Once deployed, their `status` is set to `deployed` and `location_id` locked to the rack.
3. **Non-Negative Balance Invariant**:
   - Consumable stock cannot be deducted below zero. SQLite check constraints and service-level verification prevent negative inventory balances.
4. **Last Admin Protection**:
   - The user service prevents disabling, demoting, or deleting the system's final active administrator account (`ErrLastAdmin`).
5. **Master Catalog & Zero-Stock Lifecycle Invariant**:
   - Creating a catalog blueprint (`POST /api/v1/items`) stores metadata in `items` table but produces **zero** physical inventory balances (`consumable_balances`) and **zero** physical hardware records (`assets`). Physical assets and stock are only instantiated downstream upon PO intake at Staging (`POST /api/v1/orders/:id/receive` with serial registration) or floor intake.
6. **Consolidated Relocation Transaction Sessions**:
   - Relocating multiple items across multiple destinations operates atomically within a single transaction session identifier (`RELOC-DDMMYYYYXXXXXX`). All items in a session share the same `reference_ticket` and `transfer_id`, allowing the UI to present exactly 1 aggregated ledger row while preserving item-level auditability.

---

## 9. Build, Embedded Binary Packaging & Deployment

### 9.1 Single-Binary Build Pipeline
```bash
# 1. Compile React 18 Frontend
cd frontend
npm install
npm run build

# 2. Synchronize Assets to Go Embedded Directory
cp -r dist/* ../backend/internal/web/dist/

# 3. Compile Standalone Go Executable
cd ../backend
go build -ldflags="-s -w" -o ../bin/storage-engine ./cmd/server
```

### 9.2 Running the Standalone Binary
```bash
# Start server with local SQLite database (default port 8080)
PORT=8080 DB_PATH=./data/storage.db JWT_SECRET=your-secret-key ./bin/storage-engine
```

Access the complete web application at `http://localhost:8080`.
