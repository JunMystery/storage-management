# Frontend Architecture: Asset Registry & Hardware Catalog

## 1. Dual-Inventory Navigation Layout

The inventory view is split into two primary operational modes:
1. **Serialized IT Hardware** ($N=1$ unique units: Servers, Switches, Routers, PDUs).
2. **Bulk Consumables & Parts** (Quantity & threshold-tracked: SFPs, DAC cables, RAM, drives).

```mermaid
graph TD
    Nav[Inventory Hub Navigation]
    Nav --> Tab1[Tab 1: Serialized Assets Table]
    Nav --> Tab2[Tab 2: Bulk Consumables & Parts Table]
    
    Tab1 --> Filter1[Faceted Filters: Status, Vendor, Type, Location, IP/SN Search]
    Tab1 --> Actions1[Bulk Actions: Relocate, Change Status, Print QR Labels]
    Tab1 --> Drawer[4-Tab Asset Detail & Specification Drawer]
    
    Tab2 --> Filter2[Category Filter, Low-Stock Warning Badge]
    Tab2 --> Adjust[Quick Adjust Quantity & Reorder Modal]
```

---

## 2. Serialized Asset Data Grid Wireframe

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [📦 Serialized Assets (1,420)]   [🔌 Bulk Consumables (48 SKUs)]           [+ New Asset] [🖨️ Print Labels]│
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 🔍 [Search Tag, Serial, IP, MAC, Model...]  [Status: All ▼] [Type: Server ▼] [Vendor: Dell ▼] [Room ▼] │
├───────────┬──────────────┬──────────────────┬──────────────┬──────────────────┬──────────────┬─────────┤
│ Asset Tag │ Model / Name │ Type / Height    │ Location Path│ IP / IPMI        │ Status       │ Actions │
├───────────┼──────────────┼──────────────────┼──────────────┼──────────────────┼──────────────┼─────────┤
│ SRV-0042  │ Dell R750    │ Server (2U)      │ .../Rack02/U12│ 10.20.4.15      │ 🟢 Deployed  │ [View]  │
│           │ SN: CZ24109B8│                  │              │ iDRAC: 10.20.100 │              │         │
├───────────┼──────────────┼──────────────────┼──────────────┼──────────────────┼──────────────┼─────────┤
│ SW-0109   │ Cisco 9300   │ Switch (1U)      │ .../Rack02/U41│ 10.20.1.1       │ 🟢 Deployed  │ [View]  │
│           │ SN: FOC2239  │                  │              │ Mgmt: 10.20.100.1│              │         │
├───────────┼──────────────┼──────────────────┼──────────────┼──────────────────┼──────────────┼─────────┤
│ SRV-0089  │ HP DL380 G10 │ Server (2U)      │ /Staging/S-01│ — (Unassigned)   │ 🟣 In Stock  │ [Mount] │
│           │ SN: USE89211 │                  │              │ iLO: 10.20.100.89│              │         │
└───────────┴──────────────┴──────────────────┴──────────────┴──────────────────┴──────────────┴─────────┘
```

---

## 3. The 4-Tab Asset Detail Drawer (`AssetDetailDrawer.tsx`)

Clicking any asset row opens a slide-out drawer organized into 4 focused tabs:

### Tab 1: Overview & Location Coordinates
- **Hardware Profile**: Manufacturer, Model, Form Factor ($1U, 2U, 4U$), Asset Tag, Serial Number, Barcode.
- **Physical Position**: Interactive breadcrumb link (`/Datacenter Alpha/Server Room 1/Rack 02/U12`).
- **Status & Health**: Lifecycle badge (`Deployed`, `In Stock`, `In Repair`, `Reserved`) and condition rating.

### Tab 2: Network & Remote IPMI Console
- **Production Networking**: Primary IP, Subnet Mask, Gateway, Primary MAC address.
- **Out-of-Band Management (IPMI / iLO / iDRAC)**: Dedicated IPMI IP, MAC, and a one-click **"Launch IPMI Web Console"** external link button.

### Tab 3: Hardware Specifications & Capacity (`specs_json`)
- **Compute**: CPU Sockets, Processor Model, Total Core Count.
- **Memory**: Installed RAM (GB) and DIMM slot configuration.
- **Storage**: Drive bays, installed NVMe/SATA SSDs, RAID controller model and RAID level.
- **Power**: Dual redundant PSU wattage and rated power draw.

### Tab 4: Procurement, Warranty & Audit Timeline
- **Procurement Info**: Purchase Date, Cost, Supplier / Vendor link, PO reference ticket.
- **Warranty Tracker**: Support expiration date with dynamic countdown warning (e.g. *"⚠️ Support expires in 18 days"*).
- **Movement History**: Chronological timeline of every relocation, mounting, unmounting, and RMA repair event queried directly from `movement_ledger`.

---

## 4. Bulk Operations
- **Bulk QR / Barcode Printing**: Generates standard 2-column or 3-column printable PDF sticker sheets ready for thermal label printers.
- **Bulk Location Transfer**: Move multiple selected hardware units to a new room/staging shelf in a single transaction.
- **Bulk Export**: Instant export to formatted CSV or JSON.
