# Architecture

## Windows

| Label | Content |
|---|---|
| `main` | music.youtube.com, with `ui/i18n.js` and `inject/ytm.js` injected |
| `pip` | `ui/pip.html`, always on top |

- Playback always runs in `main`. The mini player is only a remote.
- Closing `pip` brings `main` back. Closing `main` quits, unless `close_to_tray`.
- Size and position are saved in `window-state.json` and `window-state-pip.json`.

## Commands

| Set (`permissions/sets.toml`) | Window | Use |
|---|---|---|
| `window-controls` | both | title bar |
| `ytm-bridge` | `main` | player state, settings, updates |
| `pip-bridge` | `pip` | player commands, size, position |

## Rust to JS

No Tauri events: Rust calls the JS with `eval_in`.

- `main`: `window.__ytMusic` (`exec`, `setPip`, `setMaximized`, `onSettings`, `onUpdate`, `onUpdateProgress`, `openSettings`).
- `pip`: `cmUpdate` (state), `cmSettings` (settings).

## Settings

`Settings` in `settings.rs`, saved to `settings.json`. A missing field gets its default.
Language `auto` follows the YouTube Music page language.

## Background tasks

- `updater.rs`: checks for updates after 8 s, then every 6 h.
- `telemetry.rs`: ping (version, language, random id) after 20 s, then every 12 h. Can be turned off.
