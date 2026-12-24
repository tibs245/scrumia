# The specs engine and the studio

Experimental. Reads the specs written as composed bricks in `specs/`, and, in a project that still has some, the features in `features/`.

| Directory | What it is |
|---|---|
| `engine/` | The `scrumia-spec` library and command line. No system dependency. |
| `ui/` | The interface: one HTML file, one style sheet, one script, no build step. |
| `app/` | The window (Tauri 2) on that interface. |
| `tests/` | What drives the exported page and the real window. |

## Command line

```bash
cargo build --manifest-path studio/Cargo.toml
```

```bash
studio/target/debug/scrumia-spec help
```

## Window

Linux needs `libwebkit2gtk-4.1-dev`; macOS and Windows need nothing more than Rust and [Tauri's prerequisites](https://v2.tauri.app/start/prerequisites/). Only Linux has been tried.

```bash
cargo run --manifest-path studio/Cargo.toml -p scrumia-studio
```

It opens the project it is started in, or the folder given as its argument.

## Tests

```bash
cargo test --manifest-path studio/Cargo.toml
```

`tests/page.js` needs Playwright. `tests/window.js` needs `tauri-driver` 2.0.4, `WebKitWebDriver` and a display. Both say how to call them on their first lines, and CI runs all three.
