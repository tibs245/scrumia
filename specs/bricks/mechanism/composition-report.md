# How the composition is reported

- icon: chart-pie
- impact: 2
- usage: 3

## Why

- `serves`: The person setting up or changing a project's modules: they see what the configuration really declares, not what an agent remembers of it, and are told when a declared module is not installed.

## Scope

- `unmet-dependencies-elsewhere` (out): A module that is installed but whose declared dependencies are unmet is `mechanism/composition-check`'s.

## Rules

- `read-never-remembered` [BR-6]: The composition is reported by reading `.scrumia/config.yaml`, never from memory: a composition an agent retypes drifts, invisibly, because the prose still reads plausibly.
- `checked-against-the-runtime` [BR-6] answers `observability`: It is cross-checked before being printed against what the machine holds, for the project's modules and those of each app: a declaration can name a module that is absent, and nothing else surfaces that gap.
- `each-source-in-its-place` [BR-6]: A marketplace module is looked up in what `claude plugin list --json` reports. A `shared:` module is looked up in `$SCRUMIA_SHARED_DIR/<module>/`, a `local:` one in `.scrumia/modules/<module>/`: the runtime knows neither.
- `closes-by-running-the-script` [BR-6]: A skill that presents the composition, `scrumia-init` and `scrumia-compose`, ends by running `scrumia-core`'s `scripts/compose-status.sh`, and does not paraphrase the table it prints: the modules the project runs, each app with the modules it declares, and the paths the project lists as no app (`extra_paths` in its `--json`).
- `reporting-is-not-resolving` [BR-6]: Nothing calls the script to find out who provides anything, and it resolves nothing on any agent's behalf: resolving a name to a module at runtime stays forbidden.

## Contract

- `two-streams` answers `contracts`: The script reports the config, the versioned artefact, on stdout, and the runtime, machine-local state, on stderr. stdout is unchanged for any caller that gates on it: the site publishes it verbatim and `tests/fixtures/composition-output.txt` gates it.
- `four-signals` [BR-6] answers `observability`: A marketplace module is absent when its entry is missing, when it is `enabled: false`, when it is scoped to another project, or when its `installPath` does not resolve on disk. The four are read separately because each is a different failure mode. A `shared:` or `local:` one is absent when its folder holds no module.

## Criteria

- `absent-module-named` (limit) [AC-22, BR-6] proves `checked-against-the-runtime`, `four-signals`, `two-streams`: Given a project whose composition declares a module under `modules:` whose `<source>:<module>` key is not present in the output of `claude plugin list --json` (the entry is missing, `enabled: false`, scoped to another `projectPath`, or its `installPath` does not resolve on disk), when `compose-status.sh` runs, then a one-line note naming the declared module, the source that should provide it, and the install command is emitted to stderr, and stdout is unchanged for any caller that gates on it. Test: in part, `tools/test_compose_status.py` > `test_ac22_runtime_cross_check` (an empty runtime, an entry scoped to another project beside a disabled one, and an entry with no `installPath` each raise the note; the install command is named; the report still prints on stdout); none automated for a disabled entry alone, for an `installPath` that is set and no longer exists, nor for stdout being identical, checked by running the script on those cases.
- `every-scope-and-folder` (limit) proves `checked-against-the-runtime`, `each-source-in-its-place`: Given a `shared:` module whose folder is there, a `local:` one whose folder is missing and a module declared only under an app that is not installed, when the script runs, then the last two are named and the first is not. Test: `tools/test_compose_status.py` > `test_every_source_and_every_app`.
