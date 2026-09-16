# 🤖 AGENTS.md — Storage Management Development Guidelines & Rules

All AI coding assistants and autonomous agents working in this repository MUST strictly follow these rules without exception.

---

## 1. 🌐 Mandatory i18n Localization Rule
- **Dual-Language Parity**: All frontend UI text, labels, messages, notifications, status badges, buttons, and placeholders MUST be defined in `frontend/src/i18n/`.
- **Supported Languages**: Every new string must have entries in all supported languages.
- **Type Safety**: Update interface definitions in `frontend/src/i18n/types/` whenever adding or modifying translation keys.
- **No Hardcoded UI Strings**: Do NOT hardcode raw strings directly into UI components when a translation key is applicable. Use `useI18n()` hook.

---

## 2. 🏷️ Git Tags Rule
- **Never create or use Git tags** (`git tag ...`) unless explicitly requested by the human user.
- Normal version bumps and release commits should update `package.json` and `/docs/changelogs/` without creating Git tags unless instructed.

---

## 3. 🗄️ Dev Environment Database Re-deployment Rule
- **Free to Re-deploy Database**: We are operating in a development environment (`dev env`).
- Autonomous agents and AI assistants are free to recreate, wipe, re-seed, or re-deploy the database (`storage.db`, migrations, schema definitions, seed SQL) whenever schema adjustments or optimal SQL structure changes are needed.

---

## 4. 🛑 Strict Git Execution Prohibition Rule
- **Never run ANY Git commands** (`git ...`, including but not limited to `git commit`, `git add`, `git push`, `git status`, `git diff`, `git checkout`, `git branch`, `git stash`, `git log`, `git grep`, `git tag`) unless explicitly requested by the human user.
- Autonomous agents must strictly refrain from executing any git command proactively.

---

## 5. 🔲 Mandatory ComboBox UI Component Rule
- **Always use `ComboBox` instead of native `<select>` dropdowns**: All selection menus, location pickers, category/item selectors, status dropdowns, and entity choosers MUST use the custom `ComboBox` component (`@/components/common/ComboBox`).
- **Prohibition on Native `<select>`**: NEVER use raw HTML `<select>` elements in any view or component. Native browser popups break dark theme contrast, trigger inconsistent OS styling, and lack search capabilities.
- **Strict Exception Cases Only**: Native `<select>` is only permitted for trivial numeric page size toggles (e.g., 10, 20, 50 rows per page) where search is explicitly undesirable and dark theme styling is completely overridden.
