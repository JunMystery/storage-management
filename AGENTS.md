# 🤖 AGENTS.md — Storage Management Development Guidelines & Rules

All AI coding assistants and autonomous agents working in this repository MUST strictly follow these rules without exception.

---

## 1. 🌐 Mandatory i18n Localization Rule
- **Dual-Language Parity**: All frontend UI text, labels, messages, notifications, status badges, buttons, and placeholders MUST be defined in `frontend/src/i18n/`.
- **Supported Languages**: Every new string must have entries in all supported languages.
- **Type Safety**: Update interface definitions in `frontend/src/i18n/types/` whenever adding or modifying translation keys.
- **No Hardcoded UI Strings**: Do NOT hardcode raw strings directly into UI components when a translation key is applicable. Use `useI18n()` hook.

---

## 2. Follow the Global AGENTS.md
- All rules in `AGENTS.md` should be followed.

---

## 3. 🏷️ Git Tags Rule
- **Never create or use Git tags** (`git tag ...`) unless explicitly requested by the human user.
- Normal version bumps and release commits should update `package.json` and `/docs/changelogs/` without creating Git tags unless instructed.

---

## 4. 🧪 Empirical Verification
- Always execute TypeScript build (`npm run build` in `frontend/`) and Go test suite (`go test -v ./...` in `backend/`) before declaring work complete.
- Verify container health endpoint: `curl.exe -s http://localhost:11259/health` -> `{"status":"ok"}`.
