# Clear Music

A lightweight, native YouTube Music desktop client built with Rust and Tauri v2.

Clear Music wraps the YouTube Music web interface in a native webview to deliver a smaller, more efficient desktop experience without Electron.

## Highlights

- Native webview wrapper for https://music.youtube.com
- Lower memory and CPU usage compared to Electron-based clients (from **300-500MB+** down to **~3MB** 🔥)
- Minimal attack surface - no Tauri JavaScript APIs exposed to the remote page
- This new version focuses only on YouTube Music (no more Spotify / Deezer integration)

## How to install

Pre-built Windows installers are available on the latest release page.

Just download and run the installer for your platform, and it will set up Clear Music on your system like any other app!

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