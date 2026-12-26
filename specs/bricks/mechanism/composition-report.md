# How the composition is reported

- icon: chart-pie

## Why

- `serves`: The person setting up or changing a project's modules: they see what the configuration really declares, not what an agent remembers of it, and are told when a declared module is not installed.

## Rules

- `read-never-remembered` [BR-6]: The composition is reported by reading `.scrumia/config.yaml`, never from memory: a composition an agent retypes drifts, invisibly, because the prose still reads plausibly.
- `checked-against-the-runtime` [BR-6]: It is cross-checked before being printed against the runtime, what `claude plugin list --json` confirms is installed: a declaration can name a module whose install is absent, and nothing else surfaces that gap.
- `closes-by-running-the-script` [BR-6]: A skill that presents the composition, `scrumia-init` and `scrumia-compose`, ends by running `scrumia-core`'s `scripts/compose-status.sh`, and does not paraphrase the table it prints: the modules the project runs, and each app with the modules it declares.
- `reporting-is-not-resolving` [BR-6]: Nothing calls the script to find out who provides anything, and it resolves nothing on any agent's behalf: resolving a name to a module at runtime stays forbidden.

## Contract

- `two-streams`: The script reports the config, the versioned artefact, on stdout, and the runtime, machine-local state, on stderr. stdout is unchanged for any caller that gates on it: the site publishes it verbatim and `tests/fixtures/composition-output.txt` gates it.
- `four-signals` [BR-6]: A declared module is absent from the runtime when its entry is missing, when it is `enabled: false`, when it is scoped to another project, or when its `installPath` does not resolve on disk. The four are read separately because each is a different failure mode.

## Criteria

- `absent-module-named` (limit) [AC-22, BR-6]: Given a project whose composition declares a module under `modules:` whose `<source>:<module>` key is not present in the output of `claude plugin list --json` (the entry is missing, `enabled: false`, scoped to another `projectPath`, or its `installPath` does not resolve on disk), when `compose-status.sh` runs, then a one-line note naming the declared module, the source that should provide it, and the install command is emitted to stderr, and stdout is unchanged for any caller that gates on it. This covers the module itself; a module present whose declared dependencies are unmet is the composition check's. Test: in part, `tools/test_compose_status.py` > `test_ac22_runtime_cross_check` (an empty runtime, an entry scoped to another project beside a disabled one, and an entry with no `installPath` each raise the note; the install command is named; the report still prints on stdout); none automated for a disabled entry alone, for an `installPath` that is set and no longer exists, nor for stdout being identical, checked by running the script on those cases.
