# Pitfalls

| Problem | Fix |
|---|---|
| Command does nothing, no error | Check `build.rs`, `generate_handler!` and `sets.toml` |
| App freezes when opening a window | Make the command `async` |
| Mini player no longer opens | Same `BROWSER_ARGS` for every webview |
| Error with `innerHTML` | Build the DOM with `el(...)` |
| Playback pauses when hidden | `BROWSER_ARGS` flags against background throttling |
| CI rejects the tag | Use `npm run release` |
