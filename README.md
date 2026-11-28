<p align="center">
  <img src="docs/assets/header.svg" alt="YouTube Music Desktop: native YouTube Music app for Windows with an always-on-top mini player" width="100%">
</p>

<h1 align="center">YouTube Music Desktop</h1>

<p align="center">
  <b>English</b> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.pt-BR.md">Português</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <b>A lightweight, native YouTube Music desktop app for Windows.</b><br>
  YouTube Music in its own window, with an always-on-top mini player (picture-in-picture),
  media keys, a system tray icon and automatic updates.<br>
  Built with Rust and Tauri: no Electron, a small installer and low memory use.
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest">Download</a> ·
  <a href="#features">Features</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#build-from-source">Build</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#support">Support</a>
</p>

<p align="center">
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest"><img src="https://img.shields.io/github/v/release/mathis-emaille/YouTube-Music-Desktop?label=release" alt="Latest release"></a>
  <a href="https://github.com/mathis-emaille/YouTube-Music-Desktop/releases"><img src="https://img.shields.io/github/downloads/mathis-emaille/YouTube-Music-Desktop/total" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6?logo=windows&logoColor=white" alt="Windows 10 and 11">
  <img src="https://img.shields.io/badge/built%20with-Tauri%202%20%2B%20Rust-24C8DB?logo=tauri&logoColor=white" alt="Built with Tauri 2 and Rust">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/mathis-emaille/YouTube-Music-Desktop" alt="License"></a>
  <a href="https://paypal.me/MathisEma"><img src="https://img.shields.io/badge/PayPal-Support%20the%20project-00457C?logo=paypal&logoColor=white" alt="Support on PayPal"></a>
</p>

---

## Features

- **Always-on-top mini player**: a floating, resizable picture-in-picture window. It adapts to any
  size: a full card with the cover, a compact bar, or just the progress bar and play controls.
- **Everything from the mini player**: home page with your mixes, queue, playlists, search, lyrics,
  like, radio, playback speed and a sleep timer, without opening the main window.
- **Native window**: custom title bar integrated with YouTube Music, slim scrollbars, remembered
  size and position.
- **Real Windows app**: shown as "YouTube Music" in the volume mixer, the media overlay, the taskbar
  and Alt+Tab. Media keys work.
- **System tray**: play, pause, next, previous and mini player from the tray icon. Option to keep
  the music playing when the window is closed.
- **Starts with Windows** (optional), directly in the background.
- **Automatic updates**: signed releases, installed in a few seconds.
- **Lightweight**: Tauri uses the WebView2 already installed with Windows, so the installer weighs
  about 2 MB.

## Screenshots

<p align="center">
  <img src="docs/assets/screens/en/main-window.webp" alt="YouTube Music Desktop main window with custom title bar" width="100%">
  <br><em>The main window: YouTube Music with a native title bar (settings, mini player, window controls).</em>
</p>

<p align="center">
  <img src="docs/assets/screens/en/mini-player.webp" alt="YouTube Music mini player as a large card, a compact player and a thin bar" width="100%">
  <br><em>The always-on-top mini player adapts to its size, from a large card to a thin bar.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/en/mini-player-panels.webp" alt="Mini player home page with mixes and lyrics panel" width="100%">
  <br><em>Home page and lyrics, right from the mini player.</em>
</p>

<p align="center">
  <img src="docs/assets/screens/en/settings.webp" alt="YouTube Music Desktop settings window" width="100%">
  <br><em>Settings: language, startup, tray, mini player, zoom and updates.</em>
</p>

<sub>Screenshots made with fictional titles, artists and covers. The app follows the language of your YouTube Music account.</sub>

## Installation

Download `YouTube Music_x.y.z_x64-setup.exe` from the
[latest release](https://github.com/mathis-emaille/YouTube-Music-Desktop/releases/latest) and run it.
No administrator rights needed. The app then updates itself.

Requirements: Windows 10 or 11 (WebView2, included in Windows 11 and installed automatically if
missing).

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Alt+P` | Open or close the mini player |
| `Ctrl+,` | Settings (main window) |
| `Space` | Play / pause |
| `←` `→` | Seek backward / forward (`Ctrl` for previous / next track) |
| `↑` `↓` | Volume |
| `L` · `M` · `S` · `R` | Like · mute · shuffle · repeat |
| `T` | Always on top |
| `H` · `Q` · `P` · `F` · `Y` | Home · queue · playlists · search · lyrics |

Shortcuts other than the first two work in the mini player.

## Build from source

```
src-tauri/   Rust app (Tauri 2): windows, tray, settings, updater
  inject/    Script injected into YouTube Music (title bar, player bridge, settings)
ui/          Mini player (HTML, CSS, JavaScript, no framework)
scripts/     Release script
```

Requirements (Windows): [Rust](https://rustup.rs) (MSVC toolchain) and the Tauri CLI
(`cargo install tauri-cli --version "^2"`).

```powershell
cd src-tauri
cargo tauri dev      # development
cargo tauri build    # NSIS installer in target/release/bundle/nsis
```

### Publishing a release

```powershell
pwsh scripts/release.ps1 4.0.1
```

The script bumps the version, commits, creates the `v4.0.1` tag and pushes. The GitHub workflow then
builds, signs and publishes the release with `latest.json` (used by the auto-updater), after manual
approval in the `release` environment. Required secrets in this environment:
`TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

## FAQ

### Is this an official YouTube Music app?

No. It is an independent open source project that displays the official YouTube Music website
(music.youtube.com) in a native window. It is not affiliated with Google or YouTube.

### Do I need a YouTube Music Premium subscription?

No. You sign in with your Google account as on the website. Premium features (no ads, background
play on mobile, downloads) depend on your own subscription.

### Is my data collected?

No. The app has no analytics or telemetry. Your session stays on your PC, in the WebView2 profile of
the app. The only network request of its own is the update check on GitHub.

### Why not just use the browser or the PWA?

The app adds what the website cannot do: an always-on-top mini player, a tray icon, startup with
Windows, and proper detection as "YouTube Music" by Windows.

### Does it work on macOS or Linux?

The code is cross-platform (Tauri), but only Windows is built and tested for now.

## Contributing

Issues and pull requests are welcome.

## Support

YouTube Music Desktop is free and open source. If you enjoy it, you can support its development on [PayPal](https://paypal.me/MathisEma). Thank you!

## License

Distributed under the [GNU GPL-3.0](LICENSE) license.

YouTube and YouTube Music are trademarks of Google LLC. This project is not affiliated with,
endorsed or sponsored by Google.
