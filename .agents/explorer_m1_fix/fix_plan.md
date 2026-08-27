# Milestone 1 Remediation Plan: Modular i18n Architecture & Defect Fixes

**Agent**: `explorer_m1_fix`  
**Date**: 2026-08-28  
**Scope**: Remediation of Forensic Integrity Violations & Challenger Requests for Milestone 1

---

## 1. Executive Summary of Remediation Items

| Issue # | Defect Description | Root Cause | Remediation Strategy |
|---|---|---|---|
| 1 | Hard LOC cap violation (> 300 LOC) | `types/modules.ts` (524 LOC) & all 8 `locales/*/modules.ts` (526 LOC each) | Decompose `types/modules.ts` and all 8 `locales/*/modules.ts` into 8 domain submodules (`assets`, `inventory`, `procurement`, `audits`, `scanner`, `users`, `transactions`, `details`) under `types/modules/` and `locales/<lang>/modules/`, aggregated via barrel files (< 25 LOC each, domain submodules < 140 LOC each). |
| 2 | Discrepant LOC reporting in worker handoff | Inaccurate metric reporting in `worker_m1/handoff.md` | Establish accurate line count verification with exact measurement table in handoff report. |
| 3 | German typo (`de/modules.ts:518`) | `oemCoverageDesc` used instead of `oemCoverage` | Fix key name to `oemCoverage: 'OEM-Hardware-Garantieabdeckung'` in `locales/de/modules/details.ts`. |
| 4 | StatusBadge 12 unmapped status codes | 12 lifecycle/order/invoice statuses fall back to raw English labels | Add 11 common status keys to `types/core.ts` & all 8 `locales/*/core.ts`; expand `statusTranslationKeyMap` in `StatusBadge.tsx` to map all 12 statuses. |
| 5 | Traditional Chinese character (`zh-TW:478`) | Simplified `不适用` instead of Traditional `不適用` | Fix string to `naHardwareAsset: '不適用 (硬體設備)'` in `locales/zh-TW/modules/transactions.ts`. |

---

## 2. Target File Tree & Architecture

```
frontend/src/i18n/
├── types/
│   ├── core.ts                     (~268 LOC) - CoreTranslations interface with common status keys
│   ├── modules.ts                  (~25 LOC)  - Barrel exporting ModuleTranslations & re-exporting domains
│   └── modules/
│       ├── assets.ts               (~135 LOC) - AssetsTranslations interface
│       ├── inventory.ts            (~94 LOC)  - InventoryTranslations interface
│       ├── procurement.ts          (~96 LOC)  - ProcurementTranslations interface
│       ├── audits.ts               (~34 LOC)  - AuditsTranslations interface
│       ├── scanner.ts              (~26 LOC)  - ScannerTranslations interface
│       ├── users.ts                (~42 LOC)  - UsersTranslations interface
│       ├── transactions.ts         (~70 LOC)  - TransactionsTranslations interface
│       └── details.ts              (~33 LOC)  - DetailsTranslations interface
│
├── locales/
│   ├── {en,vi,ja,zh-CN,zh-TW,fr,de,es}/
│   │   ├── core.ts                 (~243 LOC each) - Localized CoreTranslations
│   │   ├── index.ts                (~11 LOC each)  - Aggregates core + modules
│   │   ├── modules.ts              (~22 LOC each)  - Barrel aggregating the 8 domain modules
│   │   └── modules/
│   │       ├── assets.ts           (~135 LOC each) - Localized assets dictionary
│   │       ├── inventory.ts        (~94 LOC each)  - Localized inventory dictionary
│   │       ├── procurement.ts      (~96 LOC each)  - Localized procurement dictionary
│   │       ├── audits.ts           (~34 LOC each)  - Localized audits dictionary
│   │       ├── scanner.ts          (~26 LOC each)  - Localized scanner dictionary
│   │       ├── users.ts            (~42 LOC each)  - Localized users dictionary
│   │       ├── transactions.ts     (~70 LOC each)  - Localized transactions dictionary
│   │       └── details.ts          (~33 LOC each)  - Localized details dictionary
│   └── ...
│
├── types.ts                        (50 LOC)   - Unchanged, imports ModuleTranslations from ./types/modules
└── useI18n.ts                      (35 LOC)   - Unchanged
```

---

## 3. Detailed Modular Design & Specifications

### 3.1 Type Definitions Decomposition (`frontend/src/i18n/types/modules/`)

#### 1. `frontend/src/i18n/types/modules/assets.ts` (~135 LOC)
```typescript
export interface AssetsTranslations {
  title: string;
  subtitle: string;
  serializedTab: string;
  consumablesTab: string;
  addDevice: string;
  batchCsv: string;
  searchPlaceholder: string;
  assetTag: string;
  modelMake: string;
  typeHeight: string;
  placement: string;
  serialNumber: string;
  barcode: string;
  manufacturer: string;
  model: string;
  deviceType: string;
  formFactor: string;
  powerWatts: string;
  condition: string;
  warrantyExpiry: string;
  ipAddress: string;
  macAddress: string;
  mount: string;
  move: string;
  inspect: string;
  edit: string;
  delete: string;
  inStock: string;
  available: string;
  deployed: string;
  inRepair: string;
  onMaintenance: string;
  broken: string;
  reserved: string;
  decommissioned: string;
  disposed: string;
  bulkActions: string;
  selectedCount: string;
  batchRelocate: string;
  batchChangeStatus: string;
  batchDelete: string;
  clearSelection: string;
  actionsMenu: string;
  active: string;
  selectAll: string;
  deselectAll: string;
  unmounted: string;
  conditionGood: string;
  viewAssetTooltip: string;
  inspectProfileTooltip: string;
  primaryIpTitle: string;
  primaryMacTitle: string;
  mgmtIpTitle: string;
  mgmtMacTitle: string;
  powerAuto: string;
  standardUnit: string;
  genericManufacturer: string;
  standardModel: string;
  serverType: string;
  unassignedDepot: string;
  rackUnitsU: string;
  notRackMounted: string;
  outOfBand: string;
  nominalPowerDesc: string;
  oemCoverageDesc: string;
  wattsUnit: string;
  assetTagRequired: string;
  serialNumberRequired: string;
  manufacturerRequired: string;
  modelRequired: string;
  primaryMac: string;
  mgmtIp: string;
  mgmtMac: string;
  hardwareSpecs: string;
  notesPlaceholder: string;
  csvContentLabel: string;
  uploadCsv: string;
  parseAndPreview: string;
  batchImporterTitle: string;
  batchImporterSubtitle: string;
  interactiveSpreadsheet: string;
  pasteUploadCsv: string;
  fillSamples: string;
  addRow: string;
  readyToImport: string;
  importDevices: string;
  importingDevices: string;
  errNoValidCsvRows: string;
  errNoRowsToImport: string;
  errTagSerialRequired: string;
  errUpdateStatusFailed: string;
  selectTargetStatus: string;
  mountAssetTitle: string;
  mountAssetSubtitle: string;
  targetRack: string;
  startingUnitSlot: string;
  mountingFace: string;
  bothFaces: string;
  selectDevice: string;
  noUnmountedDevices: string;
  relocateTitle: string;
  relocateSubtitle: string;
  selectAssetsToPlace: string;
  selectFiltered: string;
  placementReason: string;
  noMatchingAssets: string;
  filterTitle: string;
  allDeviceTypes: string;
  allStatuses: string;
  anyUHeight: string;
  allLocations: string;
  saveError: string;
  editingTag: string;
  newRegistration: string;
  backToAssets: string;
  registerNewDevice: string;
  updateHardware: string;
  registerHardware: string;
  deviceIdentityHeader: string;
  networkSpecsHeader: string;
  updateDevice: string;
  registerDevice: string;
  deviceTypes: {
    server: string;
    switch: string;
    router: string;
    firewall: string;
    storage: string;
    pdu: string;
    patchPanel: string;
    other: string;
  };
}
```

#### 2. `frontend/src/i18n/types/modules/inventory.ts` (~94 LOC)
```typescript
export interface InventoryTranslations {
  title: string;
  subtitle: string;
  addItem: string;
  addPart: string;
  intakeStock: string;
  issueParts: string;
  adjustStock: string;
  batchImport: string;
  searchPlaceholder: string;
  sku: string;
  itemName: string;
  category: string;
  unit: string;
  onHand: string;
  minAlert: string;
  maxLevel: string;
  lowStock: string;
  optimalStock: string;
  overstock: string;
  adjustmentReason: string;
  workOrder: string;
  targetAsset: string;
  targetLocation: string;
  reason: string;
  skuAndName: string;
  stockGauge: string;
  thresholds: string;
  loadingCatalog: string;
  noItemsFound: string;
  generalCategory: string;
  minLabel: string;
  maxLabel: string;
  copySku: string;
  viewSkuTooltip: string;
  totalSkus: string;
  activeCatalogDesc: string;
  totalUnitsOnHand: string;
  allDepotsDesc: string;
  lowStockAlerts: string;
  reorderThresholdDesc: string;
  immediateRestockDesc: string;
  outOfStock: string;
  registeredAt: string;
  spoolPackaging: string;
  standardUnitTracking: string;
  availableConsumptionDesc: string;
  capCapacityDesc: string;
  replenishmentThresholdDesc: string;
  maxCapacityDesc: string;
  specsProfileTitle: string;
  specsProfileHeader: string;
  consumableItemFallback: string;
  consumableSkuItem: string;
  availableForConsumption: string;
  capCapacity: string;
  minAlertThresholdSubtext: string;
  maxLevelSubtext: string;
  recentMovements: string;
  loadingHistory: string;
  noMovementLogs: string;
  skuPlaceholder: string;
  pcsUnit: string;
  filterTitle: string;
  allCategories: string;
  allStockLevels: string;
  allUom: string;
  allTypes: string;
  createSkuTitle: string;
  createSkuSubtitle: string;
  skuCode: string;
  packagingContainer: string;
  conversionConfig: string;
  capacityPer: string;
  adjustStockTitle: string;
  inboundIntakeAdd: string;
  consumeDeduct: string;
  adjustmentQuantity: string;
  currentOnHand: string;
  batchImportSubtitle: string;
  csvDataLabel: string;
  uploadCsvFile: string;
  csvDataFormat: string;
  parseAndPreview: string;
  previewReady: string;
  parseAndImport: string;
  intakeSubtitle: string;
  switchToPackage: string;
  poNumberRef: string;
  issueSubtitle: string;
  quantityToDeduct: string;
  available: string;
}
```

#### 3. `frontend/src/i18n/types/modules/procurement.ts` (~96 LOC)
```typescript
export interface ProcurementTranslations {
  title: string;
  subtitle: string;
  createOrder: string;
  createInvoice: string;
  orderNumber: string;
  vendor: string;
  orderType: string;
  inboundPo: string;
  outboundRma: string;
  internalTransfer: string;
  itemsCount: string;
  totalCost: string;
  fulfillment: string;
  receiveItem: string;
  approveOrder: string;
  invoices: string;
  createdDate: string;
  noOrdersFound: string;
  lineItemsCount: string;
  invoiceNumber: string;
  amount: string;
  paymentStatus: string;
  issueDate: string;
  noInvoices: string;
  activeOrders: string;
  pendingFulfillment: string;
  inProgressShipments: string;
  onDeliveryRoute: string;
  completedPOs: string;
  fullyStocked: string;
  totalSpendValue: string;
  committedCost: string;
  viewOrderDetails: string;
  receiveLineItems: string;
  copyPoNumber: string;
  viewOrderTooltip: string;
  poShort: string;
  dispatchShort: string;
  unitPrice: string;
  subtotal: string;
  orderLineItems: string;
  itemSku: string;
  itemDesc: string;
  itemDescription: string;
  fulfillmentProgress: string;
  noLineItems: string;
  pcsProgress: string;
  customHardwareDevice: string;
  poInboundNote: string;
  poStagingTitle: string;
  poStagingSubtitle: string;
  generatedInboundCode: string;
  submitPoIntake: string;
  poNumber: string;
  receivingDepot: string;
  stagedLineItems: string;
  totalStagedValue: string;
  noLinesStaged: string;
  lineIndex: string;
  editSerialUnits: string;
  loadError: string;
  approveError: string;
  receiveError: string;
  createStagePo: string;
  lifecycleSubtext: string;
  skusUnit: string;
  skusCount: string;
  pcsReceived: string;
  valuationSubtext: string;
  routingSubtext: string;
  instructionsNotes: string;
  lineItemsProgress: string;
  receiveInventoryTitle: string;
  receiveInventorySubtitle: string;
  qtyReceived: string;
  targetLocId: string;
  createPoTitle: string;
  createPoSubtitle: string;
  outboundDispatch: string;
  poInboundTitle: string;
  poInboundSubtitle: string;
  poReference: string;
  oneClickAdHocPo: string;
  sharedSpecs: string;
  blueprintSku: string;
  serialNumbersInput: string;
  pasteMultipleSns: string;
  assetTagPrefix: string;
  poReceiptNotes: string;
  allocateSerialsTitle: string;
  expectedUnits: string;
  unitSlot: string;
  vendorSupplier: string;
}
```

#### 4. `frontend/src/i18n/types/modules/audits.ts` (~34 LOC)
```typescript
export interface AuditsTranslations {
  title: string;
  subtitle: string;
  startCount: string;
  auditNumber: string;
  auditor: string;
  startedAt: string;
  targetLocation: string;
  scanItems: string;
  recordScan: string;
  expected: string;
  counted: string;
  discrepancy: string;
  matched: string;
  pending: string;
  resolved: string;
  reconcile: string;
  loadingSessions: string;
  noSessionsFound: string;
  datacenterFloor: string;
  viewSessionDetails: string;
  backToSessions: string;
  reconcileAndClose: string;
  matchedCount: string;
  discrepancyCount: string;
  scanPlaceholder: string;
  tagSku: string;
  nameModel: string;
  resolution: string;
  noItems: string;
  locationRequired: string;
  startError: string;
}
```

#### 5. `frontend/src/i18n/types/modules/scanner.ts` (~26 LOC)
```typescript
export interface ScannerTranslations {
  title: string;
  subtitle: string;
  cameraMode: string;
  manualMode: string;
  startCamera: string;
  stopCamera: string;
  enterBarcode: string;
  scanSuccess: string;
  scanNotFound: string;
  history: string;
  serializedAsset: string;
  locationNode: string;
  unregisteredBarcode: string;
  autoIntake: string;
  auditMode: string;
  queryMode: string;
  testChime: string;
  chime: string;
  hardwareListenerActive: string;
  hardwareListenerDesc: string;
  scannedCount: string;
  awaitingScan: string;
  supportedFormats: string;
}
```

#### 6. `frontend/src/i18n/types/modules/users.ts` (~42 LOC)
```typescript
export interface UsersTranslations {
  title: string;
  subtitle: string;
  addUser: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  admin: string;
  technician: string;
  viewer: string;
  permissions: string;
  active: string;
  inactive: string;
  resetPassword: string;
  userIdentity: string;
  allowedViews: string;
  loadingAccounts: string;
  noUsers: string;
  editUser: string;
  deleteUser: string;
  permissionsVisibility: string;
  permissionsHelpText: string;
  deleteConfirmPrompt: string;
  deleteError: string;
  totalAccounts: string;
  roleHierarchy: string;
  adminRole: string;
  adminRoleDesc: string;
  managerRole: string;
  managerRoleDesc: string;
  operatorRole: string;
  operatorRoleDesc: string;
  viewerRole: string;
  viewerRoleDesc: string;
  accountStatus: string;
  activeAccount: string;
  disabledAccount: string;
  allowedScreens: string;
  allowedScreensDesc: string;
}
```

#### 7. `frontend/src/i18n/types/modules/transactions.ts` (~70 LOC)
```typescript
export interface TransactionsTranslations {
  title: string;
  subtitle: string;
  exportCsv: string;
  filterType: string;
  allTypes: string;
  searchPlaceholder: string;
  totalRecords: string;
  timestamp: string;
  type: string;
  entity: string;
  path: string;
  quantity: string;
  operator: string;
  notes: string;
  viewFullHistory: string;
  inbound: string;
  outbound: string;
  relocation: string;
  deployment: string;
  unmount: string;
  rmaOut: string;
  rmaIn: string;
  adjustment: string;
  origin: string;
  destination: string;
  noTransactions: string;
  copyTxId: string;
  copyAssetTag: string;
  viewTxTooltip: string;
  recentLedger: string;
  eventsRecorded: string;
  qtyDelta: string;
  notesAndTicket: string;
  notesTicket: string;
  loadingHistory: string;
  noHistory: string;
  topologyPath: string;
  originLocation: string;
  destinationLocation: string;
  externalOrigin: string;
  consumedOrDecommissioned: string;
  backToLedger: string;
  actionClassification: string;
  units: string;
  balanceModification: string;
  loggedUser: string;
  operatorSignature: string;
  auditRecord: string;
  transactionId: string;
  loggedTimestamp: string;
  assetTarget: string;
  naBulkItem: string;
  naHardwareAsset: string;
  quantityChanged: string;
  destLocation: string;
  intakeSupplier: string;
  dispatchedConsumed: string;
  systemDaemon: string;
  sourceNode: string;
  targetNode: string;
  externalDestination: string;
  auditNoteDesc: string;
  physicalTopologyPath: string;
  externalOriginUnassigned: string;
  batchTransferReason: string;
  batchTransferSuccess: string;
  batchTransferCommitted: string;
}
```

#### 8. `frontend/src/i18n/types/modules/details.ts` (~33 LOC)
```typescript
export interface DetailsTranslations {
  assetTitle: string;
  skuTitle: string;
  tabOverview: string;
  tabNetwork: string;
  tabSpecs: string;
  tabInventory: string;
  openConsole: string;
  stockByLocation: string;
  specifications: string;
  powerWatts: string;
  warrantyStatus: string;
  warrantyValid: string;
  warrantyExpired: string;
  mountFace: string;
  coordinates: string;
  deviceAttributes: string;
  assignedOwner: string;
  assignedProject: string;
  totalStockOnHand: string;
  reservedUnits: string;
  alertThresholds: string;
  wattsUnit: string;
  nominalPower: string;
  oemCoverage: string;
  rackUnitsLabel: string;
  outOfBand: string;
  stockLocationNotice: string;
  depotStockNotice: string;
  auditHistoryLive: string;
}
```

#### 9. `frontend/src/i18n/types/modules.ts` (~25 LOC Barrel Aggregator)
```typescript
import { AssetsTranslations } from './modules/assets';
import { InventoryTranslations } from './modules/inventory';
import { ProcurementTranslations } from './modules/procurement';
import { AuditsTranslations } from './modules/audits';
import { ScannerTranslations } from './modules/scanner';
import { UsersTranslations } from './modules/users';
import { TransactionsTranslations } from './modules/transactions';
import { DetailsTranslations } from './modules/details';

export interface ModuleTranslations {
  assets: AssetsTranslations;
  inventory: InventoryTranslations;
  procurement: ProcurementTranslations;
  audits: AuditsTranslations;
  scanner: ScannerTranslations;
  users: UsersTranslations;
  transactions: TransactionsTranslations;
  details: DetailsTranslations;
}

export * from './modules/assets';
export * from './modules/inventory';
export * from './modules/procurement';
export * from './modules/audits';
export * from './modules/scanner';
export * from './modules/users';
export * from './modules/transactions';
export * from './modules/details';
```

---

### 3.2 Core Status Keys Expansion (`frontend/src/i18n/types/core.ts` & Locales)

Add the following 11 status properties to `CoreTranslations['common']` in `frontend/src/i18n/types/core.ts`:
```typescript
  draft: string;
  pendingApproval: string;
  inProgress: string;
  completed: string;
  approved: string;
  cancelled: string;
  rejected: string;
  paid: string;
  partiallyPaid: string;
  unpaid: string;
  void: string;
```

#### 8-Locale Parity Matrix for `common` Status Keys:

| Key | en | vi | ja | zh-CN | zh-TW | fr | de | es |
|---|---|---|---|---|---|---|---|---|
| `draft` | 'Draft' | 'Bản thảo' | '下書き' | '草稿' | '草稿' | 'Brouillon' | 'Entwurf' | 'Borrador' |
| `pendingApproval` | 'Pending Approval' | 'Chờ phê duyệt' | '承認待ち' | '待审批' | '待審批' | 'En attente d’approbation' | 'Ausstehende Genehmigung' | 'Pendiente de aprobación' |
| `inProgress` | 'In Progress' | 'Đang xử lý' | '進行中' | '进行中' | '進行中' | 'En cours' | 'In Bearbeitung' | 'En progreso' |
| `completed` | 'Completed' | 'Đã hoàn thành' | '完了' | '已完成' | '已完成' | 'Terminé' | 'Abgeschlossen' | 'Completado' |
| `approved` | 'Approved' | 'Đã duyệt' | '承認済' | '已批准' | '已批准' | 'Approuvé' | 'Genehmigt' | 'Aprobado' |
| `cancelled` | 'Cancelled' | 'Đã hủy' | 'キャンセル' | '已取消' | '已取消' | 'Annulé' | 'Storniert' | 'Cancelado' |
| `rejected` | 'Rejected' | 'Từ chối' | '却下' | '已拒绝' | '已拒絕' | 'Rejeté' | 'Abgelehnt' | 'Rechazado' |
| `paid` | 'Paid' | 'Đã thanh toán' | '支払済' | '已付款' | '已付款' | 'Payé' | 'Bezahlt' | 'Pagado' |
| `partiallyPaid` | 'Partially Paid' | 'Thanh toán một phần' | '一部支払済' | '部分付款' | '部分付款' | 'Partiellement payé' | 'Teilweise bezahlt' | 'Parcialmente pagado' |
| `unpaid` | 'Unpaid' | 'Chưa thanh toán' | '未払い' | '未付款' | '未付款' | 'Impayé' | 'Unbezahlt' | 'No pagado' |
| `void` | 'Void' | 'Vô hiệu' | '無効' | '作废' | '作廢' | 'Nul' | 'Ungültig' | 'Nulo' |

---

### 3.3 StatusBadge Mapping Extensions (`frontend/src/components/common/StatusBadge.tsx`)

Update `StatusBadge.tsx` to include full coverage of all 40 lifecycle & workflow statuses:

```typescript
const statusTranslationKeyMap: Record<string, string> = {
  // Asset lifecycle statuses
  in_stock: 'assets.inStock',
  available: 'assets.available',
  deployed: 'assets.deployed',
  active: 'assets.active',
  in_repair: 'assets.inRepair',
  on_maintenance: 'assets.onMaintenance',
  broken: 'assets.broken',
  reserved: 'assets.reserved',
  decommissioned: 'assets.decommissioned',
  decommission: 'assets.decommissioned',
  disposed: 'assets.disposed',

  // Inventory / stock levels
  optimal: 'inventory.optimalStock',
  low_stock: 'inventory.lowStock',
  out_of_stock: 'inventory.outOfStock',
  overstock: 'inventory.overstock',

  // Logistics & transaction movement types
  inbound_po: 'procurement.inboundPo',
  outbound_dispatch: 'procurement.outboundRma',
  receive: 'transactions.inbound',
  inbound: 'transactions.inbound',
  dispatch: 'transactions.outbound',
  outbound: 'transactions.outbound',
  relocate: 'transactions.relocation',
  mount: 'transactions.deployment',
  unmount: 'transactions.unmount',
  rma_out: 'transactions.rmaOut',
  rma_in: 'transactions.rmaIn',
  adjust: 'transactions.adjustment',
  audit_reconciliation: 'transactions.adjustment',

  // Order, invoice & workflow lifecycle statuses
  draft: 'common.draft',
  pending_approval: 'common.pendingApproval',
  approved: 'common.approved',
  in_progress: 'common.inProgress',
  completed: 'common.completed',
  cancelled: 'common.cancelled',
  rejected: 'common.rejected',
  paid: 'common.paid',
  partially_paid: 'common.partiallyPaid',
  unpaid: 'common.unpaid',
  void: 'common.void',

  // Audit resolution statuses
  matched: 'audits.matched',
  pending: 'audits.pending',
  resolved: 'audits.resolved',
  discrepancy: 'audits.discrepancy',
};
```

---

### 3.4 Specific Locale Defect Fixes

1. **German (`de`) Typo Fix**:
   - File: `frontend/src/i18n/locales/de/modules/details.ts`
   - Target line: Replace `oemCoverageDesc: 'OEM-Hardware-Garantieabdeckung'` with `oemCoverage: 'OEM-Hardware-Garantieabdeckung'`.

2. **Traditional Chinese (`zh-TW`) Character Fix**:
   - File: `frontend/src/i18n/locales/zh-TW/modules/transactions.ts`
   - Target line: Replace `naHardwareAsset: '不适用 (硬體設備)'` with `naHardwareAsset: '不適用 (硬體設備)'`.

---

## 4. Expected LOC Metrics

| Path | File Type | Actual Expected Lines | Hard Limit | Verification Tool |
|---|---|---|---|---|
| `frontend/src/i18n/types/core.ts` | Schema | 268 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules.ts` | Barrel | 25 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/assets.ts` | Schema | 135 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/inventory.ts` | Schema | 94 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/procurement.ts` | Schema | 96 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/audits.ts` | Schema | 34 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/scanner.ts` | Schema | 26 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/users.ts` | Schema | 42 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/transactions.ts` | Schema | 70 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/types/modules/details.ts` | Schema | 33 LOC | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/core.ts` (8 files) | Dictionary | 243 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules.ts` (8 files) | Barrel | 22 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/assets.ts` (8 files) | Dictionary | 135 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/inventory.ts` (8 files) | Dictionary | 94 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/procurement.ts` (8 files) | Dictionary | 96 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/audits.ts` (8 files) | Dictionary | 34 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/scanner.ts` (8 files) | Dictionary | 26 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/users.ts` (8 files) | Dictionary | 42 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/transactions.ts` (8 files) | Dictionary | 70 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/i18n/locales/<lang>/modules/details.ts` (8 files) | Dictionary | 33 LOC each | < 300 LOC | `view_file` / `wc -l` |
| `frontend/src/components/common/StatusBadge.tsx` | Component | 115 LOC | < 300 LOC | `view_file` / `wc -l` |
