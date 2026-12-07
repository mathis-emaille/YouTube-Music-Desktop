# Build and release

- Windows: Rust MSVC and `cargo install tauri-cli --version "^2"`.
- `npm run` goes through `scripts/tauri.mjs`, which runs cargo on Windows. No `npm install`.
- `Cargo.toml`, `Cargo.lock` and `target/` are at the root.

## Release

1. `npm run release -- x.y.z`: bumps the version, commits, tags and pushes.
2. CI runs on the tag and checks it matches the version.
3. Manual approval in the Actions tab (`release` environment, which holds the signing key).
4. CI publishes the installer and `latest.json`. Installs update themselves.
