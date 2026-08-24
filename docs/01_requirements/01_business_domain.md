# Business Domain & IT Asset Scope

## 1. Executive Goal
A self-contained desktop backend and Web application for managing IT infrastructure inventory, spatial locations, hardware lifecycles, and transactions with full SQL ACID integrity.

---

## 2. Asset Classifications

### 2.1 Serialized Hardware Units ($N=1$)
- **Categories**: Servers, Network Switches, Routers, Firewalls, SAN/NAS Storage, PDUs, UPS.
- **Attributes**: Asset Tag, Serial Number, MAC Address, IPMI/iLO IP, Manufacturer/Model, Form Factor ($1U$–$4U$), Specifications (CPU, RAM, Disks), Warranty Expiry Date.
- **Lifecycle States**:
  - `in_stock`: Stored in shelf/depot, available for assignment.
  - `deployed`: Mounted in active rack/cabinet in production.
  - `in_repair`: Sent for RMA / warranty service.
  - `reserved`: Allocated to upcoming work order.
  - `decommissioned`: Retired from service.

### 2.2 Bulk Consumables & Parts (Quantity-Tracked)
- **Categories**: SFP/QSFP Modules, DAC Cables, Patch Cords, RAM DIMMs, Hard Drives, Caddies, Screws, Rails.
- **Attributes**: SKU / Part Number, Name, Category, Quantity on Hand, Min/Max Safety Stock Levels.

---

## 3. User Roles (RBAC)
- **Admin**: System setup, database configuration, location taxonomies, user management.
- **Manager**: Stock adjustment & write-off approvals, reorder thresholds, reports.
- **Operator / Technician**: Receiving, binning, mounting/deploying, picking, cycle counts.
- **Viewer / Auditor**: Read-only asset inspection, rack views, audit logs.
