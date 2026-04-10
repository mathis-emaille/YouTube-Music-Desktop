# Clear Music

YT Clear Music is now a Rust desktop app built with Tauri v2. It provides a clean, native YouTube Music experience without the bloat of Electron. The app loads the YouTube Music web interface directly in a native webview, giving you access to all your music with much lower resource usage.

## Stack

- Rust for the application runtime.
- Tauri v2 for the desktop shell and packaging workflow.
- The operating system webview for rendering YouTube Music with much lower overhead than Electron.

## Product Scope

- YouTube Music only.
- Spotify removed.
- Deezer removed.
- No embedded multi-tab music browser.
- No Tauri JavaScript API exposed to the remote page.

## Development

Install the Tauri CLI:

```powershell
cargo install tauri-cli --version 2.10.1
```

Validate the project:

```powershell
cargo check
```

Run the desktop app:

```powershell
cargo tauri dev
```

Build desktop bundles:

```powershell
cargo tauri build
```

## Project Layout

- `Cargo.toml` contains the Rust workspace and release optimization settings.
- `src-tauri/Cargo.toml` defines the Tauri application crate.
- `src-tauri/src/` contains the Rust entry points.
- `src-tauri/tauri.conf.json` configures the YouTube Music window and bundling behavior.
- `src-tauri/capabilities/default.json` keeps capabilities local-only.

## Notes

- The app loads `https://music.youtube.com` directly in the main native webview.
- Windows bundling is configured to use the WebView2 bootstrapper download flow to keep installer size down.
