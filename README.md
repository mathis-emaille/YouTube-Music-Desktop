# YouTube Music Desktop

A lightweight, native YouTube Music desktop client built with Rust and Tauri v2.

YouTube Music Desktop wraps the YouTube Music web interface in a native webview to deliver a smaller, more efficient desktop experience without Electron.

## Highlights

- Native webview wrapper for https://music.youtube.com
- Lower memory and CPU usage compared to Electron-based clients (from **300-500MB+** down to **~3MB** 🔥)
- Minimal attack surface - no Tauri JavaScript APIs exposed to the remote page
- This new version focuses only on YouTube Music (no more Spotify / Deezer integration)
- Custom title bar merged into YouTube Music's top bar (drag, double-click to maximize)
- Always-on-top **mini player** (button in the title bar or `Ctrl+Alt+P`): resizable and responsive, from a full cover view with playlists, volume, like, shuffle and repeat down to a thin strip with only the progress bar and play controls
- Only the few app commands needed for these features are exposed to the page (`src-tauri/capabilities`), no Tauri core APIs

## How to install

Pre-built Windows installers are available on the latest release page.

Just download and run the installer for your platform, and it will set up YouTube Music Desktop on your system like any other app!

## Tech Stack

- Rust for the application runtime
- Tauri v2 for the desktop shell and bundling
- OS-provided webview (WebView2 on Windows)

## Quick Start (Development)

Prerequisites: Rust toolchain and `cargo`, plus the Tauri CLI.

Install the Tauri CLI:

```powershell
cargo install tauri-cli --version 2.10.1
```

Validate the project:

```powershell
cargo check
```

Run the app in development mode:

```powershell
cargo tauri dev
```

Build distributable desktop bundles:

```powershell
cargo tauri build
```

## Notes & Platform Details

- The app loads `https://music.youtube.com` directly in the main native webview.
- Windows builds use the WebView2 bootstrapper download flow to keep installer size small.

## License

See the repository `LICENSE` file for license details.

Made with ❤️ by Mathis. Contributions welcome!
## Releases & mises à jour automatiques

L'app vérifie au démarrage (puis toutes les 6 h) `latest.json` de la dernière release GitHub et propose l'installation ; les paquets sont signés (minisign), la clé publique est dans `src-tauri/tauri.conf.json`.

Publier une version : `pwsh scripts/release.ps1 3.1.1` (met la version à jour, commite, crée le tag et pousse). La CI construit, signe et publie la release après approbation dans l'environment `release`.

Secrets de l'environment `release` : `TAURI_SIGNING_PRIVATE_KEY` (contenu de la clé privée) et `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
