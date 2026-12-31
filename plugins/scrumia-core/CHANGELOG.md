# Changelog — scrumia-core

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.6.1] - 2026-12-31
### Added
- `project.extra_paths` in `.scrumia/config.yaml` lists what is part of the product and is no app.
  `scrumia-init` writes one sentence per path under the apps table of `CLAUDE.md`, on every run, and
  `scrumia status` lists them.
### Fixed
- The `### Shared rules` that `scrumia-init` writes into `CLAUDE.md` now say to read the board
  and move tickets through `scrumia ticket`, never by a call to the board composed by hand.

## [0.6.0] - 2026-12-30
### Added
- `scrumia` on PATH runs the `scrumia` command, which is compiled and installed apart. Missing, or
  older than this module accepts, it says how to get it and downloads nothing.
- Each release holds `scrumia` for Linux on x64 and ARM, macOS and Windows, and
  [one line installs it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it)
  on each.
- `scrumia module check` gives the verdict of `scrumia-module check`.
- Outside a session, `scrumia-extends` finds the modules Claude Code has enabled for the project, so a
  terminal lists the same directives as an agent.
- `scrumia rules`, `scrumia modules`, `scrumia modules unread`, `scrumia modules accept`,
  `scrumia settings` and `scrumia status` answer what `scrumia-extends`, `scrumia-accept-module` and
  the composition report answer.
- `scrumia check` runs every check of a project before a push: the composition, what `CLAUDE.md`
  claims of it, the specs, and the modules the project holds. It exits 1 when one fails.
- `scrumia doctor` names what is missing on a machine, why, and how to repair it: the command itself,
  Git, the modules the project declares, and the tracker.
- `scrumia status` and `scrumia modules accept` take `--json`, as every command that answers.
### Changed
- **Breaking**: `scrumia-module` runs the `scrumia` command, to install apart, and no longer needs
  Python. Missing, it exits 127 and says how to get it. Its findings, JSON and exit codes are the
  same, except that a file which cannot be read or is not JSON is explained in other words, and
  that `NaN` in a JSON file, which JSON does not have, is now refused.
- **Breaking.** `scrumia-extends`, `scrumia-accept-module` and `compose-status.sh` need the `scrumia`
  command: install it before taking this version. Their arguments, output and exit codes are the same,
  the modules already read stay read, and `jq`, `yq` and PyYAML are no longer needed for them.
- **Breaking.** On a machine that read the configuration with PyYAML, `yes`, `no`, `on` and `off` were
  true or false: they are now words, as they already were with `yq`. Write `true` or `false`. A date, or
  an hour such as `12:30`, is a word too, and `010` is ten: quote what is not a number.
- **Breaking.** A configuration in no known shape is an error everywhere: the composition report printed
  it as empty, and `extends:` or `apps:` written as a mapping was read. Write a list.
  Settings or `params:` that are not names and values are one too.
- ScrumIA Studio reads the modules of a project by itself: for that, it needs neither this module, nor the
  `scrumia` command, nor a reader of JSON or YAML. When Claude Code does not say which modules are
  installed, the studio says so and calls none of them missing.
- **Breaking.** The reminder after a note to agent memory runs the `scrumia` command, and no longer
  needs `jq`. Without the command the note is written, and you are told that nothing was asked of it.
- `scrumia-init` no longer asks for `jq`.
- `scrumia-init` writes `scrumia spec` in `CLAUDE.md`, in the place of `scrumia-spec`, which goes away.
### Fixed
- The composition report shows `(no path)` for an app without one, where its columns were shifted, and
  finds `config.local.yaml` beside the configuration when `SCRUMIA_CONFIG` names another.
- An unquoted value such as `12e45678`, which a column id may be, is read as that word, where it made the
  whole configuration unreadable.
- A listing is no longer partial without a word: when `PATH` leads to some of the modules the project
  runs and not to all, Claude Code is asked for the others, and a note names those that may be missing
  if it does not answer. In a session, this costs one start of `claude` while a declared module is not installed.
### Security
- In a module that a person has to read, a directive whose `read` is not one of the files they were shown
  is refused, with the module and the path: a change to such a file was never asked about. That is a path
  that climbs out of the module, an absolute one, a folder, a file under `.git`, a missing file, or a name
  in other capitals than the file's.

## [0.5.1] - 2026-12-28
### Changed
- `scrumia-extends` starts `jq` about three times less to read the same modules, which counts on
  Windows, where each start is slow. Its answers are the same.

## [0.5.0] - 2026-12-28
### Added
- `scrumia-extends --modules` says the version of each module, and the later one its marketplace
  offers, as this machine last fetched it.
- `settings.marketplaces` — how far the project trusts each marketplace: `trusted`, nothing to read,
  or `read`, a person reads at each update. ScrumIA is `trusted` and any other is `read` by default.
- A module from a marketplace the project does not trust, its own apart, gives no
  directive until a person has read it. `scrumia-extends --unread` lists the files to read, new or
  changed, `--check` fails while one waits, and `scrumia-accept-module` keeps the person's yes in
  `.scrumia/read-modules.json`, to commit. A project that already runs such a module reads it once.
- `scrumia-place` hides a secret or a customer's details in what it places, and `scrumia-author`
  rereads every file of a module before it reaches more people.
- `scrumia-module-audit` asks whether a file restates another module's rule, and whether it needs something outside the module to apply one.
- `scrumia-module check` — a blank `homepage` or `repository`, and a `convene` role that reads no agent the module ships, are findings.
- `scrumia-extend` — a module may ship `studio.json`, the parts of ScrumIA Studio it
  configures (`links` and `documentation`), and `bricks/`, spec bricks a project includes by
  name. Its `look` gives the module an icon and a colour of its own there.
- `scrumia-module check` — a `studio.json` that is not a JSON object, or a file under
  `bricks/` that is not `<constraint|data|mechanism>/<name>.md`, is a finding.
- `scrumia-extends` — declaring a module declares the ones its manifest names in
  `dependencies`, from the same source and in the same scope. `--modules` says what came with
  what, and `--claims` asks no sentence about a module nobody wrote down.
- `scrumia-extends` — a declared module its marketplace no longer lists, as this machine
  last fetched it, is `withdrawn` and no longer `absent`: `--check` fails on it and names the
  module, its source and what to do. With no listing to read, nothing is claimed.
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).
### Changed
- The installed check looks up `shared:` and `local:` modules by their folder, and covers the modules of each app.
- `scrumia-init` — the business role is asked about a missing business rule before the person; a role's `from:` is the module's full key; the seeded grid declares its capability order.
- `scrumia-init` writes the specs contract of the format the specs module set up: composed specs
  in a new project, unchanged in one that has a directory per feature.
- `scrumia-extend` and `scrumia-compose` say how a module brings others, and not to declare
  those again.
- `scrumia-init` seeds `merge_without_person`, with nothing allowed, instead of `auto_merge`.
- `/next` recommends `status` when a merged sprint still has tickets open or out of the done
  column.
- `scrumia-extends --claims` passes, and says so, when a project has no `CLAUDE.md` at all.
- `scrumia-init` looks for specs a project already has before it writes where they live, and
  takes the table's line from the specs module's setup, whichever format that is.
- `scrumia-place` stops at the feature a rule belongs to, whether specs are bricks or one
  directory per feature: which file, section or shared part receives it is the specs module's.
- The skills cite a rule of the standard by its name and by a link that opens from any
  project. The identifiers `scrumia-module check` prints do not change.
- `scrumia-compose` says a module's settings sit under its own `params:`, no longer under `settings`
  (#490).
### Fixed
- The configuration is read where the `yq` installed is the one that does not know `-o=json`, as
  Ubuntu's: it was said to be empty or invalid.
- `scrumia-extends`, `compose-status.sh` — a `yaml.py` or a `json.py` at the root of a project is no longer run
  in place of Python's own when a tool reads the configuration.

## [0.4.2] - 2026-10-10
### Changed
- `scrumia-module check` accepts `types` in a manifest, the plugin schema field naming the
  contract of a hooks mod that adds a noun to the engine (`module-anatomy` BR-13, AC-22).
  It was refused as an invented key (#483).

## [0.4.1] - 2026-09-10
### Changed
- `scrumia-init` seeds `sprint.design.model: opus` beside `sprint.max_tickets` in the team
  settings it writes — the model that writes a sprint's design (#476).
### Changed
- `scrumia-extends --claims` — walks the root `CLAUDE.md` and every `apps[].path/CLAUDE.md`
  that exists, reconciling each declaration against the file of its own scope. The verdict
  on an app stub's claim no longer fails the run: the app owns its declarations. A
  declaration no scope file mentions is now `not claimed` and exits non-zero, where it
  passed silently before — the claim the composition made that no file carried.

### Added
- `scrumia-author` — a pass writes a rule a skill applies into the module rather than
  citing it, and names which of the two legitimate reasons an outward reference is. The
  check does not catch this class, so the refusal is stated in Step 4 rather than left to
  Step 5 (`docs/adr/0022`, `module-anatomy` BR-12).
- `scrumia-extends --modules` — every module the project declares, with the location it
  actually resolved from and the directory it resolved to. A declaration nothing answers
  is reported as an absence naming where it would have come from, which is the ordinary
  state of a clone without a machine's shared checkouts, and is not a failure.
- `scrumia-extends --claims [<file>]` — reconciles what `CLAUDE.md` says about the
  composition against what actually resolves for whoever runs it — one file per run, so an
  app's own stub is checked by naming it. It exits non-zero on one case: the file names, by
  its bare name, a `shared:` module that does not resolve here and no other key binds.
  Elsewhere what is missing is the module rather than the sentence, and a file naming the
  declaration key has already said where the capability would come from. `scrumia-init` writes a
  `shared:` module by its key, and `scrumia-compose` diagnoses with it — a section matching
  the config exactly still misleads every clone when the capability lives on one machine.

- `scrumia-place` — one tree from something just learned to exactly one destination: a
  module, this project, a feature, a ticket, the change itself, or agent memory. Memory is
  bounded by the handover test — *would this survive being handed to someone else,
  usefully?* — applied to what an entry says and never to the directory it sits in, so a
  committed memory directory exempts nothing in it. It reminds after the write; it
  intercepts nothing.
- A `PostToolUse` hook on `Write` and `Edit` — a write under `.claude/agent-memory/` or a
  `.claude/projects/<project>/memory/` directory answers with a reminder to run
  `scrumia-place` on the entry, naming it. Installed with the module, it runs after the
  write and refuses nothing; it stays silent on an index file, without `jq`, and outside a
  directory holding `.scrumia/config.yaml`.
- `scrumia-extends` — prints the directives that extend one register, for this project:
  name, type, whether it is required, one line of what it says, and the file to open.
  It computes on demand and stores nothing, so there is no artefact to rebuild or to
  find stale. `--list` names every register the installed modules open; `--check`
  reports a declared edge nothing satisfies.
- `scrumia-module` — states whether one module meets the anatomy standard, from that
  module's tree alone: `scrumia-module check [<path>]`, `--json` for the same verdict
  unrendered. It reads no project config and needs the module installed nowhere, so it
  answers on a module still being written. It writes nothing — no fix, no scaffold. Its
  exit status separates five states a boolean collapses, which `--help` enumerates: read
  `state`, never the length of `findings`, because a non-zero exit is not a finding.
- `scrumia-module-audit` — the anatomy standard's other surface: a checklist an agent
  answers over one module, one question at a time, one file at a time, for the rules the
  procedural check cannot decide from the tree alone. Reports in the same finding shape as
  `scrumia-module check --json`. Writes nothing.
- `scrumia-extend` — the extension protocol itself: what a register is, what the three
  data files a module may ship declare, and how to open an extension point in a skill.
- `scrumia-author` — the pass from a need to a module `scrumia-module check` accepts on
  its first run. It refuses before it creates: nothing below roughly three distinct
  concerns becomes a module, and no slot is invented that no real project would fill
  differently. It writes nothing for what the module does not have, and a pass concluding
  that no module is warranted is a completed pass. It runs on a module that already
  exists too: changing one takes the same check, read once before the first edit so the
  module's own findings are not inherited as the pass's, and moving one between locations
  changes only where it sits and what declares it — every file it ships, its manifest
  included, comes out byte-identical. Either way it reports the type and the scope the
  commit will carry, and no bump level.
- `dependencies.jsonl` — this module declares the published names it runs, each qualified
  by the source that publishes it (`tibs245/scrumia:scrumia-board`). PATH is one flat
  namespace shared with every enabled plugin, so a bare name says which command and never
  whose; `--check` resolves the name and compares the publisher's own declared source
  against the claim. What a skill invokes stays the bare name.
- `scrumia-module` — the procedural check enforces `module-anatomy/BR-13`'s fixed
  field set on `.claude-plugin/plugin.json`: `name`, `version`, `description` are
  always present, `repository` and `homepage` are present when the module has them.
  An unknown key, or one the rule names as required and the manifest omits, is a
  finding citing BR-13 by absolute URL. Published URL resolution stays the audit's
  under AC-23.
- `scrumia-module-audit` — Q7 closes the manifest half BR-5 sent to the audit: when
  `repository` or `homepage` is present, the URL resolves on the day the audit runs;
  absence is conformant and never raised.
### Changed
- `scrumia-init` writes `modules:` keyed `<source>:<module>` with each module's own
  configuration under its `params:`, and migrates a project off `extends:` or the older
  `composition:`/`practices:` — asking the resolver where each name comes from, taking a
  marketplace source from the module's own manifest rather than the marketplace it was
  installed through, and reporting a name it cannot source or one several tiers answer
  instead of picking for you. The `CLAUDE.md` tables it writes name modules by that key
  too. A project is migrated when it asks, never in passing.
- `scrumia-extends --settings` normalises each layer to the current shape before the layers
  combine, so the cascade's order decides which value answers and the shape never does. A
  machine whose `.scrumia/config.local.yaml` still writes `settings.<nest>` now outranks a
  repository that has migrated to `params:`, instead of being silently discarded while the
  provenance line named it. A module says which nest was its own with the new repeatable
  `--legacy <nest>[=<key>]`; a nest no layer carries resolves clean. Nulls are dropped from
  every layer at every depth, so a key written bare mid-migration defers to the layer
  beneath rather than erasing it — and a layer left carrying nothing is no longer named
  among those that answered.
- **Breaking.** `scrumia-extends` now looks for each source in its own place, all three in
  one pass: `<owner>/<repo>` through the harness's PATH, `shared` under the directory
  `SCRUMIA_SHARED_DIR` names in `.scrumia/.env.local`, `local` at
  `.scrumia/modules/<module>/`. A `local:` or `shared:` key stops binding whichever
  marketplace module carried the name — which it used to do, reporting it as local. A
  project relying on that declares the marketplace source instead.
- A declaration two distinct modules both answer is a conflict: it binds neither, is named
  with both directories wherever it is reached, and fails `--check`. Two routes to one
  directory are one module. A declaration naming no location — the retired list shape —
  answered in several is a shadow: the narrowest wins, is used, and is reported with the
  fix, so promoting a module never disables it.
- Both readers of the composition — `scrumia-extends` and `compose-status.sh` — take the
  modules a project runs from `modules:`, a mapping keyed `<source>:<module>`
  (`tibs245/scrumia:scrumia-specs`, `shared:…`, `local:…`). A bare name is reported as not
  a declaration and resolves to nothing, rather than matching whichever module of that
  name happens to be installed. `extends:` and the older `composition:`/`practices:` keys
  are still read, with a warning naming the migration; see `Deprecated` below for the
  window.
- `scrumia-extends --settings [<key>]` answers what a module's configuration resolves to:
  `settings:`, then that module's `params:`, then `.scrumia/config.local.yaml`, which is
  per-machine and never committed. The layers that answered are named on stderr, so two
  machines resolving different values can be told apart from a misread file.
- `compose-status.sh` shows each module under its declared key with its `params:`. Its
  migration notices, and the line naming a local layer in effect, moved to stderr: the
  report on stdout is published verbatim on the site and gated by a fixture, so neither a
  migration nor a machine-local override belongs in it.
- `compose-status.sh` reports `extends` and the apps' own lists, and points at
  `scrumia-extends --list` for what each module contributes. The retired
  `composition:`/`practices:` shape is still read, and now says so.
- `scrumia-init` Step 5 states that everything between the `scrumia:start`/`scrumia:end`
  markers is regenerated in full — so a skill must never depend on a hand-written
  sentence there, and a rule that belongs to a module is contributed by that module
  rather than added to the template every project receives.
- `/next` and the config `scrumia-init` writes cite the tracker and team modules' published
  names — `scrumia-board`, `scrumia-pick-model` — rather than paths into those modules.
- `README.md` — addressed to whoever is deciding whether to run this module, not to the
  agent that already does: what it answers, what it refuses, what it ships.
- `scrumia-place` routes a discussion to an existing issue before creating one: it searches
  issues in every state, never the board — something settled has left the board — and
  a new issue carries the label the tracker declares so the readings that count work
  subtract it. With no tracker in the composition it names the gap and writes nothing.
  `/next` recommends on what is waiting to be started, discussions excluded.
### Deprecated
- `extends:` in `.scrumia/config.yaml`, and the older `composition:`/`practices:` keys,
  in favour of `modules:` keyed `<source>:<module>`. Both spellings are read and the
  retired ones warn on every call. **They are removed no earlier than the second release
  after this one**; `scrumia-init` migrates a project when asked, and reports any name it
  cannot source rather than guessing one.

## [0.4.0] - 2026-08-10
### Added
- `scrumia-init` — installs or verifies a project's composition: writes `.scrumia/config.yaml`, the specs tree, and the composition table in `CLAUDE.md`.
- `scrumia-compose` — inspects, changes or diagnoses which module fills which slot.
- `/next` — reads the composition and the tracker and says which step of the workflow comes next.
- `compose-status.sh` — prints the active composition as data, so a skill reads it instead of retyping it.

Earlier versions shipped without a changelog; `0.4.0` is the first version this file
describes, and it states what the module carries rather than reconstructing how it got
there. That history is in the repository's git log and its issues.
