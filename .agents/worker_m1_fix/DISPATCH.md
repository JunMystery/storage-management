## 2026-08-28T09:12:39+07:00
You are worker_m1_fix, the remediation implementation worker for Milestone 1 Iteration 2.
Your working directory is: d:\Git\storage-management\.agents\worker_m1_fix\

Read ORIGINAL_REQUEST.md at: d:\Git\storage-management\.agents\ORIGINAL_REQUEST.md
Read PROJECT.md at: d:\Git\storage-management\PROJECT.md
Read fix_plan.md at: d:\Git\storage-management\.agents\explorer_m1_fix\fix_plan.md
Read the Forensic Auditor report at: d:\Git\storage-management\.agents\auditor_m1\handoff.md
Read the Challenger reports at: d:\Git\storage-management\.agents\challenger_m1_2\handoff.md and challenger_m1_1\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or misreport file metrics. The Forensic Auditor will independently measure every file line count and verify integrity. Accurate reporting is strictly enforced.

Your Scope & Implementation Tasks:
1. Decompose `frontend/src/i18n/types/modules.ts`:
   - Create `frontend/src/i18n/types/modules/assets.ts` (~80 LOC)
   - Create `frontend/src/i18n/types/modules/inventory.ts` (~85 LOC)
   - Create `frontend/src/i18n/types/modules/procurement.ts` (~75 LOC)
   - Create `frontend/src/i18n/types/modules/audits.ts` (~75 LOC)
   - Create `frontend/src/i18n/types/modules/scanner.ts` (~30 LOC)
   - Create `frontend/src/i18n/types/modules/users.ts` (~35 LOC)
   - Create `frontend/src/i18n/types/modules/transactions.ts` (~135 LOC)
   - Create `frontend/src/i18n/types/modules/details.ts` (~35 LOC)
   - Update `frontend/src/i18n/types/modules.ts` to re-export all domain interfaces as `ModuleTranslations` (~25 LOC barrel).
2. Decompose all 8 locales dictionaries under `frontend/src/i18n/locales/`:
   For each locale (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`):
   - Create `locales/<lang>/modules/assets.ts`
   - Create `locales/<lang>/modules/inventory.ts`
   - Create `locales/<lang>/modules/procurement.ts`
   - Create `locales/<lang>/modules/audits.ts`
   - Create `locales/<lang>/modules/scanner.ts`
   - Create `locales/<lang>/modules/users.ts`
   - Create `locales/<lang>/modules/transactions.ts`
   - Create `locales/<lang>/modules/details.ts`
   - Update `locales/<lang>/modules.ts` to import and aggregate all submodules (~22 LOC barrel).
3. Fix German key typo in `locales/de/modules/details.ts`: `oemCoverage: 'OEM-Hardware-Garantieabdeckung'`.
4. Fix Traditional Chinese character in `locales/zh-TW/modules/transactions.ts`: `naHardwareAsset: '不適用 (硬體設備)'`.
5. Expand `types/core.ts` & all 8 `locales/*/core.ts` with 11 workflow status keys under `common` (`draft`, `pendingApproval`, `inProgress`, `completed`, `approved`, `cancelled`, `rejected`, `paid`, `partiallyPaid`, `unpaid`, `void`).
6. Expand `StatusBadge.tsx` `statusTranslationKeyMap` to include all 12 remaining status codes (`pending_approval`, `in_progress`, `paid`, `partially_paid`, `draft`, `unpaid`, `cancelled`, `void`, `rejected`, `adjust`, `rma_out`, `rma_in`).
7. Verification & Measurement:
   - Measure actual line counts for every file created or modified (all MUST be < 300 LOC, target < 150 LOC).
   - Run `npm run build` in `frontend/` to confirm zero TypeScript compilation errors.
   - Run `go test -v ./...` in `backend/` to confirm zero backend regressions.
   - Run `node tests/e2e/run.mjs` to confirm all 90 E2E tests pass.
8. Write your handoff report to `d:\Git\storage-management\.agents\worker_m1_fix\handoff.md` with accurate measured LOC tables and send a message back to parent (conv ID: dada192c-01c8-4e2b-9063-133c4d0e65e7).
