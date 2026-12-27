# How a project declares its modules

- icon: file-cog
- impact: 3
- usage: 4

## Why

- `serves`: Anyone who opens a project, person or agent, can read which modules it runs and where each comes from, so the same file does not quietly mean different code on another machine.
- `origin`: An earlier flat list of module names could not say where a module came from, so two machines could read the same file and run different code. `docs/adr/0021`

## Data

### naming: Writing a module's name

- `modules-mapping`: `modules` is a mapping in `.scrumia/config.yaml`, keyed by each module's qualified source (`docs/adr/0021`), for example `"tibs245/scrumia:scrumia-specs"` with `params:` holding `root: features`, or `"local:acme-docs-rules"` with an empty value. Each entry of `apps` (`name`, `path`) may carry a `modules` mapping of its own, keyed the same way.
- `three-sources`: The source is a marketplace (`<owner>/<repo>`), `shared` for a directory of checkouts shared between a person's projects, or `local` for inside the project. These are the three locations `feature/local-extension` defines.

## Rules

### naming

- `keyed-by-source` [BR-13] answers `contracts`: A module is declared by a key of the form `<source>:<module>`, always: one grammar. A bare name is not a declaration, because it would make the file's meaning depend on what happens to be installed. No field beside the key restates the origin, so none can disagree with it.
- `key-names-who-runs`: A key names who runs, never what they contribute. What each module offers is its own `extends.json`, keyed by register; the two are deliberately not nested (`docs/adr/0021`).
- `not-ordered`: The mapping is not ordered, against the last-wins reflex any reader brings: order between modules decides nothing.

### running: Which modules run where

- `named-nowhere-is-inert` [BR-2] answers `security`: A module installed, named in no `modules` mapping and brought by no module that is, is inert. Presence is never read as participation, and a project's `modules` is the only thing that decides which modules contribute. A project may have twenty modules enabled and run the five it names, which makes a module safe to install before deciding to use it; the mechanism never asks "is this slot filled", only "does this project run it".
- `per-app`: Whatever an app is built with, its stack and whatever refines it, is declared in that app's own `modules`. The mapping reaches only that app: TDD declared by `api` does not apply to `prototype` next to it.

### origin-of-name: Finding where it comes from

- `source-is-established` [BR-13]: Whatever writes such a key, an installer or a migration off a shape that carried bare names, establishes the source from what makes the module resolvable: the repository the module's own manifest claims for a marketplace, the project's module directory, or the shared tier. Never from the marketplace it was installed through, and never from whichever module of that name happens to be installed.
- `install-marketplace-is-a-cross-check` [BR-13]: The marketplace a person installed a module through is a cross-check, not the answer: the two agree for a marketplace serving its own repository and part company for a fork, where sourcing from the wrong one writes a key that resolves to nothing while every table merely renders shorter.
- `ambiguous-name-not-written` [BR-13] answers `errors`: A name nothing establishes, or one several tiers answer at once, is reported and left unwritten, and a person decides.
- `one-call-may-settle` [BR-13] answers `observability`: Resolution may settle an ambiguous name for the length of one call: it picks the narrowest tier and says so every time, because it recomputes on the next. A versioned key would assert on every machine, at every run, what one machine's layout happened to say.

## Criteria

- `installed-but-unnamed` (nominal) [AC-2, BR-2] proves `named-nowhere-is-inert`: Given a project with a module enabled in the harness and absent from every `modules` mapping, project-wide and per app, when any register that module contributes to is asked for, then none of its directives appear, and the module is neither an error nor a warning. Test: none automated. Checked by asking for a register such a module contributes to.
- `one-app-only` (limit) [AC-7] proves `per-app`: Given a monorepo with two apps, one needing TDD applied and one not, when each app declares its own `modules` under `apps:`, then the app that lists `scrumia-tdd` receives its directives, the app that does not receives none, and no project-level entry can apply a module to an app that did not declare it. Test: in part, `tools/test_scrumia_extends.py` > `test_ac17_a_module_is_declared_by_source` (the app that lists `scrumia-tdd` receives it, the project-wide answer does not); none automated for a second app, checked by asking for the register with each app's name.
- `sourced-keys-resolve` (nominal) [AC-17, BR-13] proves `keyed-by-source`, `three-sources`: Given a project declaring one module from a marketplace, one from a shared checkout and one from inside the project, when the composition is read, then each is keyed `<source>:<module>`, each resolves from the location its source names, and the location reported for it is the one in its key. Test: `tools/test_scrumia_extends.py` > `test_ac1_ac2_each_source_resolves_from_its_own_location`, `test_ac3_resolution_states_where_each_module_came_from`; `test_ac17_a_module_is_declared_by_source` for the marketplace key alone.
- `bare-name-refused` (limit) [AC-17, BR-13] proves `keyed-by-source`: Given a configuration carrying under `modules:` a bare module name with no source, when the composition is read, then it is reported as not a declaration, naming the key, rather than resolved against whichever module of that name happens to be installed. Test: `tools/test_scrumia_extends.py` > `test_ac17_a_bare_name_is_not_a_declaration`.
- `migration-establishes-the-source` (nominal) [AC-17, BR-13] proves `source-is-established`, `install-marketplace-is-a-cross-check`: Given a configuration being written or migrated, carrying names with no source, when each name is sourced, then the source comes from what establishes the module (the repository its own manifest claims, the project's module directory, or the shared tier that resolves it) and not from the marketplace it was installed through. Test: in part, `tools/test_init_migration.py` > `test_ac17_a_marketplace_source_is_the_manifest_not_the_alias` (the resolver binds the manifest's repository and not the marketplace alias, and the text of the skill that migrates says so); none automated for a migration that runs, nor for the project's directory and the shared tier, checked by migrating a project that uses them.
- `migration-leaves-the-unsourced-out` (limit) [AC-17, BR-13] proves `ambiguous-name-not-written`: Given a name nothing establishes, or one several tiers answer at once, when the configuration is written, then it is reported, naming the name and what answered, and left out of the written file, while every name that could be sourced is written. Test: in part, `tools/test_init_migration.py` > `test_ac17_the_migration_sources_rather_than_guesses` (it reads the text of the skill that migrates: a shadow, a conflict or an absence writes nothing, and the name is reported); none automated for the written file, checked by migrating a project with such a name.
