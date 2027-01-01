<h1 align="center">
  <img src="site/assets/mark.svg" width="72" height="72" alt=""><br>
  ScrumIA
</h1>

<p align="center">
  <strong>Write specs in ScrumIA Studio. Build from the same files with Claude Code.</strong><br>
  Choose the modules your team needs, from shaping an idea to reviewing a pull request.
</p>

<p align="center">
  <a href="https://github.com/tibs245/scrumia/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/tibs245/scrumia?color=3B7CAD"></a>
  <a href="https://github.com/tibs245/scrumia/actions/workflows/validate.yml"><img alt="Quality checks on main" src="https://github.com/tibs245/scrumia/actions/workflows/validate.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0D766E"></a>
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> ·
  <a href="https://github.com/tibs245/scrumia/releases/latest"><strong>Download Studio</strong></a> ·
  <a href="https://tibs245.github.io/scrumia/">Documentation</a> ·
  <a href="https://tibs245.github.io/scrumia/fr/">Français</a>
</p>

<a href="docs/studio.md">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site/assets/studio/edit-en-dark.webp">
    <img src="site/assets/studio/edit-en-light.webp" width="100%" alt="Editing the Questions inbox feature in ScrumIA Studio, with its purpose, product area and screen rules visible.">
  </picture>
</a>

Change a rule once and see which features depend on it. Studio saves your edits in the repository, so your team can review the spec alongside the code in the same pull request.

## Quick start

### Guided setup

Open Claude Code in a new or existing Git repository and paste this prompt.

```text
Read all of https://tibs245.github.io/scrumia/llms.txt (with curl, not a summary) and follow it to add ScrumIA to this project. Ask me before you install or write anything, one question at a time.
```

If Claude Code asks you to restart after installing plugins, reopen it in the same folder and paste the prompt again.

### Manual setup

[Install the `scrumia` CLI](docs/studio.md#the-command) and check that `scrumia --version` works. To start with specs, run these commands from the repository root in your terminal.

```bash
claude plugin marketplace add tibs245/scrumia --scope project
claude plugin install scrumia-core@scrumia --scope project
claude plugin install scrumia-specs@scrumia --scope project
```

Open or restart Claude Code in that folder, then run

```
/scrumia-core:scrumia-init
```

Review the proposed apps and modules. If you install more plugins, restart Claude Code after setup. Try describing your first feature.

```
/scrumia-specs:feature sign in with a link
```

Open the same folder in [ScrumIA Studio](docs/studio.md) to review the feature and edit its rules.

Already on ScrumIA? [How to update, or stay on 0.6](docs/migrating-to-1.0.md#updating).

Lost? `/scrumia-core:next` reads where the project stands and names one step.

## Where it comes from

After six months of building with Claude Code and BMAD, I wanted to keep the parts of my workflow that worked and change the others independently. With ScrumIA, for example, you can adopt the specs format while keeping your existing tracker and coding conventions.

## The slots

A slot is a question. A module is one answer.

| Slot | The question | My module |
|---|---|---|
| `specs` | Where do specs live, in what shape? | `scrumia-specs` |
| `tracker` | Where does state live: tickets, columns, PRs? | `scrumia-github-project` |
| `team` | Which standing roles, with what scope? | `scrumia-teams` |
| `discovery` | How does an idea become framed work? | `scrumia-discovery` |
| `implementation` | How we code — **per app** | `scrumia-impl-rust`, `scrumia-impl-reactjs`, `scrumia-impl-solidjs`, `scrumia-kotlin`, `scrumia-kotlin-multiplatform-mobile` |
| `design` | Where does the design system live? | `scrumia-design` |

An empty slot is not a failure: it is a capability the project doesn't have, and agents adapt what they propose.

`implementation` is the one slot that takes several modules, mapped app by app — and an app lists more than its stack. `scrumia-tdd`, `scrumia-solid-principles` and `scrumia-tanstack-query` fill no slot at all: each sharpens one named point of what the implementation module says, and the implementation module situates it for its stack. Where they disagree, specific beats generic — see [ADR-0019](docs/adr/0019-extends-replaces-composition-and-practices.md).

Sitting beside `scrumia-core`, `scrumia-rules` fills no slot either: it is the rules-hierarchy format — index, guides, decisions — that lets a module's knowledge skill, or a project's own conventions, load only the guide a task routes to instead of one growing file. See [ADR-0011](docs/adr/0011-rules-hierarchy.md).

## Working with specs

Each feature can refer to smaller files called **bricks**. For example, sign-in and password reset can share one rule about when a link expires. Claude Code reads the relevant bricks with `scrumia spec`.

In [ScrumIA Studio](docs/studio.md), open **Features** to edit the rule, **Relations** to trace dependencies and **To do** to answer questions from agents. Studio works locally on your Git checkout.

## How modules connect

Through generated documentation, not through resolution. `scrumia-init` reads `.scrumia/config.yaml` and writes into `CLAUDE.md` a table saying which module fills which slot. Agents read it like any project context.

A design based on declared verbs and dynamic resolution was rejected: the agent would have carried that indirection on every call, while a slot changes twice in a project's life. See [ADR-0009](docs/adr/0009-documented-composition.md).

## Prerequisites

- **Git** and a project repository for the specs.
- **Claude Code** and the [`scrumia` CLI](docs/studio.md#the-command) for the plugin workflow.
- **GitHub CLI** (`gh auth status` to check your sign-in) for the GitHub tracker, board and pull requests.

## What the installation writes

`scrumia-init` maps your apps, proposes a composition, offers the install command for each module the composition needs, lets each module install what it requires, and writes the composition into `CLAUDE.md`. Newly enabled plugins load at the next session — finish the init, then restart. Re-run, it verifies instead of overwriting.

The module selection lives in `.scrumia/config.yaml`. Commit the project plugin settings in `.claude/settings.json` too, so teammates can install the same plugins. Here is a minimal example.

```json
{
  "extraKnownMarketplaces": {
    "scrumia": { "source": { "source": "github", "repo": "tibs245/scrumia" } }
  },
  "enabledPlugins": {
    "scrumia-core@scrumia": true,
    "scrumia-specs@scrumia": true
  }
}
```

## Usage

Each step of the workflow has a command, carried by the module that owns that step:

```
/scrumia-core:next                  # where the project stands, and the step it calls for
/scrumia-teams:standup              # convene the roles
/scrumia-github-project:status      # state of the board
/scrumia-specs:feature <name>       # specify a feature
/scrumia-github-project:refine 42   # take a ticket to Ready for dev
/scrumia-github-project:ticket 42   # execute it end to end, up to the PR
/scrumia-teams:sprint               # run a batch, one isolated worktree per ticket
/scrumia-github-project:review 49   # review an open PR
```

Start with `next` when you don't know which applies: it reads the composition and the board, then names one step instead of listing them all. For a single ticket, `/scrumia-github-project:ticket` stops at the pull request.

You can also call individual skills directly.

```
/scrumia-discovery:scrumia-brainstorm   # frame an idea until it can be split
/scrumia-core:scrumia-compose           # what the composition is
/scrumia-impl-rust:scrumia-rust-audit   # audit an app before plugging a module in
/scrumia-tdd:scrumia-tdd-audit
```

Roles are convened by `standup`, asked for in natural language — "ask the tech lead to review PR 17" — or run as a session's main agent:

```bash
claude --agent scrumia-teams:scrumia-manager
```

Installing or updating a module that ships agents requires a **restart**: `/reload-plugins` refreshes skills but not the roles, and the failure is silent — see [the roles guide](docs/agents.md).

## Composing differently

| Situation | Composition |
|---|---|
| Personal script, one app | `core` + `specs` |
| Project in exploration | `core` + `specs` + `discovery` |
| Framed backlog, in production | all, plus one implementation module per app |
| Team already on Jira | `core` + `specs` + a tracker module to write |
| Stable code conventions | everything except `implementation` |
| Legacy code to bring under test | add `scrumia-tdd`, start with its audit |

## Documentation

- [Composition](docs/composition.md) — the slots, the config, how to write a module
- [Architecture](docs/architecture.md) — the intent and the choices
- [ScrumIA Studio](docs/studio.md) — what one does with it, and how to install it
- [From 0.6 to 1.0](docs/migrating-to-1.0.md) — what to do, and how to stay on 0.6 meanwhile
- [Modules](docs/modules.md) — the modules and their scope
- [Implementation modules](docs/modules-implementation.md) — the contract and how modules compose around it
- [The three roles](docs/agents.md)
- [Specs format](plugins/scrumia-specs/skills/scrumia-brick/SKILL.md), and [the former one](plugins/scrumia-specs/skills/scrumia-feature/docs/format-feature.md), still supported
- [Changelog format](docs/format-changelog.md)
- [The end-to-end flow](docs/dev-flow.md)
- [Architecture decisions](docs/adr/) — the ADRs, with their rejected alternatives
- [Roadmap](docs/roadmap.md)

## Repository layout

```
ScrumIA/                              ← the repo is also the marketplace
├── .claude-plugin/marketplace.json
├── plugins/
│   ├── scrumia-core/                 ← the kernel: describes the composition
│   ├── scrumia-rules/                ← slotless: the rules hierarchy
│   ├── scrumia-specs/
│   ├── scrumia-github-project/
│   ├── scrumia-teams/
│   ├── scrumia-discovery/
│   ├── scrumia-impl-rust/            ← implementation, per app
│   ├── scrumia-tdd/                  ← slotless: refines one point, per app
│   └── …                             ← every module, in docs/modules.md
├── specs/                            ← what this project must do, in its own format
├── studio/                           ← the specs command and the window, Rust and React
├── design/                           ← identity, tokens, components
├── docs/
├── site/                             ← static site, EN at root, FR under fr/
├── tools/validate.py                 ← marketplace validation, run by CI
└── .github/workflows/                ← pages.yml (site), validate.yml (quality), release.yml (packages of the studio, and the command)
```

One repo for all modules ([ADR-0007](docs/adr/0007-single-base-repo.md)): a cross-cutting change fits in one atomic PR.

## Development

```bash
# Validate before publishing, with the command built first (Rust, Node 22)
cargo build --manifest-path studio/Cargo.toml
SCRUMIA_BIN="$PWD/studio/target/debug/scrumia" python3 tools/validate.py
claude plugin validate .

# Test without installing
claude --plugin-dir ./plugins/scrumia-core
```

### The site

Static pages generated from one template per page plus one string file per language — with Python and either `yq` or PyYAML. English at the root, French under `fr/`; a key missing in either language fails the build, which is the anti-divergence guard.

```bash
# edit site/templates/*.html and site/i18n/{en,fr}/*.json, then:
python3 tools/build_site.py

# preview
python3 -m http.server -d site 8000
```

The generated pages are committed. CI rebuilds them and fails if they drift. [GitHub Pages](.github/workflows/pages.yml) deploys changes to `site/` on `main`.

## Status

ScrumIA uses its own [specs](specs/) and [module configuration](.scrumia/config.yaml). See the [latest release](https://github.com/tibs245/scrumia/releases/latest) for published builds.

The GitHub tracker still handles both tickets and pull requests. Using Jira for tickets and GitHub for PRs would require a new tracker module. [ADR-0013](docs/adr/0013-tracker-stays-one-slot.md) explains why.

## Licence, and no warranty

[MIT](LICENSE): free and open source, for work too, as long as its notice stays with it. ScrumIA is provided as it is, without warranty of any kind. No result is promised, and its authors are not liable for what comes of its use. What your agents write stays yours to read and check. This is a summary: only the text of the licence counts.

Made and maintained by [Thibault Barske (tibs245)](https://github.com/tibs245). An independent project, neither affiliated with Anthropic nor endorsed by it. A problem or a question: [the issues](https://github.com/tibs245/scrumia/issues).
