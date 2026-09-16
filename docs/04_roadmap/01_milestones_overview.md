# Phased Milestones Overview

```mermaid
flowchart TD
    M1[M1: Planning & Blueprint Architecture ✅] --> M2[M2: Go Backend Skeleton & Dual SQL Layer]
    M2 --> M3[M3: Core Domain Services & Ledger Engine]
    M3 --> M4[M4: REST API, RBAC & Middleware]
    M4 --> M5[M5: React SPA & Interactive Rack Visualizer]
    M5 --> M6[M6: Embedding go:embed & Desktop Binary Packaging]
```

---

## Milestone Summary

| Milestone | Scope | Deliverable |
|---|---|---|
| **M1** | Domain & Architecture | Modular documentation in `docs/`. |
| **M2** | Database & Ports | SQL migrations, SQLite & Postgres adapters. |
| **M3** | Domain & Rules | U-Space collision, balance mutations, transaction ledger. |
| **M4** | API Transport | Chi REST router, JWT auth, RBAC guards. |
| **M5** | Frontend SPA | React 18, Tailwind, 2D Rack Elevation, Barcode Hook. |
| **M6** | Desktop Packaging | `go:embed` asset bundling, standalone executable. |
