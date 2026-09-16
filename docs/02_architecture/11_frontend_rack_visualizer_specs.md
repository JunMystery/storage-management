# Frontend Architecture: Spatial Location Tree & 2D Rack Elevation Visualizer

## 1. Component Overview & Capabilities

The Spatial Location & Rack Elevation visualizer provides high-performance interactive management for datacenter facilities, custom rooms, and server racks of arbitrary height.

```mermaid
graph LR
    subgraph Tree_Pane [Location Tree Pane]
        Tree[Multi-Level Hierarchy Tree]
        Filter[Fuzzy Path / Barcode Search]
    end

    subgraph Canvas_Pane [2D Dynamic Rack Elevation]
        Toolbar[Toolbar: Front/Rear Toggle | Lock/Edit Mode Toggle | Print QR]
        Rack[Numbered Slots: U(N) -> U1]
        Dnd[Drag-and-Drop Slot Target]
    end

    subgraph Drawer_Pane [Asset Detail / Staging Stash]
        Stash[Unmounted Assets Stash for Dragging]
        Inspector[Full Specs, IPs, IPMI & Movement Actions]
    end

    Tree_Pane --> Canvas_Pane
    Canvas_Pane <--> Drawer_Pane
```

---

## 2. Dynamic Rack Sizing & Custom U-Heights

- **Arbitrary Rack Heights**: The elevation component reads `locations.capacity_total` and dynamically renders $N$ slots:
  - Small wall-mount cabinets: $6U, 9U, 12U, 18U, 24U$.
  - Standard datacenters: $42U, 45U, 48U, 52U$.
- **Slot Coordinate Geometry**:
  - Vertical numbering starts at the bottom ($U1$) and counts up to $UN$.
  - Multi-unit hardware ($2U, 4U$) renders as a single contiguous block spanning $[U_{start}, U_{start} + U_{height} - 1]$ with an internal height multiplier.

---

## 3. Visual Cues & Status Color Coding

| Hardware State / Classification | Border & Accent Color | Fill Color | Description |
|---|---|---|---|
| **Operational / Deployed** | Emerald Green (`#10B981`) | Dark Green tint | Active production server, switch, or PDU. |
| **Reserved** | Amber Yellow (`#F59E0B`) | Dark Yellow tint | Hardware allocated to upcoming project/ticket. |
| **In Repair / RMA / Faulty** | Crimson Red (`#EF4444`) | Dark Red tint | Degraded hardware undergoing maintenance. |
| **Staged / In-Stock** | Cyan / Sky Blue (`#0EA5E9`) | Dark Blue tint | Staged hardware in rack awaiting commissioning. |
| **Non-Status / Structural** | Slate Grey (`#64748B`) | Muted Dark Slate | Blanking panels, cable organizers, rack chassis. |
| **Empty Slot** | Dotted Slate Border | Transparent / Dark | Available slot ready for mounting. |

---

## 4. Drag-and-Drop Mounting & Safety Edit-Lock Switch

### 4.1 Safety Edit-Lock Switch
- **Default State**: **LOCKED (Read-Only Inspection Mode)**.
  - Clicking devices opens the spec drawer.
  - Drag-and-drop is disabled to prevent accidental moves while inspecting.
- **Edit Mode (Unlocked)**:
  - Activated by clicking **"🔒 Edit Layout" $\rightarrow$ "🔓 Layout Editing Enabled"**.
  - Enabled only for `Admin`, `Manager`, and `Operator` roles.
  - Opens the **"Unmounted Asset Stash"** bottom/side drawer.

### 4.2 Drag-and-Drop Workflow
1. User grabs an unmounted $2U$ server from the Stash drawer.
2. Drags over the Rack Elevation Canvas.
3. Target slots glow green if free ($2U$ contiguous empty space) or red with an error tooltip if occupied.
4. On drop, the frontend executes immediate client-side collision validation and triggers `POST /api/v1/assets/{id}/mount`.
5. Framer Motion animates the server snapping into the rack slots with a tactile success chime.
