# Relational Schema Overview

```mermaid
erDiagram
    LOCATIONS ||--o{ LOCATIONS : "parent_of"
    LOCATIONS ||--o{ ASSETS : "mounts"
    LOCATIONS ||--o{ CONSUMABLE_BALANCES : "stores"
    ITEMS ||--o{ CONSUMABLE_BALANCES : "tracks"
    ITEMS ||--o{ ASSETS : "categorizes"
    USERS ||--o{ MOVEMENT_LEDGER : "author"
    ASSETS ||--o{ MOVEMENT_LEDGER : "subject"
    CONSUMABLE_BALANCES ||--o{ MOVEMENT_LEDGER : "records"
```

---

## Table Summary

| Table | Entity | Description |
|---|---|---|
| [`locations`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/02_locations_table.md) | Location Tree | Facilities, Rooms, Rows, Racks, Shelves, Bins with Materialized Paths. |
| [`assets`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/03_assets_devices_table.md) | Serialized Devices | Servers, switches, routers with serials, IPs, and U-space coordinates. |
| [`items` & `balances`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/04_consumables_items_table.md) | Consumables / Parts | Bulk quantities (SFPs, cables, RAM) with min/max alert thresholds. |
| [`movement_ledger`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/05_movement_ledger_table.md) | Audit Trail | Immutable event journal of every movement, deployment, and count. |
