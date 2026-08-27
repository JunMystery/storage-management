# Project: Storage Management i18n Localization Audit & Migration

## Architecture
- **Framework**: React 18 + TypeScript + Vite + TailwindCSS
- **i18n Infrastructure**:
  - `frontend/src/i18n/I18nContext.tsx`: `I18nProvider`, `useI18n()` hook, `resolveKey()`, fallback strategy, interpolation
  - `frontend/src/i18n/types/core.ts`: `CoreTranslations` (common, auth, nav, dashboard, locations)
  - `frontend/src/i18n/types/modules.ts`: `ModuleTranslations` (assets, inventory, procurement, audits, scanner, users, transactions, details)
  - `frontend/src/i18n/locales/{en,vi,ja,zh-CN,zh-TW,fr,de,es}/`: 8 language dictionaries with full type parity
- **Strict Constraints**:
  - All files < 300 LOC (target < 150 LOC per sub-module). High-LOC files (`POStagingView`, `RelocateAssetModal`, `InventoryView`, `AssetsView`, `POInboundAssetModal`) decomposed into focused subcomponents.
  - Zero hardcoded English strings in JSX / UI labels.
  - Backend Go code untouched.
  - No Git tags.
  - Full type safety & clean `npm run build` and `go test -v ./...`.

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | i18n Type & Dictionary Expansion | Add missing keys to `types/core.ts` & `types/modules.ts` and populate all 8 locale directories (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`) | M1 | Survey |
| 2 | Status Variant & Badge Localization | Update `StatusBadge.tsx` and status resolvers to utilize `useI18n()` for dynamic status labels | M1 | Survey |
| 3 | Navigation & Layout Migration | Migrate `Sidebar`, `Navbar`, `Pagination`, `FilterDialog`, `ThemeToggle`, `LanguageSelector` | M2 | Survey |
| 4 | Shared & Common Components Migration | Migrate `Modal`, `DialogFooter`, `ComboBox`, `DetailFieldGrid`, `ViewHeaderBreadcrumbs`, `AssetChip`, `SKUChip`, `App.tsx` | M2 | Survey |
| 5 | Tables & Grids Migration | Migrate `UserTable`, `TransactionTable`, `InventoryTable`, `ProcurementOrdersTable`, `ProcurementInvoicesTable`, `ProcurementMetricStrip`, `AuditSessionsGrid`, `LocationAssetsTable`, `BatchDeviceTable`, `AssetSerializedTable` | M3 | Survey |
| 6 | Visualizers & Capacity Subcomponents | Migrate `RackElevation`, `AuditDetailView`, `SpatialCapacitySection`, `SpatialLocationVisualizer`, `FacilityTopologyNav`, `InventoryKpiGrid`, `DashboardMetricGrid`, `TransactionPathVisualizer` | M3 | Survey |
| 7 | Modals & Drawers Migration | Migrate `AssetDetailDrawer`, `AssetDetailModal`, `BatchDeviceModal`, `LocationModal`, `MountAssetModal`, `CreateItemModal`, `AdjustStockModal`, `IntakeConsumableModal`, `IssueConsumableModal`, Quick Modals, `UnmountedAssetSelector`, `AssetBulkActionBar`, `AssetBulkStatusModal` | M4 | Survey |
| 8 | High-LOC Modal Decompositions | Decompose `RelocateAssetModal` (<293 LOC) and `POInboundAssetModal` (<284 LOC) into modular subcomponents and migrate strings | M4 | Survey |
| 9 | Form & Filter Dialogs Migration | Migrate `AssetFilterDialog`, `InventoryFilterDialog`, `AssetIdentityFields`, `AssetNetworkSpecsFields`, `CreateUserModal`, `EditUserModal`, `ViewPermissionsSelector` | M4 | Survey |
| 10 | Core Views Migration | Migrate `DashboardView`, `LoginView`, `ScannerView`, `LocationsView`, `ProcurementView`, `AuditView`, `TransactionsView`, `UsersView`, `AssetDetailView`, `AssetFormView`, `ItemDetailView`, `OrderDetailView` | M5 | Survey |
| 11 | High-LOC View Decompositions | Decompose `POStagingView` (<297 LOC), `InventoryView` (<290 LOC), `AssetsView` (<286 LOC), `DispatchTransferView` and migrate strings | M5 | Survey |
| 12 | Logistics & Movement Subviews | Migrate `OrderItemsTable`, `ItemMovementHistory`, `DispatchTransferTable` | M5 | Survey |
| 13 | E2E Opaque-Box Test Suite | Build automated E2E test runner and test cases (Tiers 1-4) verifying all 8 languages, key resolution, and zero unmigrated JSX text | E2E-Track | ORIGINAL_REQUEST |
| 14 | Adversarial Hardening (Tier 5) | White-box stress testing, DOM audit, edge cases, language switches, boundary checks | Final-Phase2 | ORIGINAL_REQUEST |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| E2E | E2E Testing Track | Independent E2E test harness & Tiers 1-4 test suite; publishes TEST_READY.md | none | PLANNED |
| 1 | M1: i18n Foundation & Locales | `frontend/src/i18n/types/` & `locales/{8 languages}/` expansion, StatusBadge localization | none | PLANNED |
| 2 | M2: Nav, Layout & Common Components | `Sidebar`, `Navbar`, `Pagination`, `FilterDialog`, `ComboBox`, `Modal`, `DialogFooter`, `DetailFieldGrid`, `App.tsx`, chips | M1 | PLANNED |
| 3 | M3: Tables, Grids & Visualizers | All table components, metric grids, visualizers (`RackElevation`, `SpatialCapacity`, `AuditSessionsGrid`, etc.) | M1, M2 | PLANNED |
| 4 | M4: Modals, Drawers & Forms | All modal dialogs, drawers, form fields, filter dialogs, with decompositions for `RelocateAssetModal` & `POInboundAssetModal` | M1, M2 | PLANNED |
| 5 | M5: Views & Logistics Workbenches | All 20 views, with decompositions for `POStagingView`, `InventoryView`, `AssetsView` | M1, M2, M3, M4 | PLANNED |
| 6 | Final: E2E Verification & Hardening | Phase 1: 100% E2E test pass (Tiers 1-4). Phase 2: Tier 5 Adversarial Coverage Hardening | M1-M5, E2E | PLANNED |

## Interface Contracts
### `i18n` Types ↔ Components
- Key resolution: `t('namespace.key', [params])`
- Available top-level namespaces: `common`, `auth`, `nav`, `dashboard`, `locations`, `assets`, `inventory`, `procurement`, `audits`, `scanner`, `users`, `transactions`, `details`, `logistics`
- Supported languages: `en` (English), `vi` (Vietnamese), `ja` (Japanese), `zh-CN` (Simplified Chinese), `zh-TW` (Traditional Chinese), `fr` (French), `de` (German), `es` (Spanish)
- Formatting: `formatDate(date, options?)`, `formatDateTime(date)`, `formatNumber(number, options?)`

## Code Layout
- `frontend/src/i18n/`: Core types, context provider, and 8 locale directories
- `frontend/src/components/layout/`: `Sidebar.tsx`, `Navbar.tsx`, `ThemeToggle.tsx`
- `frontend/src/components/common/`: `Pagination.tsx`, `FilterDialog.tsx`, `ComboBox.tsx`, `Modal.tsx`, `DialogFooter.tsx`, `DetailFieldGrid.tsx`, `StatusBadge.tsx`
- `frontend/src/components/tables/` & domain tables: `UserTable.tsx`, `InventoryTable.tsx`, `ProcurementOrdersTable.tsx`, `ProcurementInvoicesTable.tsx`, `BatchDeviceTable.tsx`, `AssetSerializedTable.tsx`, `LocationAssetsTable.tsx`, etc.
- `frontend/src/components/modals/` & `drawers/`: Modals and drawers with decomposed submodules in respective subdirectories
- `frontend/src/views/`: Primary views with decomposed submodules in respective subdirectories
- `tests/e2e/`: Requirement-driven E2E test runner and test cases
