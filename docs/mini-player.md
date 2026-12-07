# Mini player

`ui/pip.html`: CSS, HTML and JS in one file, no build.

- Gets state through `cmUpdate`, sends commands with `send`.
- `pip_ready` on load asks for the full state.
- `layout()` picks the layout from the window size: `l-*` and `show-*` classes on `body`.
- `pip_set_size` keeps the window on screen. `pip_snap` moves it to a corner.

Shortcuts: Space, Ctrl+arrows, S, R, L, T, double Esc.
