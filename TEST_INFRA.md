# 🧪 Test Infrastructure & 4-Tier E2E Coverage Matrix

## 1. Overview & Architecture

The Storage Management E2E Test Suite (`tests/e2e/`) provides systematic, automated end-to-end verification of internationalization (i18n), localization dictionary integrity, React context reactivity, formatters, and architectural compliance across all 8 supported languages:
`['en', 'vi', 'ja', 'zh-CN', 'zh-TW', 'fr', 'de', 'es']`.

### Architectural Layout
```
tests/e2e/
├── types.ts                     # Test runner types, assertion definitions & context contracts
├── assert.ts                    # Lightweight assertion engine (expect, toBe, toEqual, toContain)
├── i18n-harness.ts              # Isolated i18n context harness mimicking I18nContext runtime
├── tier1-locales-core.ts        # Tier 1.1 - 1.3: Locales & Core/Module Namespace resolutions
├── tier1-params-formatting.ts   # Tier 1.4 - 1.6: Token interpolation, English fallback, formatters
├── tier1-feature-coverage.ts    # Tier 1 aggregator
├── tier2-edge-cases.ts          # Tier 2.1 - 2.3: Missing keys, boundary params, Unicode/CJK/diacritics
├── tier2-stress-safety.ts       # Tier 2.4 - 2.5: High-frequency switching & overflow/ratio safety
├── tier2-boundary-corner.ts     # Tier 2 aggregator
├── tier3-cross-feature.ts       # Tier 3.1 - 3.3: StatusBadge theming, nested prefixing, composite pipeline
├── tier4-key-parity.ts          # Tier 4.1: 100% Recursive dictionary key parity vs English baseline
├── tier4-static-audit.ts        # Tier 4.2: TSX static scanner for unmigrated hardcoded UI strings
├── tier4-loc-audit.ts           # Tier 4.3: Strict 300 LOC limit and component cohesion auditor
├── tier4-acceptance.ts          # Tier 4 aggregator
├── runner.ts                    # Orchestrator with ANSI reporting, timings, and tier summary
└── run.mjs                      # CLI execution script powered by in-memory esbuild bundling
```

---

## 2. Systematic 4-Tier Coverage Matrix

| Tier | Category | Target Scope | Test Count | Status |
| :--- | :--- | :--- | :---: | :---: |
| **Tier 1** | **Feature Coverage** | **Primary Functional Behavior** | **37 Tests** | ✅ PASSED |
| 1.1 | Locale Loading | Verify all 8 locales (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`) load without error | 8 tests | ✅ PASSED |
| 1.2 | Core Namespaces | Key resolution for `common`, `auth`, `nav`, `dashboard`, `locations` | 5 tests | ✅ PASSED |
| 1.3 | Module Namespaces | Key resolution for `assets`, `inventory`, `procurement`, `audits`, `scanner`, `users`, `transactions`, `details`, `logistics` | 9 tests | ✅ PASSED |
| 1.4 | Parameter Interpolation | Single token, multiple tokens, custom named tokens, repeated tokens | 5 tests | ✅ PASSED |
| 1.5 | Fallback to English | Non-English missing keys, nested missing keys, fallback with interpolation | 5 tests | ✅ PASSED |
| 1.6 | Formatters | Date, DateTime, Currency (USD, VND, JPY, EUR), Number grouping, Null safety | 5 tests | ✅ PASSED |
| **Tier 2** | **Boundary & Corner Cases** | **Robustness & Edge Scenarios** | **26 Tests** | ✅ PASSED |
| 2.1 | Non-Existent Keys | Simple missing keys, deep missing paths, empty keys, intermediate nodes | 5 tests | ✅ PASSED |
| 2.2 | Parameter Boundaries | Empty string values, zero values (`0`), missing tokens, extra unused tokens | 5 tests | ✅ PASSED |
| 2.3 | Unicode & Special Chars | Japanese CJK, Vietnamese diacritics, French/Spanish accents, German umlauts, XSS/escaping | 6 tests | ✅ PASSED |
| 2.4 | Language Switching | Sequential cycling (8 locales), high-frequency switching (100x), reactivity, state isolation | 5 tests | ✅ PASSED |
| 2.5 | Overflow & Safety | Non-empty check, length expansion ratios (<4.5x), brace balance, token name parity | 5 tests | ✅ PASSED |
| **Tier 3** | **Cross-Feature Combinations** | **Multi-System Interoperability** | **15 Tests** | ✅ PASSED |
| 3.1 | StatusBadge Resolution | Emerald, Amber, Sky, Indigo, Slate variants; logistics movements; case insensitivity | 5 tests | ✅ PASSED |
| 3.2 | Nested Prefix Resolution | `t('assets.title')` vs `t('modules.assets.title')`, `core.` prefix stripping, sub-objects | 5 tests | ✅ PASSED |
| 3.3 | Composite Formatting | Date + Currency + Number formatting chained into interpolated translation templates | 5 tests | ✅ PASSED |
| **Tier 4** | **Real-World Acceptance** | **Full System Audit & Parity** | **12 Tests** | ✅ PASSED |
| 4.1 | Dictionary Key Parity | 100% parity check verifying every key in `types/core.ts` & `types/modules.ts` in all 8 locales | 8 tests | ✅ PASSED |
| 4.2 | Static TSX i18n Audit | AST/regex scanner across all frontend `.tsx` files verifying `useI18n` adoption | 2 tests | ✅ PASSED |
| 4.3 | LOC Compliance Audit | Verifies no `.tsx`/`.ts` file in `frontend/src/` or `tests/e2e/` exceeds the 300 LOC hard cap | 2 tests | ✅ PASSED |

**Total Automated Tests**: **90 Tests** across 4 Systematic Tiers.

---

## 3. How to Run the Tests

```bash
# Execute the complete automated E2E test suite:
node tests/e2e/run.mjs
```
