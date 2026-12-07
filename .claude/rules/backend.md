---
paths:
  - "src-tauri/**"
---

# Rust backend

- New command: the function, `generate_handler!` in `lib.rs`, `build.rs`, and `allow-<name>` in `permissions/sets.toml`. Otherwise it is rejected silently.
- A command that creates a window is `async`.
- A command meant for one window checks `window.label()`.
- New setting: field and default in `Settings`, then the dialog in `ytm.js`.
- Every webview uses `BROWSER_ARGS`.
- After: `npm run check`, update `docs/architecture.md`.
