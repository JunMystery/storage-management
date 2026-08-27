# Orchestration Plan — i18n Localization Audit & Migration

## Overview
Comprehensive audit and migration of hardcoded English strings in `frontend/src/` (~51 components) to use `useI18n()` and `t()`, with full TypeScript typing in `frontend/src/i18n/types/` and complete translations across all 8 supported languages (`en`, `vi`, `ja`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`).

## Plan Structure
1. **Step 0: Comprehensive Survey**
   - Dispatch 3 parallel Explorers:
     - Explorer 1: Views & Routes (`frontend/src/views/`, `App.tsx`, etc.)
     - Explorer 2: Modals, Drawers & Forms (`frontend/src/components/modals/`, `drawers/`, etc.)
     - Explorer 3: Tables, Grids, Navigation, Layout, Chips & Types/Locales architecture
2. **Step 1: Synthesis & PROJECT.md Architecture**
   - Synthesize survey findings into Feature Inventory and Milestones.
   - Establish module boundaries and interface contracts.
3. **Step 2: Dual Track Execution**
   - Track A: E2E Testing Track Orchestrator (Requirement-driven test runner & test cases Tiers 1-4).
   - Track B: Implementation Milestones delegated to Sub-orchestrators:
     - M1: i18n Foundation & Types/Locales dictionary expansion (all 8 languages).
     - M2: Navigation, Layout, Common & Shared components migration.
     - M3: Views migration.
     - M4: Modals, Drawers & Forms migration.
     - M5: Tables, Grids & Chips migration.
4. **Step 3: Final Integration & Hardening**
   - Phase 1: 100% E2E test verification.
   - Phase 2: Adversarial Coverage Hardening (Tier 5).
5. **Step 4: Final Verification & Reporting**
   - Automated TypeScript build (`npm run build`).
   - Go test suite (`go test -v ./...`).
   - Grep verification for unmigrated UI strings.
   - File length verification (< 300 LOC cap).
   - Final victory report.
