---
name: ytm-build
description: Build, run, check or release YouTube Music Desktop (also from WSL). Load before any build, test or release command, or for a compile error.
---

# Build and release

| Goal | Command |
|---|---|
| Check | `npm run check` |
| Run | `npm run dev` (in the background) |
| Installer | `npm run build`, output in `target/release/bundle/nsis/` |
| Release | `npm run release -- x.y.z` |
| Update a crate | `cargo update -p <crate> --precise <version>` |

- No automated tests: check by hand in the app.
- Restart the app after changing `ui/` or `inject/`.
- If the app is already open, do not start it again: ask for feedback.
- Release: from `main`, clean tree. Ask for confirmation first. Details in `docs/build-and-release.md`.
- On failure: `docs/gotchas.md`.
