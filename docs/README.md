# 📚 Storage Management Documentation Index

A modular, token-bounded documentation repository for the IT Infrastructure Storage Management application.

---

## 📂 1. Requirements & Scope (`docs/01_requirements/`)
- [`01_business_domain.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/01_requirements/01_business_domain.md) — Serialized hardware vs. bulk parts, lifecycle states, RBAC roles.
- [`02_location_hierarchy.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/01_requirements/02_location_hierarchy.md) — Custom tree taxonomy ($\text{Facility} \to \text{Room} \to \text{Rack} \to \text{Bin}$).
- [`03_operational_workflows.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/01_requirements/03_operational_workflows.md) — Inbound, Outbound, Relocations, Auditing, Min/Max alerts.

---

## 🏛️ 2. Architecture & Design (`docs/02_architecture/`)
- [`01_system_overview.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/01_system_overview.md) — Self-contained desktop backend + React SPA architecture.
- [`02_backend_modular_layout.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/02_backend_modular_layout.md) — Go layered directory layout ($<300\text{ LOC}$ cap).
- [`03_dual_database_design.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/03_dual_database_design.md) — SQLite (WAL mode) & PostgreSQL connection adapters.
- [`04_rack_collision_engine.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/04_rack_collision_engine.md) — Mathematical formula & SQL for rack unit collision detection.
- [`05_barcode_scanner_subsystem.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/05_barcode_scanner_subsystem.md) — USB/Bluetooth scanner hook + camera barcode scanner.
- [`06_server_backend_specs.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/06_server_backend_specs.md) — Server lifecycle, CLI flags, middleware chain, and `go:embed` pipeline.
- [`07_rest_api_contracts.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/07_rest_api_contracts.md) — Complete REST API route tree, DTOs, and RBAC matrix.
- [`08_frontend_architecture_entry_login.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/08_frontend_architecture_entry_login.md) — SPA Entry Point, First-Run `/setup` Wizard, `/login` UX, and Route Guards.
- [`09_auth_security_cryptography.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/09_auth_security_cryptography.md) — Argon2id password hashing, JWT claims, and Refresh Token Rotation (RTR).
- [`10_frontend_dashboard_specs.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/10_frontend_dashboard_specs.md) — Main Dashboard layout, KPI gauges, rack heat-map, and quick action launchpad.
- [`11_frontend_rack_visualizer_specs.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/11_frontend_rack_visualizer_specs.md) — Custom U-heights, status color cues, and edit-lock drag-and-drop mounting.
- [`12_frontend_asset_registry_specs.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/12_frontend_asset_registry_specs.md) — Dual-inventory data grid, faceted filters, 4-tab spec drawer, and bulk label printing.
- [`13_frontend_scanner_floor_specs.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/13_frontend_scanner_floor_specs.md) — High-speed barcode/QR scanner floor terminal, 5 operational modes, and Web Audio API feedback.
- [`14_frontend_invoicing_procurement_specs.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/14_frontend_invoicing_procurement_specs.md) — Invoicing Hub, Three-Way Matching protocol, PDF receipt attachments, and PO lifecycles.
- [`15_frontend_auditing_cycle_count_specs.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/02_architecture/15_frontend_auditing_cycle_count_specs.md) — Physical cycle count workflows, variance computation ($\Delta$), and manager reconciliation approval gates.

---

## 🗄️ 3. Database Schema & DDL (`docs/03_database_schema/`)
- [`01_schema_overview.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/01_schema_overview.md) — Relational ER diagram & complete entity matrix.
- [`02_locations_table.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/02_locations_table.md) — Custom names & multi-level indexing for locations.
- [`03_assets_devices_table.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/03_assets_devices_table.md) — SQL DDL for serialized IT assets, IPs, and specs.
- [`04_consumables_items_table.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/04_consumables_items_table.md) — SQL DDL for catalog items & bulk consumable balances.
- [`05_movement_ledger_table.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/05_movement_ledger_table.md) — Comprehensive double-entry audit journal.
- [`06_operations_invoices_tables.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/06_operations_invoices_tables.md) — Inbound POs, Outbound work orders, Invoices, and Transfers.
- [`07_governance_users_rma_tables.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/03_database_schema/07_governance_users_rma_tables.md) — RBAC Users, `user_sessions`, Vendors, Cycle Count Audits, and RMA Tracking.

---

## 🚀 4. Phased Build Roadmap & Audits (`docs/04_roadmap/`)
- [`01_milestones_overview.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/04_roadmap/01_milestones_overview.md) — High-level milestone progression.
- [`02_milestone_breakdown.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/04_roadmap/02_milestone_breakdown.md) — Actionable task checklist & verification criteria.
- [`03_milestone_2_audit_report.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/04_roadmap/03_milestone_2_audit_report.md) — Milestone 2 Technical Audit & Verification Report.
- [`04_milestone_3_audit_report.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/04_roadmap/04_milestone_3_audit_report.md) — Milestone 3 Technical & Security Audit Report.
- [`05_milestone_4_audit_report.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/04_roadmap/05_milestone_4_audit_report.md) — Milestone 4 Technical & Security Audit Report.
- [`06_milestone_5_audit_report.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/04_roadmap/06_milestone_5_audit_report.md) — Milestone 5 Technical & UI/UX Audit Report.
- [`07_milestone_6_audit_report.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/04_roadmap/07_milestone_6_audit_report.md) — Milestone 6 Packaging & Distribution Audit Report.

---

## 🛠️ 5. Deployment & Operations (`docs/05_operations/`)
- [`01_deployment_guide.md`](file:///run/media/jun/01DD2F5BC36CF4D0/Git/storage-management/docs/05_operations/01_deployment_guide.md) — **Official Production Deployment, Systemd Service, NGINX SSL, and Backup Guide**.
