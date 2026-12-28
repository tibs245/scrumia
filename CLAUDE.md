<!-- scrumia:start -->
## ScrumIA composition

This project is driven by a composition of modules. Each module has a scope.
Before acting, check which module covers what you are about to do.

ScrumIA is the composition it ships: this repo runs on its own plugins. Each is named
below by the key it declares in `.scrumia/config.yaml`, `<source>:<module>` — every one
of them from this repository's own marketplace, so nothing the table names depends on
machine-local material: no `shared:` key, and no file outside version control to make one
resolve.

| Module | What to know |
|---|---|
| `tibs245/scrumia:scrumia-specs` | Specs live in `specs/bricks/`, as small files that include each other. |
| `tibs245/scrumia:scrumia-github-project` | Tickets, columns and PRs on GitHub. Nothing in the repo. |
| `tibs245/scrumia:scrumia-teams` | Standing roles: manager, business, tech. Convene them with `scrumia-standup`. |
| `tibs245/scrumia:scrumia-discovery` | Scope an idea before it becomes a ticket: `scrumia-brainstorm`, then `scrumia-split`. |
| `tibs245/scrumia:scrumia-design` | Identity, tokens and components in `design/`. Never inline a value. |
| `tibs245/scrumia:scrumia-maturity` | Optional evaluations of the specs. They hold back nothing: never treat one as a requirement. |

`scrumia-design` also ships the `designer` standing role, registered in
`settings.team.roles` like the other three (`docs/adr/0014`). Route interface questions
to it — it is the only role that judges what a user actually sees.

Each module's own configuration sits under its `params:` beside that key; `settings:`
holds only what several modules read. Read either through `scrumia-extends --settings`,
never out of the file — that is the one call that applies all three layers, the last of
them per-machine.

### Per app

| App | Path | Modules |
|---|---|---|
| `site` | `site` | none |
| `tools` | `tools` | none |
| `studio` | `studio` | `scrumia-impl-reactjs`, `scrumia-tanstack-query`, `scrumia-compound-design` and `scrumia-html-css` for `ui/`, `scrumia-impl-rust` for the rest; `scrumia-tdd`, `scrumia-solid-principles` and `scrumia-functional-programming` for both |

`site` and `tools` declare no module of their own, so follow the conventions of the
neighbouring code there. No module covers Panda CSS, TanStack Form and Charts, or Motion:
in `studio/ui`, follow what is already written. `plugins/` is the product itself — markdown, not code — and is deliberately absent
from this table: no module speaks for it.

### What rules apply, and where they are written

Do not work it out from the tables above, and do not take another module's word for what a
third one says. Ask:

```bash
scrumia-extends implement               # every directive that governs writing code here
scrumia-extends review --app site       # …for a review, with that app's own modules
scrumia-extends --list                  # every register the installed modules open
```

It prints one table — name, type, whether it is required, one line of what it says, and
the file to open — assembled from the modules this project runs. Take what the task needs.
Nothing is stored: the table is computed when asked, so it cannot be stale and there is
nothing to rebuild after adding a module.

### Specs contract

`scrumia-specs` — this project's specs module — describes itself with the block below.
Every feature here is written in the composed format (`docs/adr/0027`): one file per
feature, which includes the shared bricks it needs by name. Its acceptance criteria are
the `## Criteria` of that file and of what it includes; a criterion is cited by its name,
`feature/roadmap.drawn-in-order`. The `AC-<n>` in brackets are identifiers of the former
format, kept so older tickets can still be followed.

```
specs_root: specs/bricks/
feature_index: feature/<name>.md
global_index: none, computed by `scrumia-spec list`
acceptance_file: feature/<name>.md, section Criteria
ac_id_format: <brick>.<criterion-name>
changelog: none, git holds it
catalog: sections Why, Scope, Rules, Screen, Contract, Data, Technical
```

- Read with `scrumia-spec find <words>` and `scrumia-spec show <brick>`; `scrumia-spec dependents <brick>` before changing a shared one.
- `specs/summaries/<language>/` holds what people read first, in plain words, in the languages
  of `specs/languages.md`: English, then French. Work from the rules, never from there. When you
  change a rule, correct its summary in each, then `scrumia-spec reread <brick>`;
  `scrumia-spec languages` says what is late.
- `specs/decisions/` holds questions and why they were answered so: `scrumia-spec decisions <words>` before proposing another way.
- `specs/proposals/` holds what was thought of and not approved. Nothing there is to be built.
- `scrumia-spec check` runs before pushing, beside `tools/validate.py`.
- The engine is `studio/engine`: `cargo build --manifest-path studio/Cargo.toml`, then
  `SCRUMIA_SPEC_BIN=$PWD/studio/target/debug/scrumia-spec`.

### Design contract

`scrumia-design` — this project's design module — describes itself with the block below.
Read `identity_file` for the intent and `tokens_file` for the vocabulary before writing
any interface; `components_dir` holds one directory per component.

```
design_root: design/
identity_file: identity.md
tokens_file: tokens.css
components_dir: components/
component_preview: preview.html
component_spec: spec.md
card_marker: @dsCard
remote: claude-design
```

`site/` is the app this contract was written for; `studio/` takes its values from the same
`design/tokens.css`, included when it is compiled. `design/tokens.css` is the vocabulary;
`tools/build_site.py` mirrors it into `site/assets/tokens.css`, which is generated and
must never be edited. `site/assets/style.css` consumes those tokens and holds no literal
colour, spacing or duration of its own — a value it needs and the tokens do not carry is
a finding, not an exception.

### Shared rules

- Project state lives in the tracker, not in the repo.
- A spec contains only its current version; history lives in git and the tickets.
- The composition's configuration is in `.scrumia/config.yaml`.
- Talk to the board through `scrumia-board` — the name the tracker module publishes on
  PATH, never a path into it, and never a composed `gh project` call: a board read
  without a filter is silently truncated at 30 items.
- Before executing a ticket, ask `scrumia-pick-model <n>` which model it runs on, and act
  on its `instruction` rather than re-reading the matrix.
- Before applying a rule that belongs to another module, ask `scrumia-extends <register>`
  for it. Never restate it from one module's prose about another, and never infer it from
  which modules are listed above.
<!-- scrumia:end -->

## Working on this repo

The deliverable is prose that an agent executes. A skill that reads well but sends an
agent to a file that doesn't exist is broken, so `python3 tools/validate.py` gates the
marketplace, the frontmatter, every relative link, the scripts skills invoke, and the
skills commands hand off to. Run it before pushing; CI runs it too.

Nothing written inside `plugins/<module>/` may resolve outside it — the rule is
`specs/bricks/constraint/pluggable-module.md`'s BR-7, and `docs/adr/0018` says why a name on
PATH is not the resolution ADR-0009 rejected. Here that means: reach another module's
script by the name it publishes under its `bin/`, and cite this repository's own `docs/`
and `specs/` by absolute URL. `tools/validate.py` refuses the rest.

Reviewing a change to `plugins/`, look for two gaps the diff does not show:

- **Prose elsewhere that still asserts the old behavior.** `tools/validate.py` checks that a
  link resolves, never that a sentence stays true, and skills routinely state what a sibling
  does. Grep the whole tree for the old rule's phrasing *and* for any new phrasing the PR
  introduces: a rule re-keyed mid-review leaves the previous sweep's wording stale too.
- **A cross-cutting rule nested under one `## Step N` of a `SKILL.md`**, when the skill has an
  earlier yield point — a role spawn, a human escalation, a wait — that its wording does not
  reach.

Files are in English — including comments, commit messages and workflow names. Only
`site/fr/`, `specs/summaries/fr/` and the French words of the studio (`words.ts` and `told.ts` in `studio/ui/src/lib/`) are
French.

A commit is `<type>(<scope>): <subject>` with a `Refs: #<n>` trailer, and its type comes
from the one vocabulary that also names branches and titles PRs — defined in
`docs/adr/0017-version-bump-and-commit-signal.md`, cited here and enumerated nowhere else.
The scope is mandatory: a module's version bump is derived from it. What each bump
promises is `specs/bricks/feature/release-versioning.md`'s; where the close is written is
`specs/bricks/feature/github-tracking.md`'s.

Comments earn their place by explaining a non-obvious **why**, roughly one line in ten.
Module narration and multi-paragraph docblocks belong in the PR body or in `docs/`.
