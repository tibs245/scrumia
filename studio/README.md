# The specs engine and the studio

Experimental. Reads the specs written as composed bricks in `specs/`, and, in a project that still has some, the features in `features/`.

| Directory | What it is |
|---|---|
| `engine/` | The `scrumia-spec` library and command line. No system dependency. |
| `ui/` | The interface: one HTML file, one style sheet, one script, its words in French, and a family of icons ([Lucide](https://lucide.dev), [ISC licence](ui/icons-LICENSE.txt)). No build step. |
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

Translating a decision on request uses the `claude` command of the machine, signed in to your own account.

## What modules add

An installed module may bring bricks and configure a part of the studio, as data: `bricks/` and `studio.json` at its root ([how](../plugins/scrumia-core/skills/scrumia-extend/SKILL.md)). The project asks for the same parts under `settings.studio` in `.scrumia/config.yaml`:

```yaml
settings:
  studio:
    links:
      Staging: https://staging.example.org
    tickets:
      shown: sprints
    documentation:
      How we work: docs/guides
```

`documentation` takes a folder of Markdown files, or one, inside the project.

They are found with `scrumia-extends`, which needs `scrumia-core` installed for the project, `jq`, and `yq` or Python with PyYAML. The tickets also need `scrumia-github-project`, and `gh` signed in with the right to read projects.

## Tests

```bash
cargo test --manifest-path studio/Cargo.toml
```

`tests/words.js` checks that every sentence of the interface has its French, and needs Node alone. `tests/page.js` needs Playwright. `tests/window.js` needs `tauri-driver` 2.0.4, `WebKitWebDriver` and a display. Each says how to call it on its first lines, and CI runs them all.
