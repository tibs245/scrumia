# scrumia-core

The kernel: describes a project's active composition, its configuration, and the shared
conventions every other module builds on. Fills no slot of its own — every other module
can build on it, none has to.

## What it answers

Which modules are plugged into this project, what each one owns, and what governs the
file you are about to touch — answered by reading `.scrumia/config.yaml` and the
marketplace's own manifests on demand, rather than by memorizing a table that goes stale.

## What it refuses

- No capability of its own. It describes the composition; it does not run a board, write
  a spec or hold a design system — those are the slots other modules fill.
- No hardcoded path into another module. A cross-module reference goes through a name
  published on `PATH` (`scrumia-board`, `scrumia-pick-model`) or through the extension
  protocol's own tables, never a relative path into a sibling plugin.
- No silent rewrite. `scrumia-init` reports drift on a re-run rather than overwriting what
  a project already decided.

## What it ships

| Skill | Role |
|---|---|
| `scrumia-init` | Installs or verifies a project's composition: `.scrumia/config.yaml`, the specs tree, and the composition table in `CLAUDE.md`. |
| `scrumia-compose` | Inspects, changes or diagnoses which module fills which slot. |
| `scrumia-extend` | The extension protocol itself — what a register is, what each data file a module may ship declares, the spec bricks it can bring included, and how a skill opens an extension point. |
| `scrumia` | Published on `PATH`. Runs the `scrumia` command, compiled and installed apart: `scrumia --help` lists what it does. It is looked for in `SCRUMIA_BIN`, then on `PATH`, then in Cargo's folder; when it is missing or too old, this says how to get it and downloads nothing. |
| `scrumia-extends` | Published on `PATH`. Prints, for one register, every directive the installed modules contribute — name, type, required or not, one line, the file to open. `--list` names every open register; `--modules` says where each declared module resolved from, of the three places one may live, its version and the later one its marketplace offers; `--check` reports a declared dependency nothing satisfies; `--claims` reconciles what `CLAUDE.md` says about the composition against what resolves for whoever runs it; `--unread` lists what a person has to read of a module from elsewhere, whose directives are withheld until then. |
| `scrumia-accept-module` | Published on `PATH`. Keeps the yes of the person who read such a module, in their words, in `.scrumia/read-modules.json`. |
| `scrumia-module` | Published on `PATH`. `scrumia-module check` says whether a module meets the anatomy a program can decide from its files. It runs `scrumia module check`, so it needs the `scrumia` command. |
| `scrumia-module-audit` | Audits one module against the anatomy rules a program cannot decide from its tree — one concern per file, an index that carries content, and the README's optional sections against what the module actually reads and needs. Reports in the same finding shape as `scrumia-module check --json`. |
| `scrumia-place` | Routes something learned during a run to exactly one destination — a module, this project, a feature, a ticket, the change itself, or agent memory — and bounds memory by the handover test. It names a destination; whatever owns it does the writing. |
| `/next` | Reads the composition and the tracker, and recommends the next workflow step. Recommends; launches nothing. |

It also installs one hook, `hooks/place-memory-write.sh`, on `PostToolUse` for `Write` and
`Edit`. A write under `.claude/agent-memory/` or under a `.claude/projects/<project>/memory/`
directory answers with a reminder to run `scrumia-place` on the entry — those two shapes
are its whole reach, and memory kept anywhere else is never asked about. An index file
(`MEMORY.md`) is navigation rather than an entry, and draws nothing; neither does any
other write. It runs after the write and refuses nothing — a project that does not install
this module simply never sees it, and `scrumia-place` stays reachable by hand. It is
silent outside a project holding `.scrumia/config.yaml`. Without the `scrumia` command it
asks nothing, and says why at each such write.

## Settings it reads

`.scrumia/config.yaml` itself — `project.name`, `project.repo`, `project.extra_paths`, `extends`, and each app's
`name`/`path`/`type`/`extends` — and `settings.marketplaces`, how far the project trusts each
marketplace: `trusted` (nothing to read) or `read` (a person reads at each update). The schema is `scrumia-init`'s.

## What it expects to find

A git repository, and the `scrumia` command: its published names run it, and say how to install it
when it is missing. Outside a session, or when a declared module is not installed, `claude` on `PATH`, which says
which modules are installed. A `gh`-authenticated remote if the tracker slot is filled by a GitHub-based module —
degrades to "no issues, no board" rather than failing if it isn't.
