# Original User Request

## Initial Request — 2026-08-28T01:50:40Z

Complete i18n localization audit and migration for an existing React/TypeScript storage management frontend. The project already has a working i18n system (`useI18n()` hook, `I18nContext.tsx` provider, `LanguageSelector.tsx`) with 8 supported languages and typed translation dictionaries — but approximately **51 component files** still contain hardcoded English strings that bypass the translation system. Every hardcoded user-facing string must be identified, mapped to a translation key, and replaced with a `t()` call. Real human-quality translations must be provided for **all 8 languages**: English (en), Vietnamese (vi), Japanese (ja), Simplified Chinese (zh-CN), Traditional Chinese (zh-TW), French (fr), German (de), and Spanish (es). New translation keys and their TypeScript interfaces must be added where needed.

Working directory: d:\Git\storage-management
Integrity mode: demo

## Requirements

### R1. Deep scan and migrate all hardcoded English strings

Scan every `.tsx` file under `frontend/src/` for hardcoded user-facing English text (button labels, table headers, modal titles, subtitles, empty states, placeholder text, tooltips, badges, status labels, form labels, tab labels, breadcrumbs, error messages, and any other visible UI text). Replace each with the appropriate `t('namespace.key')` call using the `useI18n()` hook. This includes but is not limited to the following detected component groups:

**Views**: `DashboardView`, `LoginView`, `ScannerView`, `AssetsView`, `InventoryView`, `ProcurementView`, `AuditView`, `AssetFormView`, `ItemDetailView`, `TransactionDetailView`, `TransactionPathVisualizer`, `OrderItemsTable`, `ItemMovementHistory`

**Modals & Drawers**: `AssetDetailDrawer`, `AssetDetailModal`, `BatchDeviceModal`, `BatchDeviceTable`, `LocationModal`, `MountAssetModal`, `RelocateAssetModal`, `ProcurementModals`, `POInboundAssetModal`, `BatchConsumableModal`, `CreateItemModal`, `IntakeConsumableModal`, `IssueConsumableModal`, `InventoryFilterDialog`, `AssetFilterDialog`, `AssetBulkActionBar`, `AssetBulkStatusModal`, `UnmountedAssetSelector`

**Tables, Grids, & Subcomponents**: `UserTable`, `TransactionTable`, `InventoryTable`, `ProcurementOrdersTable`, `ProcurementInvoicesTable`, `ProcurementMetricStrip`, `AuditDetailView`, `AuditSessionsGrid`, `AssetIdentityFields`, `AssetNetworkSpecsFields`, `InventoryKpiGrid`, `DashboardMetricGrid`, `SpatialCapacitySection`, `AssetChip`, `SKUChip`

**Navigation & Layout**: `Sidebar`, `Navbar`, `FilterDialog` (common), `Pagination`

### R2. Add new translation keys with full type safety

For any hardcoded string that does not have an existing translation key, add:
1. The key to the TypeScript interface in `frontend/src/i18n/types/core.ts` (for common/nav/auth/dashboard keys) or `frontend/src/i18n/types/modules.ts` (for domain-specific keys under assets/inventory/procurement/audits/scanner/users/transactions/details namespaces).
2. The actual translated value in ALL 8 language dictionaries under `frontend/src/i18n/locales/{en,vi,ja,zh-CN,zh-TW,fr,de,es}/core.ts` and `modules.ts`.

All translations must be real, human-quality translations — not machine-generated placeholders or English copies.

### R3. Maintain existing architecture constraints

- Every source file must remain strictly under **300 lines of code** (target < 150 LOC per sub-module). If a file would exceed this limit after migration, decompose it into smaller sub-components.
- Do NOT create Git tags.
- Do NOT modify backend Go code.
- Do NOT break existing functionality — this is a text-only migration.
- The existing `resolveKey()` function in `I18nContext.tsx` supports multiple key path strategies: `t('assets.title')`, `t('modules.assets.title')`, and `t('core.common.filter')` all resolve correctly. Prefer the shortest form (e.g., `t('assets.title')` over `t('modules.assets.title')`).

## Acceptance Criteria

### Build Verification
- [ ] `npm run build` in `frontend/` exits with code 0 (zero TypeScript errors, zero Vite build errors)
- [ ] `go test -v ./...` in `backend/` exits with code 0 (all tests pass, no regressions)
- [ ] `docker compose down; docker compose up -d --build` succeeds and `curl -s http://localhost:11259/health` returns `{"success":true,"data":{"status":"ok"}}`

### i18n Completeness
- [ ] Running `grep -rn ">[A-Z][a-z]" frontend/src/**/*.tsx` returns no matches for hardcoded user-facing English text inside JSX elements (excluding code logic, className strings, and data-attribute values)
- [ ] Running `grep -rn "'[A-Z][a-z][a-zA-Z ]*'" frontend/src/**/*.tsx | grep -v "className\|import\|from\|type:\|interface\|const \|console\.\|\.log\|key=\|value=\|variant="` returns no matches for hardcoded English string literals used as UI labels
- [ ] Every new key added to `types/core.ts` or `types/modules.ts` has corresponding values in ALL 8 locale files (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`)
- [ ] The `npm run build` TypeScript compilation confirms type safety — any missing key in any locale file will cause a build failure

### Architecture
- [ ] No `.tsx` file exceeds 300 lines of code
- [ ] No Git tags are created
- [ ] No backend Go files are modified
