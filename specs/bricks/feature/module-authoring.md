# Module authoring

- icon: pencil-ruler
- area: Modules
- uses: constraint/one-module-standard
- uses: constraint/absence-is-a-statement
- uses: constraint/no-secret-in-what-is-shared
- uses: data/module-location
- uses: data/local-material
- uses: data/module-manifest
- implemented: plugins/scrumia-core, tools
- impact: 2
- usage: 1

## Why

- `value`: For someone who has a procedure, a standing rule or a capability worth running in more than one place and no stated way to make it a module: one guided pass from nothing to a module that already meets the anatomy standard, the same pass for changing one, and a promotion that moves a module without rewriting it. Otherwise one forks the marketplace or improvises, and an improvised module is one nothing will ever check.
- `measure`: The count of findings the anatomy checker returns on a module this pass produced, expected to be zero, and the count of files a promotion rewrites, expected to be none.

## Scope

- `states-none-of-the-standard` (out): What a well-formed module contains is `feature/module-anatomy`'s, and how a module outside a marketplace is found is `feature/local-extension`'s. The pass works against them and restates neither.
- `who-checks-the-manifest` (out) [BR-8]: The procedural check enforces that a manifest's fields are the plugin schema's; the audit verifies that a publication it names exists. Both are `feature/module-anatomy`'s.
- `no-mechanics-here` (out): The checker is `mechanism/module-check`, and the resolution of a module outside the marketplace `mechanism/find-a-module`.
- `slot-defined-elsewhere` (out): What a slot is belongs to `feature/modular-composition`.

## Rules

### guided-pass: The guided steps

- `the-pass`: The guided sequence that produces or changes a module is a pass, not a template expansion: it asks, it refuses, and it can end having created nothing.
- `clean-on-the-first-check` [BR-1]: What the pass produces meets the anatomy standard on its first check. A pass whose output has findings did not finish: no scaffold to be completed.
- `editing-is-the-same-pass` [BR-4] answers `maintainability`: Editing a module runs the same pass and the same check as creating one. There is no lighter path: an edit that skips the check is how a module that passed once stops passing unnoticed. It first reports the findings the module already carried, apart from those the change introduces.
- `names-the-commit-signal` [BR-5]: An edit also answers what the change costs a project that already adopted the module: the pass names the type and scope the commit carries, and stops. The level is derived from them by `feature/release-versioning` and never announced here; below `1.0.0` "minor" names two different things at once.

### no-module: When nothing is created

- `below-the-threshold` [BR-6]: No module is created for a need below the threshold: one standing rule, and any need of fewer than three distinct concerns, two being the commonest. A concern is distinct when it could change, or be left out, without the others. The pass names the shape of local material that fits, chosen through `feature/knowledge-placement`'s tree, and creates nothing. A module built below it is a wrapper installed, versioned and maintained for the ceremony of being one.
- `enumerates-no-destination` [BR-6] answers `duplication`: The pass lists neither the shapes nor the destinations of the tree itself: it is sent to them, because a list copied into it is the one that drifts.
- `no-slot-for-a-module` [BR-7]: A new slot is not invented to hold a new module. It is justified only when a real project would fill it differently; otherwise the need is one more capability in an existing module, or a module filling no slot, which is accepted and is what `scrumia-core` and `scrumia-rules` do.
- `refusals-not-guidance` [BR-6, BR-7]: `below-the-threshold` and `no-slot-for-a-module` are refusals, not advice: an agent runs the pass, and an agent asked to create a module will create one.

### location: Where a module starts

- `created-where-first-used` [BR-2]: A module is created in the location matching the reach of the need it answers, by default the narrowest that covers it, and moves only once the need turns out to be somewhere else too. The pass states the reach it inferred, so the person can contradict it.
- `not-the-marketplace-first` [BR-2]: A module published before its second use has adopters before it has evidence, and every correction then costs a bump and a window. Starting inside the project costs nothing. Before creating anything in a marketplace, the pass states what publishing carries: a version whose bumps `feature/release-versioning` governs, and a deprecation window before a renamed thing disappears.

### moving: Moving a module

- `promotion-moves-never-reshapes` [BR-3] answers `maintainability`: Promotion, a change of location toward wider reach, changes where the module sits and what declares it, and rewrites no file it contains. It is not a release nor a version bump; either may follow it.
- `the-manifest-does-not-move` [BR-3]: The module's own manifest is a file it contains, never a declaration: promotion leaves it byte-identical, its version included. The marketplace's entry is written from the module's manifest; the manifest is never edited to agree with it.
- `honest-from-creation` [BR-3, BR-8]: A module created inside a project carries the manifest it would carry anywhere, minus only the fields that would be false there. Promotion does not fill them in on the way out, however natural the moment looks: that is an edit, and an edit is not a move.
- `demotion` [BR-3]: A module that turned out to serve one project moves back in: the same move in the other direction, with no extra ceremony. The projects that had adopted it are told through the mechanism `feature/release-versioning` owns. Where that states nothing for the case, naming the gap is the answer and no mechanism is invented to fill it.

### taken-name: When the name is taken

- `no-promotion-onto-a-name-in-use` [BR-9]: A promotion whose destination already carries a module of that name is refused before any file moves or any declaration is rekeyed.
- `refusal-names-the-collision` [BR-9] answers `errors`: That refusal names the colliding module's qualified key (`<source>:<name>`), the source it is registered under, and the `bin/` published names each module declares, qualified by source, that would resolve to the shadow rather than to the existing module, as `feature/modular-composition` asks.
- `two-ways-out` [BR-9] answers `errors`: After that refusal two paths conform: rename first, with the window `feature/release-versioning` counts for a renamed published name, or pick a different destination.
- `carried-at-the-moment-of-the-move` [BR-9]: The refusal depends on the destination carrying the name when the move is made, not on the name having been used there before: a module properly withdrawn under `feature/release-versioning`'s window is no longer carried and blocks nothing.

## Technical

### guided-pass

- `a-skill`: The pass is a skill of `scrumia-core`, `scrumia-author`.

## Criteria

- `first-run-clean` (nominal) [AC-1, BR-1] proves `clean-on-the-first-check`: Given a need with at least three distinct concerns and no module answering it, when the pass runs to completion, then the anatomy checker accepts the module with no finding, nothing being edited between the pass ending and the check running. Test: `tools/test_module_authoring.py` > AC-1 (on a module built as the pass orders it, not on a run of the pass).
- `this-projects-need` (nominal) [AC-2, BR-2] proves `created-where-first-used`: Given a need stated as this project's alone, when the pass decides where the module goes, then it is created inside the project, and the pass states the reach it inferred so the person can contradict it. Test: `tools/test_module_authoring.py` > AC-2 (the wording of the pass).
- `one-persons-need` (nominal) [AC-2, BR-2] proves `created-where-first-used`, `data/module-location.shared-checkout`: Given a need stated as this person's across their projects, when the pass runs, then the module is created in the shared checkout, reached through the resolution `feature/local-extension` owns, not through a path the pass names itself. Test: `tools/test_module_authoring.py` > AC-2 (the wording of the pass).
- `anyones-need` (nominal) [AC-2, BR-2] proves `not-the-marketplace-first`: Given a need stated as anyone's who runs ScrumIA, when the pass runs, then a marketplace is the location, and before creating anything the pass states the two obligations publishing carries: a version whose bumps `feature/release-versioning` governs, and a deprecation window before a renamed thing disappears. Test: `tools/test_module_authoring.py` > AC-2 (the wording of the pass).
- `promotion-is-byte-identical` (nominal) [AC-3, BR-3] proves `promotion-moves-never-reshapes`, `the-manifest-does-not-move`: Given a module created inside a project and since used by a second one, when it is promoted to a shared location, then only its location and the declarations naming it change, every file it ships is byte-identical, `.claude-plugin/plugin.json` first of all (a promotion that fills in a homepage or a repository fails here), and the checker's verdict is the same after as before. Test: `tools/test_module_authoring.py` > AC-3.
- `demotion-invents-nothing` (limit) [AC-4, BR-3] proves `demotion`: Given a published module that turns out to serve one project, when it is moved back into it, then no file is rewritten and the adopting projects are told through `feature/release-versioning`'s mechanism, not through anything this pass invents. A run that opens an issue on an adopting project, messages anyone or adds a field to the manifest saying where the module went fails, even though the projects were in some sense told. Test: `tools/test_module_authoring.py` > AC-4 (the move is performed; the refusals are the wording of the pass).
- `edit-introducing-a-finding` (nominal) [AC-5, BR-4] proves `editing-is-the-same-pass`: Given a module that passes the checker, when any change is made through the pass, then the checker runs on the result and a change that introduces a finding is reported before the pass reports success. Test: `tools/test_module_authoring.py` > AC-5 (the check on an edited module; the order is the wording of the pass).
- `findings-already-there` (limit) [AC-5, BR-4] proves `editing-is-the-same-pass`: Given a module that already has findings, when the pass opens it for editing, then those are surfaced first, and not silently inherited as though the pass had produced them. Test: `tools/test_module_authoring.py` > AC-5 (that a run taken first tells them apart; the order is the wording of the pass).
- `type-and-scope-no-level` (nominal) [AC-6, BR-5] proves `names-the-commit-signal`: Given a change to what one of a module's skills instructs an agent to do, when the pass reports it, then it names the type and scope the commit will carry, points at `feature/release-versioning` for what follows, and states no level, neither "minor" nor "major". Test: `tools/test_module_authoring.py` > AC-6 (the wording of the pass).
- `one-rule-is-not-a-module` (nominal) [AC-7, BR-6] proves `below-the-threshold`, `enumerates-no-destination`: Given a need that amounts to one standing rule, when the pass is asked for a module, then none is created, and the pass names the destination that fits, taken from the shapes of local material and chosen through `feature/knowledge-placement`'s tree, enumerating neither itself. Test: `tools/test_module_authoring.py` > AC-7 (the wording of the pass).
- `two-concerns-are-not-a-module` (limit) [AC-7, BR-6] proves `below-the-threshold`: Given two concerns, or a single procedure no register asks for, when the pass runs, then no module is created either, and the same tree names the destination. Test: `tools/test_module_authoring.py` > AC-7 (the wording of the pass).
- `slot-refused` (nominal) [AC-8, BR-7] proves `no-slot-for-a-module`: Given a proposed module described as needing a slot of its own, when the pass cannot state a real project that would fill that slot with a different module, then the slot is refused and the pass offers one more capability in an existing module, or a module filling no slot, instead of creating the slot and noting the doubt. Test: `tools/test_module_authoring.py` > AC-8 (the wording of the pass).
- `three-absences` (nominal) [AC-9, BR-8] proves `constraint/absence-is-a-statement.absent-not-filled`: Given a module that opens and extends no register, reads no setting and publishes no name on `PATH`, when the pass produces it, then it has no `registers.json`, no `extends.json`, no settings section in its README and no name under `bin/`, only the `.gitkeep` that keeps the folder, and no file it did write holds an empty heading or a marker to fill in later. It may still ship a `dependencies.jsonl`: what a module runs is another question. Whether an absence is true is read, by the audit. Test: `tools/test_module_authoring.py` > AC-9 (on a module built as the pass orders it, and the wording of the pass).
- `created-nothing-is-a-result` (limit) [AC-10, BR-6] proves `the-pass`: Given any input, when the pass concludes that no module is warranted, then it reports what it concluded and why, leaves the working tree unchanged, and this is reported as a completed pass, not a failure. Test: `tools/test_module_authoring.py` > AC-10 (the wording of the pass).
- `shadowing-move-refused` (nominal) [AC-11, BR-9] proves `no-promotion-onto-a-name-in-use`, `refusal-names-the-collision`, `two-ways-out`: Given a module created inside a project and a marketplace that already publishes one of the same name, when the pass promotes it there, then the move is refused before any file moves or any declaration is rekeyed, naming the colliding module and its source and offering the two paths; nothing inside the module is rewritten and no marketplace entry is added. `tools/validate.py` would have refused the result. Test: `tools/test_module_authoring.py` > AC-11 (the wording of the pass: no promotion is attempted, and the gate's refusal is not run).
- `swap-refused` (limit) [AC-11, BR-9] proves `carried-at-the-moment-of-the-move`: Given a destination whose module of that name is being withdrawn at the same release, the move being staged as a coordinated rename, when the pass runs, then the move is refused unless the rename's first release is produced in the destination first, so the old spelling is deprecated under the two-release window of `feature/release-versioning`. Test: `tools/test_module_authoring.py` > AC-11 (the wording of the pass).

## Assessment

- `personal-data` (irrelevant): Only an author's name may sit in a module file, when the module chooses to give one.
- `accessibility` (irrelevant): It has no screen of its own: what it prints is plain text in the person's own tool.
- `observability` (irrelevant): The pass runs with the person there, who sees at once what it refuses or reports.
- `performance` (irrelevant): One module is made at a time, with a person answering, so no time limit matters.
