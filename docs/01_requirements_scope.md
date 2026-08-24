# Phase 1: Project Requirements & Domain Scope

## 1. Executive Summary & Objective
The system is a high-performance **IT Infrastructure & Asset Storage Management Web Application**.
It runs as a self-contained desktop backend service that hosts an integrated HTTP server, exposing a REST API and serving an animated, interactive React SPA.

---

## 2. Business Domain: IT Infrastructure & Hardware Storage

### 2.1 Managed Asset Classifications
1. **Serialized Assets (Unique Individual Units)**:
   - Servers, Workstations, Laptops, Switches, Routers, Firewalls, PDUs, UPS.
   - Core Attributes: Asset Tag, Serial Number, MAC Address, Model/Manufacturer, Warranty Dates, Specs (CPU/RAM/Storage/Form Factor), Status (`In Stock`, `Deployed/Mounted`, `Under Repair/RMA`, `Reserved`, `Decommissioned`).
2. **Bulk / Consumable Parts (Quantity & Threshold Tracked)**:
   - SFPs, DAC cables, Patch cables, Power cords, RAM sticks, SSDs/HDDs, Caddies, Screws, Rails.
   - Core Attributes: Part Number / SKU, Category, Quantity on Hand, Min/Max Safety Stock Levels.

---

## 3. Location Hierarchy (Flexible Custom Sub-Locations)

To accommodate varied datacenter rooms, warehouses, and storage depots, the hierarchy uses a **flexible tree/node structure**:

$$\text{Root Facility} \longrightarrow [\text{Customizable Sub-Locations}] \longrightarrow \text{Leaf Storage Bin / Rack Unit}$$

* **Configurable Location Types**:
  - `facility` (Building / Site)
  - `room` / `data_hall` (e.g., Server Room 1, Staging Room, Scrap Yard)
  - `row` / `aisle` / `cage`
  - `rack` / `cabinet` (with customizable Rack Units `1U`–`48U`)
  - `shelf` / `drawer` / `slot`
  - `bin` / `box` / `pallet_position`
* **Properties per Node**: `id`, `parent_id`, `type`, `code`, `name`, `barcode`, `path` (materialized path for fast recursive queries), `capacity_spec` (max U, max weight, max volume), `status`.

---

## 4. Dual SQL Database Engine Requirement
- The system must support **both SQLite (default embedded zero-setup) and PostgreSQL (networked/enterprise)**.
- Administrators can select the active database dialect during initialization or via the admin settings panel (SQLite database file path vs. PostgreSQL connection string).
- Unified data access layer with dialect-agnostic migration scripts and query builders.

---

## 5. Core Operational Workflows (All MVP Scope)
1. **Inbound & Receiving**: PO verification, batch/lot/serial registration, barcode printing, put-away tasks.
2. **Outbound, Picking & Deployment**: Hardware request fulfillment, stock reservation, visual rack mounting/assignment, status transition.
3. **Internal Transfers & Relocations**: Drag-and-drop or barcode-verified move from any node to any node.
4. **Stocktaking & Auditing**: Scheduled cycle counts, discrepancy reporting, manager adjustment approvals.
5. **Safety Stock Alerts**: Automated warnings for low consumable levels.
6. **Immutable Audit Ledger**: Double-entry / event-journal logging of all asset lifecycle events and movements.

---

## 6. User Roles & Permissions (RBAC)
- **Admin**: System config, DB setup, location tree taxonomy, user management.
- **Manager / Supervisor**: Approvals for write-offs and adjustments, threshold policies, executive reporting.
- **Operator / Technician**: Daily scanning, receiving, mounting/deploying, picking, cycle counts.
- **Viewer / Auditor**: Read-only inspection of assets, visual rack layouts, and movement ledgers.

---

## 7. Frontend & Visual Experience Requirements
- **Stack**: React + Tailwind CSS + Vite.
- **Visual UX & Animations**:
  - Interactive **2D/Isometric Rack Elevation Visualizer** (showing occupied vs. empty rack units with asset tooltips).
  - Tree/Grid interactive location browser with smooth transitions (Framer Motion).
  - High-speed barcode/QR scanner integration with visual and audible feedback.
