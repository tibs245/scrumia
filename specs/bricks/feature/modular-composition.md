# Modular composition

- icon: layers
- area: Modules
- uses: data/module-declaration
- uses: mechanism/module-resolution
- uses: mechanism/settings-cascade
- uses: mechanism/directive-table
- uses: mechanism/composition-check
- uses: mechanism/composition-report
- uses: constraint/pluggable-module
- uses: constraint/module-lanes
- uses: constraint/kotlin-language-lane
- uses: mechanism/composition-preset
- uses: mechanism/command-line
- implemented: plugins/scrumia-core
- impact: 3
- usage: 4

## Why

- `value`: For whoever adopts or extends ScrumIA, a project declaring which modules it runs and the modules written to be pluggable: one flat declaration (`modules`) a project edits to take exactly the capability it needs, so adopting one module never requires taking the whole method. A project that forks a monolithic method to adapt one part stops receiving updates to the rest; the composition lets the reference answers change without breaking a project's own choices.
- `measure`: Not instrumented today: nothing counts how many projects run with which modules; the composition's shape is read from `.scrumia/config.yaml`, not aggregated.
- `routing-first`: The composition is a routing mechanism first. An agent is effective when it reads the minimum it needs, but to read little it must know where the essential of its task is. Declaring the modules answers that, across projects with disjoint contexts served by the same modules (a team inside a large company, a for-profit monorepo, this plugin repository). Extension, a project customising or adding to a module's behaviour, is a consequence of that routing, not its object.

## Scope

- `versioning-elsewhere` (out): Module versioning and migration on a breaking change, that is what a major, minor or patch bump means for a project already using a module, how long a renamed thing keeps working, the deprecation window, and when that project is told. `feature/release-versioning` specifies it; this feature establishes that a module exists and can be composed, not how it evolves once adopted or what changing it costs.
- `module-contracts-elsewhere` (out): Any single module's own settings or file layout. Each module documents what it reads under its own settings key in its own `README.md` (`feature/module-anatomy`); this feature holds only the shared rule that a contract must exist.
- `summary-accuracy-unchecked` (out): Whether a directive's one-line summary still describes its fragment. Nothing checks it and nothing can, since it is prose about prose. The mechanism narrows the drift to one line sitting beside the path it describes, instead of a paragraph in a different module, and claims no more. No exit is planned: closing it means reading English.
- `no-interface` (out): This feature has no interface of its own. `feature/site-composer` and `feature/site-module-pages` are the site's rendering of a composition; neither implements the mechanism, they present it.
- `schema-ships-with-the-skill` (out): The field-by-field reference of the three data files, and how to open an extension point in a skill, ship inside `scrumia-core`'s `scrumia-extend` skill and are deliberately not restated here: a project must read the version matching the tooling it installed, not whatever this repository's `main` carries that day, and restating it guarantees the two diverge.

## Rules

### adopting: Taking a module

- `declared-not-copied` answers `duplication`: A project adopts a module by declaring it, never by copying it: nothing is duplicated into its repository. `extraKnownMarketplaces` and `enabledPlugins` in its `.claude/settings.json` make the module reachable, and `modules` makes it run.
- `native-marketplace`: Distribution rides on Claude Code's native plugin marketplace rather than a bespoke installer, because ScrumIA deliberately targets Claude Code alone (`docs/adr/0001`).
- `one-repo-one-marketplace` [BR-5] answers `maintainability`: ScrumIA's own modules ship from a single repository, which is also the marketplace (`docs/adr/0007`), so a cross-cutting change to the composition fits in one atomic pull request. A third-party module need not: it declares its own source in `marketplace.json` (`github`, `git-subdir`, `npm`, `archive`), beside the relative paths of ScrumIA's plugins.
- `role-ships-with-its-capability`: A module may ship the standing role that guards its capability, rather than that role living in the team module, as `scrumia-design` does with `designer`. The role registers in the same `settings.team.roles` list, with a `from:` naming its module, so routing stays single-sourced (`docs/adr/0014`, `feature/agent-team`).

### connecting: How modules connect

- `paths-outside-apps`: What is part of the product and is no app, the project lists in `project.extra_paths`. The composing skill writes from that list, on every run, one sentence per path, the path as written, saying it follows the conventions of the neighbouring code, as an app with no module of its own does. No list, no sentence. A value that is no list of paths inside the project is warned about.
- `documentation-and-data`: Modules connect to each other through documentation and data, never through a lookup that hides who answered.
- `claude-md-table`: The `CLAUDE.md` table is what an agent needs before it knows what it is doing: which modules are plugged in, and the one sentence about each that saves opening it. It is written once, at composition time, and read as ordinary project context.
- `directive-table-later`: The directive table is what an agent needs once the task is known: for this register, in this project, which fragments to open and which are required. It is computed when asked, because the `CLAUDE.md` table cannot carry it without becoming the document nobody reads (`docs/adr/0020`).
- `no-capability-registry`: Refused: a capability registry, each module declaring verbs that a core resolves to whichever module is plugged in. Its cost is an agent holding in mind an indirection for something it cannot see. Here every contributing module and every file path is printed, and no verb resolves to a module, because nothing selects a provider.

## Data

### words: The words used

- `slot`: "Slot" names the question a project answers when composing, one at a time: "which module fills this need". It survives as the human-facing composer's word and is not the mechanism's unit: nothing in the configuration or the tooling is keyed by slot.
- `register`: "Register" names an extension point: what a main skill opens, what a module contributes to, and the argument the kernel's tool takes. It is not a "slot": a slot has one answer, a register has as many as the project runs. It is not a "hook" either: that word belongs to the harness and names something that executes.
- `directive`: "Directive" names one row of the table: one principle, method, refusal or reference, with the fragment that states it.
- `fragment`: "Fragment" names the file the directive points at: one scope, one purpose, so the same file can be contributed to several registers with a different obligation each time.
- `extension-is-not-coverage`: "Extension" is not a coverage word. A module contributes to a register exactly when it declared something for it, which is declaration; a report that counted contributions would be counting declarations with a new name on them.
- `no-area`: "Area" is a synonym for none of these: it reads as a section heading and loses what "slot" and "register" carry, a question or an extension point that exists whether or not anything currently answers it.

## Technical

### connecting

- `lives-in-the-kernel`: The mechanism lives in `scrumia-core` (`plugins/scrumia-core/`): it reads `.scrumia/config.yaml`, writes the composition table into `CLAUDE.md`, renders a register's directives through the `scrumia-extends` name it publishes, and prints the composition through `plugins/scrumia-core/scripts/compose-status.sh`. Each module declares what it opens, contributes and consumes in its own `registers.json`, `extends.json` and `dependencies.jsonl`. `docs/adr/0020` states the decision and what it rejected.

## Criteria

- `third-party-plugs-in` (nominal) [AC-15, BR-5] proves `one-repo-one-marketplace`, `constraint/pluggable-module.three-things`, `mechanism/directive-table.open-vocabulary`: Given no ScrumIA-authored module answers a project's need, when a project or a third party writes that module, then it ships from its own repository, declared in `marketplace.json` through a `github`, `git-subdir`, `npm` or `archive` source instead of a relative path; it may open a register no ScrumIA module had; and it needs only the three things any module owes (a `SKILL.md`, never assuming another module is present, every reference resolving inside itself) to be composable. The extension data files are a separate list: a module that ships none is composable and contributes nothing. Test: none automated. Checked by reading what a third-party module had to provide to be composed.
- `role-found-through-one-list` (nominal) [AC-16] proves `role-ships-with-its-capability`: Given a module providing a capability and shipping the standing role that guards it, whose definition lives in that module rather than in the team module's agents directory, when the composition is read to find out which roles are active, then the role appears in the single `settings.team.roles` list, carrying a `from:` naming its provider, and routing needs no knowledge of where the definition lives. Test: none automated. Checked by reading `settings.team.roles` in a project that runs such a module.
- `paths-outside-apps-are-declared` (limit) proves `paths-outside-apps`: Given a project that lists `docs` and `prompts` in `project.extra_paths`, and one with no list, when each is composed again, then the first one's `CLAUDE.md` holds one sentence for each of the two paths under its apps table, each with the path as written and the same convention as an app with no module, and the second's holds none. Test: none automated for the sentences, written by an agent: checked by reading them. `what_is_no_app_is_listed_when_the_project_says_so` proves the list is read.

## Assessment

- `personal-data` (irrelevant): Nothing about a person is kept: it only handles module files and project settings.
- `accessibility` (irrelevant): It has no screen, as `no-interface` says: the site pages that show it have their own specs.
- `performance` (irrelevant): It reads a few small files on the machine, so nobody waits for them.
