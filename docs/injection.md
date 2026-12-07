# Injected script

`src-tauri/inject/ytm.js` runs in music.youtube.com, after `ui/i18n.js`.

## Role

- Title bar merged into the YouTube Music top bar.
- Sends player state to the mini player (`player_state`).
- Runs its commands (`exec`).
- Settings dialog and update banner.

## Mini player bridge

- Mini player to page: `send(cmd, arg)`, handled by `exec`.
- Page to mini player: full state, or `reply(type, data)` for `queue`, `lyrics`, `search`, `home`, `toast`.
- `refPlay*` commands play an item from a list already sent, by index.

## Constraints

- Trusted Types: no `innerHTML`.
- Actions click the YouTube Music button first, with the player API as fallback.

## Translations

`ui/i18n.js`: `[key, en, fr, es, de, pt-BR, zh-CN]`. Tray labels are in `tray_labels` (`settings.rs`).
