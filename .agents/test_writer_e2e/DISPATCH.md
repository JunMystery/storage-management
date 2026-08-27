## 2026-08-28T01:59:23Z
You are test_writer_e2e, the test engineer for the E2E Testing Track.
Your working directory is: d:\Git\storage-management\.agents\test_writer_e2e\

Read ORIGINAL_REQUEST.md at: d:\Git\storage-management\.agents\ORIGINAL_REQUEST.md
Read PROJECT.md at: d:\Git\storage-management\PROJECT.md

Your task:
1. Design and implement an automated E2E test suite and test runner under `tests/e2e/` (e.g. TypeScript/Node or Vitest/custom test runner) verifying the i18n requirements across 4 systematic tiers:
   - **Tier 1 (Feature Coverage)**: >=5 tests per feature:
     * All 8 locales (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`) loadable without runtime error.
     * Key resolution for core namespaces (`common`, `auth`, `nav`, `dashboard`, `locations`).
     * Key resolution for module namespaces (`assets`, `inventory`, `procurement`, `audits`, `scanner`, `users`, `transactions`, `details`, `logistics`).
     * Parameter interpolation (`{param}`).
     * Fallback to English when key is missing in active locale.
     * Date, time, and number formatting according to active locale.
   - **Tier 2 (Boundary & Corner Cases)**: >=5 tests per feature:
     * Non-existent key path handling (graceful fallback).
     * Empty string parameters / missing interpolation tokens.
     * Special characters, CJK characters, accents in French/Spanish/German.
     * Rapid language switching and reactivity.
     * Long string wrapping / overflow safety.
   - **Tier 3 (Cross-Feature Combinations)**:
     * StatusBadge dynamic resolution with language switching.
     * Nested namespace resolution (`t('assets.title')` vs `t('modules.assets.title')`).
     * Interpolation combined with date/number formatters.
   - **Tier 4 (Real-World Acceptance Scenarios)**:
     * Complete dictionary key parity check (verifies every key in `types/core.ts` & `types/modules.ts` exists in all 8 locale files).
     * Source code static audit runner (scans all `.tsx` files in `frontend/src/` for unmigrated hardcoded English text in JSX elements and raw UI string literals).
     * File LOC compliance auditor (verifies no `.tsx` file in `frontend/src/` exceeds 300 LOC).
2. Write `TEST_INFRA.md` at project root (`d:\Git\storage-management\TEST_INFRA.md`) detailing test architecture and feature coverage matrix.
3. Once the test suite is implemented and runnable, publish `TEST_READY.md` at project root (`d:\Git\storage-management\TEST_READY.md`).
4. Write your handoff report to `d:\Git\storage-management\.agents\test_writer_e2e\handoff.md` and send a message back to parent (conv ID: dada192c-01c8-4e2b-9063-133c4d0e65e7).
