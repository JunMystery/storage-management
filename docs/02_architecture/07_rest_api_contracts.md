# REST API Contracts & Endpoint Specifications

Base Path: `/api/v1`

---

## 1. Authentication & System Endpoints

| Verb | Path | Role | Description |
|---|---|---|---|
| `GET` | `/auth/setup-status` | Public | Check if initial master admin setup has been completed. |
| `POST` | `/auth/setup` | Public | First-run setup: create master admin & initialize DB (locked thereafter). |
| `POST` | `/auth/login` | Public | Authenticate with username/password, returns access & refresh tokens. |
| `POST` | `/auth/refresh` | Public | Exchange valid refresh token for a new access token. |
| `POST` | `/auth/logout` | Authenticated | Invalidate active session and revoke refresh token. |
| `GET` | `/auth/me` | Authenticated | Retrieve current authenticated user profile and permissions. |
| `GET` | `/health` | Public | System status and active database engine health. |
| `GET` | `/settings` | Admin | Retrieve dynamic system and database settings. |
| `PUT` | `/settings` | Admin | Update settings (e.g. switch DB connection). |

### Auth Payloads Sample

#### `POST /api/v1/auth/login`
```json
// Request
{
  "username_or_email": "admin",
  "password": "SecurePassword123!",
  "remember_me": true
}

// Response 200 OK
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "7b89f3a1-4022-43bb-a5a2-998811223344",
  "expires_in_seconds": 86400,
  "user": {
    "id": "e1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "username": "admin",
    "email": "admin@facility.local",
    "full_name": "Chief Infrastructure Admin",
    "role": "admin"
  }
}
```

---

## 2. Location Tree & Rack Visualizer Endpoints

| Verb | Path | Role | Description |
|---|---|---|---|
| `GET` | `/locations` | Viewer+ | Query location tree or list with depth & parent filters. |
| `POST` | `/locations` | Admin | Create custom location node (Facility, Room, Rack, Bin). |
| `GET` | `/locations/{id}` | Viewer+ | Get single location metadata and calculated occupancy. |
| `GET` | `/locations/{id}/rack-elevation` | Viewer+ | **Get live 42U elevation map with all occupied & free slots**. |
| `PUT` | `/locations/{id}` | Admin | Update location name, barcode, or capacity. |
| `DELETE` | `/locations/{id}` | Admin | Delete location (cascades to empty children). |

---

## 3. Serialized IT Assets & Hardware Endpoints

| Verb | Path | Role | Description |
|---|---|---|---|
| `GET` | `/assets` | Viewer+ | Search & filter assets by status, location, model, serial. |
| `POST` | `/assets` | Operator+ | Register new asset (tag, serial, MAC, specs JSON). |
| `GET` | `/assets/{id}` | Viewer+ | Get full asset details, IP/IPMI, warranty, movement history. |
| `POST` | `/assets/{id}/mount` | Operator+ | **Mount asset into Rack (validates U collision & updates status).** |
| `POST` | `/assets/{id}/unmount` | Operator+ | Unmount asset from rack to staging shelf. |
| `POST` | `/assets/{id}/relocate`| Operator+ | Move asset to new location (writes to movement ledger). |
| `PUT` | `/assets/{id}` | Operator+ | Update specs, IP/MAC, warranty, notes. |

---

## 4. Consumables, Orders & Invoices Endpoints

| Verb | Path | Role | Description |
|---|---|---|---|
| `GET` | `/items` | Viewer+ | List catalog parts with current total balances. |
| `POST` | `/items` | Manager+ | Create new catalog SKU definition and min/max alert levels. |
| `POST` | `/items/bulk` | Manager+ | Batch create multiple catalog items in a single atomic transaction. |
| `PUT` | `/items/{id}` | Manager+ | Update catalog item definition (name, category, min/max thresholds, hardware specs). |
| ⛔ `DELETE` | `/items/{id}` | N/A | **Strictly Prohibited**: Item deletion is permanently blocked to safeguard movement ledger and transaction history. |
| `GET` | `/invoices` | Manager+ | List financial invoices and procurement attachments. |
| `POST` | `/invoices` | Manager+ | Record new vendor invoice or bill. |
| `GET` | `/orders` | Viewer+ | List Inbound POs and Outbound Dispatch Orders. |
| `POST` | `/orders` | Manager+ | Create PO or Deployment Work Order. |
| `POST` | `/orders/{id}/fulfill`| Operator+ | Process receiving / dispatch scan fulfillment. |
| `POST` | `/transfers` | Operator+ | Initiate or complete location-to-location transfer ticket. |
| `POST` | `/transfers/batch` | Operator+ | Execute atomic multi-item transfer session (`RELOC-DDMMYYYYXXXXXX`). |

---

## 5. Audits & Movement Ledger Endpoints

| Verb | Path | Role | Description |
|---|---|---|---|
| `GET` | `/ledger` | Viewer+ | Query immutable movement ledger with date, user, asset filters. |
| `GET` | `/cycle-counts` | Viewer+ | List stocktaking audit sessions. |
| `POST` | `/cycle-counts` | Manager+ | Start new cycle count session for a Room/Rack. |
| `POST` | `/cycle-counts/{id}/scan`| Operator+ | Submit scanned count item during audit. |
| `POST` | `/cycle-counts/{id}/approve`| Manager+ | Approve audit adjustments & reconcile variances. |
