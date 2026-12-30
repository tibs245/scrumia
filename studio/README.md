# The specs engine and the studio

Experimental. Reads the specs written as composed bricks in `specs/`, and, in a project that still has some, the features in `features/`.

| Directory | What it is |
|---|---|
| `cli/` | The `scrumia` command: it reads the words and prints. One file for each command, in `src/commands/`. |
| `composition/`, `module-check/`, `tracker/`, `model-choice/`, `code/`, `hooks/`, `checkup/` | A library for each domain, with what its commands know. |
| `engine/` | The library of the specs, and `scrumia-spec`, the second name of `scrumia spec`. No system dependency. |
| `ui/` | The interface, in React: [Panda CSS](https://panda-css.com) for its styles, on the values of `design/tokens.css`; [Ark UI](https://ark-ui.com) for what needs a keyboard and a focus; [TanStack](https://tanstack.com) Query, Form and Charts; [Motion](https://motion.dev). Its words in French are in `src/lib/`, its icons come from [Lucide](https://lucide.dev) ([ISC licence](ui/icons-LICENSE.txt)). |
| `app/` | The window (Tauri 2) on that interface. |
| `tests/` | What drives the exported page and the real window. |

## Command line

Needs Rust, and Node 22 or newer with npm: Cargo builds the interface first, and fetches what it needs when that changed.

```bash
cargo build --manifest-path studio/Cargo.toml
```

```bash
studio/target/debug/scrumia --help
```

A module publishes a name that starts this command, such as [`bin/scrumia`](../plugins/scrumia-core/bin/scrumia): `needs` is the oldest version it accepts, `words` the command it stands for. The command is told that name: a former one, such as `scrumia-module`, keeps its own help and refusals. A hook is started the same way, but lets the write through without the binary, and says why: `tools/test_scrumia_command.py` lists them. A `run` set on a command that has others under it, such as `module`, also gets what names none of them, no word included: it answers for both names. `SCRUMIA_BIN` makes it run your build.

To port a tool, write its logic in the library of its domain, which gives the text to print, JSON included, and its `run` in its file of `cli/src/commands/`, then run its tests against the binary before its script is replaced:

```bash
SCRUMIA_AS_BINARY=scrumia-extends python3 tools/test_scrumia_extends.py
```

## Window

Linux needs `libwebkit2gtk-4.1-dev`; macOS and Windows need nothing more than Rust and [Tauri's prerequisites](https://v2.tauri.app/start/prerequisites/).

```bash
cargo run --manifest-path studio/Cargo.toml -p scrumia-studio
```

It opens the project it is started in, or the folder given as its argument.

It remembers the projects it opened, so one window serves them all, and it starts, records, sends, receives and proposes branches with the `git` of the machine (2.38 or newer), and a key for GitHub for proposals ([which one](../docs/studio.md#the-key-for-github)). **Share** gives a link to the page on screen, which a colleague pastes in the search of their own studio.

Its interface is compiled in: `cargo run` builds it again when one of its files changed.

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

The library `composition/` finds them, as it does for the `scrumia` command: neither the engine nor the window runs a script of a module. Outside a session, it asks Claude Code which are installed. `SCRUMIA_MODULE_DIR` names a folder of checkouts to read instead, `plugins/` here. The tickets also need `scrumia-github-project`, declared by the project, and a key for GitHub that may read projects.

## Tests

```bash
cargo test --manifest-path studio/Cargo.toml
```

```bash
python3 tools/test_scrumia_command.py
```

```bash
npm test --prefix studio/ui
```

`studio/ui/tests` holds the tests of the interface's own reasoning, with Vitest. `tests/words.js` checks that every sentence of the interface has its French, and needs Node alone. `tests/page.js` and `tests/shop.js` need Playwright; the second reads the small shop of `tests/shop/`, a project with contracts and data. `tests/window.js` needs `tauri-driver` 2.0.4, `WebKitWebDriver` and a display. Each says how to call it on its first lines, and CI runs them all.

## How the code is written

Two tools lay it out and look for mistakes; CI refuses what they refuse. The interface has Biome:

```bash
npm run --prefix studio/ui format
```

```bash
npm run --prefix studio/ui check
```

The engine and the window have rustfmt and Clippy:

```bash
cargo fmt --manifest-path studio/Cargo.toml --all
```

```bash
cargo clippy --manifest-path studio/Cargo.toml --workspace --all-targets -- -D warnings
```

A rule set aside is set aside where it is written, with its reason: `studio/ui/biome.jsonc`, `studio/Cargo.toml`, or a comment on the line.
