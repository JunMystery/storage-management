# Challenger Verification Report: Milestone 1

**Agent**: `challenger_m1_1`  
**Milestone**: Milestone 1 (i18n Foundation & 8-Locale Dictionaries Expansion)  
**Parent Agent**: `parent` (`dada192c-01c8-4e2b-9063-133c4d0e65e7`)  
**Verdict**: **REQUEST_CHANGES**

---

## 1. Observation

A deep, adversarial empirical audit was conducted on Milestone 1 deliverables across all 18 locale and type definition files, `I18nContext.tsx`, `formatters.ts`, `StatusBadge.tsx`, and the E2E test harness.

### Key Observations:

1. **Dictionary Key Name Discrepancy in 5 of 8 Locales**:
   - In `frontend/src/i18n/types/modules.ts` (lines 515–520), the `details` interface mandates:
     ```ts
     wattsUnit: string;
     nominalPower: string;
     oemCoverage: string;
     rackUnitsLabel: string;
     outOfBand: string;
     ```
   - In `frontend/src/i18n/locales/en/modules.ts` (line 518), `vi/modules.ts` (line 518), and `es/modules.ts` (line 518):
     The key is correctly declared as `oemCoverage`.
   - **However**, in the following 5 locale files:
     - `frontend/src/i18n/locales/ja/modules.ts` (line 518): `oemCoverageDesc: 'OEMハードウェア保証範囲',`
     - `frontend/src/i18n/locales/zh-CN/modules.ts` (line 518): `oemCoverageDesc: 'OEM 硬件维保范围',`
     - `frontend/src/i18n/locales/zh-TW/modules.ts` (line 518): `oemCoverageDesc: 'OEM 硬體保固範圍',`
     - `frontend/src/i18n/locales/fr/modules.ts` (line 518): `oemCoverageDesc: 'Couverture matérielle constructeur OEM',`
     - `frontend/src/i18n/locales/de/modules.ts` (line 518): `oemCoverageDesc: 'OEM-Hardware-Garantieabdeckung',`
   - **Direct Impact**: In Japanese, Simplified Chinese, Traditional Chinese, French, and German, requesting `t('details.oemCoverage')` fails to find the locale key and falls back to the English string `"OEM hardware coverage"`.

2. **Handoff LOC Misreporting**:
   - `worker_m1/handoff.md` claims:
     - `frontend/src/i18n/types/modules.ts` is 288 LOC (Actual: **524 lines**)
     - `frontend/src/i18n/locales/*/modules.ts` are 290 LOC each (Actual: **526 lines each**)
   - While `tests/e2e/tier4-loc-audit.ts` explicitly exempts static dictionary files from the 300 LOC limit, the worker's report contains inaccurate line count claims.

3. **StatusBadge & Theme Variant Integration**:
   - `frontend/src/components/common/StatusBadge.tsx` (99 LOC) maps 27 lifecycle status values to translation keys and invokes `useI18n()`.
   - All 27 keys (`assets.inStock`, `inventory.optimalStock`, `procurement.inboundPo`, `audits.matched`, etc.) resolve properly across dictionaries.
   - Note on semantics: `approved` is mapped to `procurement.approveOrder` ("Approve Order" / "Phê duyệt đơn hàng" / "発注を承認" / "审批订单" / "Approuver la commande" / "Bestellung genehmigen" / "Aprobar Pedido"), which is an action phrase rather than a passive status label ("Approved").

4. **Multi-Strategy Key Resolution & Fallbacks**:
   - Direct lookup (`assets.title`), stripped prefix lookup (`modules.assets.title`, `core.common.save`), namespace inspection (`dict.core.*`, `dict.modules.*`), English fallback, and raw key fallback are properly supported in `I18nContext.tsx`.

5. **Parameter Interpolation & Edge Cases**:
   - Single and multiple numeric tokens (`{count}`, `{used}`, `{total}`) interpolate correctly.
   - String tokens (`{name}`, `{tag}`, `{code}`) interpolate correctly.
   - Missing tokens in parameters leave the template token intact (e.g. `{total}` is preserved when only `{used}` is provided).
   - Empty strings (`count: ''`) and numeric zeros (`count: 0`) are safely substituted without dropping adjacent text.
   - Special characters & XSS payloads in parameters are preserved verbatim without regex corruption.

6. **Date, Time, Currency, and Number Formatters**:
   - `formatDate` & `formatDateTime` handle valid Dates and ISO strings across all 8 locales via `Intl.DateTimeFormat`.
   - `formatCurrency` correctly maps default currencies (`USD`, `VND`, `JPY`, `CNY`, `TWD`, `EUR`) and applies 0 decimals for VND and JPY.
   - `formatNumber` uses locale grouping separators.
   - Null and undefined safety: `formatDate(null)`, `formatDate(undefined)`, `formatDate('invalid')`, `formatCurrency(null)`, `formatNumber(null)` all safely return `'-'`.

---

## 2. Logic Chain

1. **Empirical Defect Tracing**:
   - Inspection of `frontend/src/i18n/types/modules.ts` lines 515–520 confirmed `oemCoverage: string;` is the typed schema key for hardware coverage in the `details` namespace.
   - Inspection of `frontend/src/i18n/locales/{ja, zh-CN, zh-TW, fr, de}/modules.ts` revealed that line 518 in each of those 5 files used the key name `oemCoverageDesc` instead of `oemCoverage`.
   - Testing key lookup for `details.oemCoverage` in those 5 languages returned `null` at the locale level, causing the provider to trigger fallback strategy 4 (falling back to English `"OEM hardware coverage"`).
   - Therefore, dual-language parity for `details.oemCoverage` is broken in 5 of the 8 supported languages.

2. **Remediation Requirement**:
   - To achieve 100% dictionary key parity and avoid runtime English fallbacks, the key in lines 518 of `ja/modules.ts`, `zh-CN/modules.ts`, `zh-TW/modules.ts`, `fr/modules.ts`, and `de/modules.ts` must be renamed from `oemCoverageDesc:` to `oemCoverage:`.

---

## 3. Caveats

- Backend Go code was verified to be untouched.
- No Git tags were created.
- The defect is isolated to a key naming typo in 5 module locale files; the rest of the translation infrastructure and all other ~685 keys are robust and properly structured.

---

## 4. Conclusion

**Verdict: REQUEST_CHANGES**

Milestone 1 is nearly complete and architecturally sound, but requires surgical remediation for the key naming typo in 5 locale dictionaries.

### Required Action Items for Worker:
1. In `frontend/src/i18n/locales/ja/modules.ts` (line 518): change `oemCoverageDesc:` to `oemCoverage:`.
2. In `frontend/src/i18n/locales/zh-CN/modules.ts` (line 518): change `oemCoverageDesc:` to `oemCoverage:`.
3. In `frontend/src/i18n/locales/zh-TW/modules.ts` (line 518): change `oemCoverageDesc:` to `oemCoverage:`.
4. In `frontend/src/i18n/locales/fr/modules.ts` (line 518): change `oemCoverageDesc:` to `oemCoverage:`.
5. In `frontend/src/i18n/locales/de/modules.ts` (line 518): change `oemCoverageDesc:` to `oemCoverage:`.

---

## 5. Verification Method

To independently verify after remediation:
1. Inspect `details` object in `frontend/src/i18n/locales/{ja, zh-CN, zh-TW, fr, de}/modules.ts` and confirm the key is `oemCoverage`.
2. Verify that `resolveKey(dictionaries[lang], 'details.oemCoverage')` returns the localized string for all 8 languages (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`).
3. Run the 4-tier E2E test suite:
   ```powershell
   node tests/e2e/run.mjs
   ```
