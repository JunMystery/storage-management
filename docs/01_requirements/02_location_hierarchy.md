# Flexible Custom Location Hierarchy

## 1. Hierarchy Model

Datacenters, server rooms, and storerooms require flexible, non-uniform spatial layout:

$$\text{Facility / Building} \longrightarrow [\text{Custom Sub-Locations}] \longrightarrow \text{Storage Bin / Rack Unit}$$

```mermaid
graph TD
    Facility[Facility: Datacenter Alpha]
    Facility --> Room1[Room: Server Hall 1]
    Facility --> Room2[Room: Staging & Depot]
    
    Room1 --> RowA[Row / Aisle: Row A]
    RowA --> Rack01[Rack / Cabinet: R01 42U]
    Rack01 --> U12[Rack Unit: U12-U13 Server]
    
    Room2 --> Shelf1[Shelf: S-01]
    Shelf1 --> BinA[Bin / Slot: Bin A12 Bulk Parts]
```

---

## 2. Supported Node Types
* `facility`: Main site / building.
* `room` / `data_hall`: Specific physical enclosure.
* `row` / `aisle` / `cage`: Logical cluster of cabinets.
* `rack` / `cabinet`: Standard IT rack enclosure with customizable height ($42U$, $48U$, etc.).
* `shelf` / `drawer`: Physical storage furniture for parts and unmounted devices.
* `bin` / `box` / `slot`: Smallest discrete compartment for consumable hardware.

---

## 3. Location Addressing & Materialized Path
- **Materialized Path**: Stored as a delimited string (`/FAC1/ROOM1/RACK04/U12`) enabling fast $O(1)$ subtree lookups and path breadcrumbs.
- **Barcode / QR Address**: Every node has an assigned scannable code (e.g. `LOC-DC1-R04-U12`).
