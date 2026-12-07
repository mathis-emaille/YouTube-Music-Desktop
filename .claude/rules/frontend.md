---
paths:
  - "src-tauri/inject/**"
  - "ui/**"
---

# Injected page and mini player

- Load the `ytm-ui` skill.
- `ytm.js`: no `innerHTML` or `eval` (Trusted Types). Build the DOM with `el(...)`.
- YouTube Music selectors change: always have a fallback, never throw.
- New bridge command or reply: add it to `ytm.js`, `pip.html` and `docs/injection.md`.
- No JS dependency or build step.
- After: test with `npm run dev`, update the docs.
