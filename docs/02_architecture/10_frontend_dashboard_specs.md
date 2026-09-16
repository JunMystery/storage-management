# Frontend Architecture: Main Dashboard & Operations Hub

## 1. Visual Layout Wireframe

```text
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [StorageManager Logo]   [Facility: DC-Alpha ▼]   [🔍 Search / Scan Barcode (Ctrl+K)]   [🔔 3] [User]│
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐        │
│ │ 🖥️ Total Assets   │ │ 📊 Rack U-Occupancy│ │ ⚠️ Low Stock Alert│ │ ⏳ Warranty Alerts│        │
│ │   1,420 Units     │ │   78.0% (1180/1512)│ │   3 Parts Low     │ │   12 Expiring (30d)│       │
│ └───────────────────┘ └───────────────────┘ └───────────────────┘ └───────────────────┘        │
├──────────────────────────────────────────────────────┬───────────────────────────────────────────┤
│ 🗺️ Spatial Capacity Matrix (Rooms & Racks Heat-Map)  │ ⚡ Quick Action Launchpad                 │
│                                                      │ ┌───────────────┐ ┌───────────────┐       │
│  [Server Room 1] - 85% Full  [██████████░]           │ │ 📥 Inbound    │ │ 🚀 Deploy /   │       │
│    ├── Rack 01 (42U) [88% - 37U Occupied]            │ │    Receiving  │ │    Mount Asset│       │
│    ├── Rack 02 (42U) [92% - 39U Occupied]            │ └───────────────┘ └───────────────┘       │
│    └── Rack 03 (42U) [71% - 30U Occupied]            │ ┌───────────────┐ ┌───────────────┐       │
│  [Staging & Depot] - 42% Full [████░░░░░░]           │ │ 🔄 Relocate   │ │ 📋 Start      │       │
│    └── Shelf 01 (10 Bins) [4 Bins Active]            │ │    Transfer   │ │    Cycle Count│       │
│                                                      │ └───────────────┘ └───────────────┘       │
├──────────────────────────────────────────────────────┴───────────────────────────────────────────┤
│ 📜 Real-Time Movement & Audit Feed (Live Journal Stream)                                         │
│  • 14:02 - John (Tech) mounted Dell R750 (SN: CZ24109) into Rack 02, U12 (WO-8912)               │
│  • 13:45 - Inbound shipment received: 50x 10G SFP+ Optics (PO-0042)                              │
│  • 12:10 - Supervisor Alice approved Cycle Count adjustment for Staging Bin B04                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Dashboard Component Breakdown

### 2.1 KPI Metric Cards (Top Row)
1. **Total Asset Counter & Status Ring**:
   - Total serialized units ($1,420$).
   - Mini breakdown badge: $82\%$ Deployed, $12\%$ Staged/In-Stock, $4\%$ In Repair/RMA, $2\%$ Reserved.
2. **Rack U-Space Capacity Gauge**:
   - Total usable Rack Units vs. occupied Units (e.g. $1,180 / 1,512\text{ U} = 78\%$).
   - Color shifts smoothly: Green ($<70\%$), Amber ($70\text{--}90\%$), Red ($>90\%$).
3. **Consumable Low-Stock Warnings**:
   - Flags parts whose $\text{Quantity On Hand} \le \text{Min Threshold}$ (e.g. "Cat6A 2m Cable: 4 remaining, Min: 20").
   - Click opens direct reorder / PO creation modal.
4. **Warranty & Support Expiration Radar**:
   - Counts hardware units whose manufacturer warranty expires in the next $30/60$ days.

---

### 2.2 Spatial Capacity Matrix & Rack Heat-Map (Center Left)
- Displays all rooms, cages, and server racks at a glance.
- Click on any rack instantly opens the interactive **2D 42U Elevation Visualizer**.
- Racks with U-space collisions or over-capacity are highlighted with an alert glow.

---

### 2.3 Quick Action Launchpad (Center Right)
Large touch/click friendly action tiles for fast warehouse & floor execution:
- 📥 **Inbound PO Receiving**: Open barcode scanning intake wizard.
- 🚀 **Mount / Deploy Hardware**: Select asset $\rightarrow$ select rack $\rightarrow$ choose starting U.
- 🔄 **Quick Relocate / Transfer**: Scan source $\rightarrow$ scan item $\rightarrow$ scan target bin.
- 📋 **Start Cycle Count / Stocktake**: Launch physical audit for a specific room or cabinet.

---

### 2.4 Live Activity Journal Stream (Bottom)
- Real-time stream of entries from `movement_ledger`.
- Shows timestamp, user avatar, action type badge (`INBOUND`, `DEPLOY`, `RELOCATION`, `RMA`), item name, and source/dest breadcrumbs.
- Filterable by user, action type, or date range.

---

## 3. Backend API Contract for Dashboard (`GET /api/v1/dashboard/summary`)

```json
{
  "total_assets": {
    "total": 1420,
    "deployed": 1164,
    "in_stock": 170,
    "in_repair": 57,
    "reserved": 29
  },
  "rack_occupancy": {
    "total_u": 1512,
    "occupied_u": 1180,
    "utilization_percentage": 78.04
  },
  "low_stock_alerts_count": 3,
  "warranty_expiring_30d_count": 12,
  "recent_movements": [
    {
      "id": "m_1",
      "timestamp": "2026-08-24T14:02:00Z",
      "movement_type": "deployment",
      "user_name": "John Doe",
      "asset_tag": "SRV-0042",
      "model_name": "Dell PowerEdge R750",
      "destination_path": "/DC-Alpha/Server-Room-1/Rack-02/U12"
    }
  ]
}
```
