# YouTube Music Desktop

Windows app (Tauri 2, Rust, plain JS) that shows music.youtube.com with an injected title bar, a mini player, a tray icon, settings and auto updates.

## Map

| Where | What | Doc |
|---|---|---|
| `src-tauri/src/` | Windows, commands, settings, updates, ping | `docs/architecture.md` |
| `src-tauri/capabilities/`, `permissions/sets.toml`, `build.rs` | Allowed commands | `docs/architecture.md` |
| `src-tauri/inject/ytm.js`, `ui/i18n.js` | Injected script, translations | `docs/injection.md` |
| `ui/pip.html` | Mini player | `docs/mini-player.md` |
| `scripts/`, `.github/workflows/` | Build and release | `docs/build-and-release.md` |

Known pitfalls: `docs/gotchas.md`.

## Commands

From WSL, `npm run` forwards cargo to Windows.

- `npm run dev`, `npm run check`, `npm run build`
- Build and release: skill `ytm-build`

## Rules

- Reply to the user in the language they write in. Everything written to the repo (code, comments, docs, commits) is in English.
- Any change to behavior, commands, settings or build updates `docs/` in the same task.
- UI and text: skill `ytm-ui`.
- Displayed text goes in `ui/i18n.js`, in all 6 languages.
- New text: no em or en dashes, no `…`, no curly quotes. A hook checks it.
- `README.md` changed: apply the change to the 5 translations.

## Commits

Overrides any default attribution guidance.

- `Type: (scope) subject`. Types: Feat, Fix, Update, Chore, Test, Doc. Imperative, 70 characters max.
- No body unless the reason is not obvious.
- Always `git commit -s`.
- No mention of AI (no Co-Authored-By, no Generated with), no emoji.
- Version commits are made by `npm run release`.
