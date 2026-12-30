# From a declaration to a directory

- icon: compass
- uses: data/module-location
- impact: 3
- usage: 4

## Why

- `serves`: A person who runs published, shared or home-made modules: each name leads to the right copy on any machine, and they are told where it came from, or that it is missing or ambiguous.
- `origin`: Once a module could also sit in a shared folder or inside the project, two machines could read one list of names and run different code. `docs/adr/0021`

## Scope

- `key-grammar-elsewhere` (out): The key's grammar is `data/module-declaration`'s.
- `layers-elsewhere` (out): The layers a setting's value resolves through are `mechanism/settings-cascade`'s.
- `withdrawal-notice-elsewhere` (out): What a withdrawn module owes at its last release, and the window counted in published versions, are `mechanism/withdraw-a-published-name`'s.
- `installed-check-elsewhere` (out): Comparing what is declared with what the harness reports as installed is `mechanism/composition-report`'s.

## Rules

### finding: Where modules are looked for

- `one-pass-three-tiers` [BR-1]: Resolution looks in all three locations in one pass, every root found tagged with the tier it came from. No tier replaces another and none is searched only because another came up empty: a fallback would make the answer depend on what is missing.
- `a-stated-place-never-a-search` [BR-1]: Each tier takes one `<module>/` directory per entry and looks no deeper. A tree walked to find modules would adopt one by having it copied somewhere, the opposite of a composition that says what it runs.

### machine-paths: Paths on this machine

- `no-path-outside-the-project` [BR-6]: No versioned file names a path outside the project: it would put one machine's layout into a versioned file, the runtime resolution `docs/adr/0009-documented-composition.md` rejected. Naming nothing is refused too: two machines would give two answers and neither file would say so.
- `the-machines-half` [BR-6]: The path `shared` resolves to is `SCRUMIA_SHARED_DIR`, in `.scrumia/.env.local`; `shared:acme-conventions` is looked for at `$SCRUMIA_SHARED_DIR/acme-conventions`. The file is never committed: a repository that versions it has put back the machine path this rule removes. A clone arriving without it is the right starting state, and reports declared absences.
- `a-path-not-a-setting` [BR-6]: `.scrumia/.env.local` holds this machine's paths and says where a module is; `.scrumia/config.local.yaml` holds this machine's values and says what a module is configured with. Both are gitignored, for the same reason. `SCRUMIA_SHARED_DIR` carries no value a module reads, so it is outside the settings cascade.
- `the-environment-wins` [BR-6]: A variable already set in the environment wins over the file, so one run can be pointed at another checkout without editing a machine's state, and tests and CI need no fixture file.
- `an-empty-file-is-reported` [BR-6] answers `observability`: A `.scrumia/.env.local` that sets nothing, or names a directory that is not there, is reported. Read as an empty location it would take every `shared:` module with it, and every register would simply render shorter.
- `whoever-resolves-loads-it` [BR-6]: Every reader that turns a declaration into a location loads that file; one that skipped it would report absent a module the machine can reach.

### matching: Matching a name to a copy

- `location-in-the-key` [BR-6]: The declaration's key carries the module and its source, so no second field can disagree with it. That a module comes from a shared checkout is a fact about the project, so it is versioned; where that checkout sits is a fact about the machine, so it never is.
- `brought-modules`: Declaring a module declares the ones its manifest names in `dependencies`, from the same source and in the same scope, and so on through those they name. What the project declares itself wins: a module already declared there, or project-wide, is not brought a second time, whatever its source. That is also how a project configures one of them. A dependency on another marketplace names it by an alias only the harness knows, so it brings no declaration.
- `one-module-two-routes` [BR-7]: Two routes to the same files (a checkout linked into the project, the same directory reached twice) are one module, resolved, used, its location reported once. Identity is the physical path, every root being resolved through its links before being compared.
- `the-declaration-already-chose` [BR-7]: A copy in a location the composition does not declare is a module it does not run, not a rival. A project running a checkout of a published module says `shared:`. Someone promoting a module has both copies side by side by construction, so holding both must not be a fault.

### two-answers: When two copies answer

- `shadow` [BR-5, BR-7]: A declaration that names no location (only the retired list shape), answered by one module in each of several locations, is a shadow: the narrowest wins, is used, and is reported every time with the others and with the fix, key the declaration by source. Refusing to run one would punish a project for a grammar it is being migrated off.
- `conflict` [BR-7] answers `errors`: One declaration answered by two distinct modules in the location it names is a conflict, reported naming both directories; neither is used and nothing picks between them silently. Both may sit in one location: a fork checked out beside the module it forked. Where a shadow's narrowest location itself holds two of the answers, nothing is narrowest and it is a conflict again.
- `a-conflict-blocks-one-module` [BR-9] answers `reliability`: A conflict blocks the declaration it applies to and nothing else: that module contributes no directive to any register, everything else resolves and renders, and the conflict is named on the error stream every time it is reached. It is fatal only at the dependency check, which exits non-zero on it. If it only shortened a table, a module would be silently missing; if it stopped every skill, one ambiguity would make a project that cannot be worked in.

### broken: Gone or unreadable

- `withdrawn-declaration` [BR-10]: A declaration whose source resolves but whose module is no longer at that source is withdrawn. The dependency check names the module, the source its key states and the marketplace action, and exits non-zero. The consequence is that of an unresolvable declaration.
- `an-unreadable-configuration-stops`: A configuration that cannot be read as a composition is an error on every surface, checked where the read happens. An empty composition is legitimate and says so; a failed read that yielded one would clear every claim and meet every dependency silently.

### reports: What gets reported

- `location-is-reported` [BR-5] answers `observability`: Resolution states the location each module came from. Otherwise a local copy that diverged from a published module could be the one running with nothing saying so, and the composition would describe a module nobody executes.
- `declares-not-runs` [BR-6]: A reader that only repeats what the configuration declares resolves nothing and needs nothing, and does not phrase its output as presence: its heading says these are the modules this project declares, never the ones it runs. The table `compose-status.sh` prints is one of these.

## Contract

### reports

- `modules-surface` [BR-5]: `scrumia-extends --modules` is where the composition is reported with its locations. It gives, for each declaration, key, module, location and root when `resolved`; state `absent` and the location it would come from, none where the key states no source the grammar admits; state `shadow`, the winning location and every root; state `withdrawn`, the marketplace that no longer lists it; state `conflict`, no location and every root, because naming the narrowest of the roots it refused to pick between would read as the one it picked.
- `brought-is-shown`: A module that came with another is shown with the key that brought it, `brought_by` in JSON, and is counted apart from the declared ones.
- `register-table`: A register's table shows a resolved module's rows in scope order and a shadow's narrowest rows, the shadow named on stderr. An absent module's rows are not there; a conflict's are not there either and it is named on stderr. A table is an answer whether long or short, so none of these fails it.
- `check-surface` [BR-9]: `scrumia-extends --check` says nothing of a resolved module nor of one absent from this machine only, fails on a withdrawn one, names a shadow without counting it, and counts a conflict as an unmet dependency with a non-zero exit. Naming a shadow serves the person running it by hand: `tools/validate.py` reads that stderr only on a non-zero exit.
- `location-in-json`: A `--json` row carries `location` beside `source`: `source` is what the key says, `location` what resolution found. They agree on every resolved row and stay two facts: a source without a location is the declared absence, and a disagreement is the defect the pair exposes.
- `modules-in-json`: `--modules --json` gives one object per declaration: `key`, `module`, `source`, `scope` (`project-wide` or an app's name), `state`, `location`, and `roots`, an array because a conflict has more than one and a consumer reading a single path would silently take the first. A withdrawn one also has `marketplace`. When they are known, `version` is the one here, `available` a later one its marketplace offers, `from` the marketplace it was fetched from and `looked` the day that one was last asked; `unread` says it waits for a person.
- `no-outside-consumer-yet`: Neither JSON shape is an API contract: that is a contract between apps, and `plugins/` is not one. ScrumIA Studio does not read them: it calls the library that writes them. `tools/validate.py` reads the exit status and stderr of `--check`, and every skill reads the rendered table. A reader kept elsewhere ends that: the shape then belongs in a file that says so.

## Technical

### finding

- `marketplace-tier`: For `<owner>/<repo>`, every `…/bin` entry of `$PATH` whose parent holds `.claude-plugin/plugin.json`. With none or one there, or without one the project declares, `outside-a-session` says where they are. The harness adds only a `bin/` that exists, so every published module ships one (`feature/module-anatomy.always-a-bin-folder`).
- `outside-a-session`: Where `$PATH` leads to no module, to one alone, which a person may have put there to type its commands, or to several among which one the project runs is not, the published ones are those `claude plugin list --json` gives as enabled for this project. The list covers every project of the machine: of one module installed several times, the copy installed for the project, or for the folder nearest above it, comes before the one installed for the person. The one on `$PATH` stays, and a module of the same name from another source does not stand for the one declared. When Claude Code does not answer, the others are absent and the error stream says that it did not, and names those the project declares.
- `shared-tier`: For `shared`, `$SCRUMIA_SHARED_DIR/<module>/`. Empty means the variable is unset, the ordinary state of a fresh clone.
- `local-tier` [BR-1]: For `local`, `modules/<module>/` in the configuration's own directory. Empty means the project ships no module of its own. It is derived from the configuration's directory, not the working directory, so pointing `$SCRUMIA_CONFIG` at another project moves the local modules with it and the two cannot disagree.
- `module-dir-override`: `$SCRUMIA_MODULE_DIR` replaces both with a directory of checkouts, because CI and this repository run with no harness. It overrides the marketplace tier only, is credited to it, and says nothing about `shared` or `local`.
- `no-new-dependency`: Resolution lists directories and follows links, and nothing has to be installed for it. `claude` is asked where `outside-a-session` says, and `git` for the commit of a module that states no version; without them that answer alone is missing.
- `limit-ci`: Known limit: CI exercises `$SCRUMIA_MODULE_DIR`, a `PATH` made for the test and a stand-in for `claude`, never a real harness. The `shared` and `local` tiers are plain directories and are exercised there.

### machine-paths

- `reading-the-env-file` [BR-6] answers `security`: One `KEY=value` per line. Blank lines and lines without `=` are skipped, which is what makes a comment a comment; surrounding quotes are dropped. Nothing else is interpreted and nothing is expanded: reading a machine's file as a shell is how a configuration executes. `SCRUMIA_SHARED_DIR` is the only variable read.

### matching

- `binding`: A declaration matches a root when the names agree and the tier is the one its source names. `<owner>/<repo>:<name>` binds a marketplace root of that name whose manifest claims that repository, in `repository` or else `homepage`, normalised to `<owner>/<repo>`; `shared:<name>` and `local:<name>` bind that name in their own tier; a bare name from the retired `extends:` list binds it in any tier, since it carries no location. A `local:` key never binds a marketplace module: it would be reported from a location it did not come from.
- `five-outcomes`: One per declaration. One root bound: `resolved`, its directives render and its location is reported. None: `absent`, a declared absence, named with its location, nothing fails; `withdrawn` instead, once every marketplace this machine knows for its source lists other modules but not this one. Several, each in a different tier, from a key naming none: `shadow`. Several otherwise: `conflict`.
- `three-sets-of-roots`: Discovery yields every root; binding yields those the declarations chose, and most of the tool reads that one. Three checks ask about identity (which module opens a register, which publishes a name, whether two opened the same one) and read a third: discovery collapsed by name, preferring the root a declaration bound. On raw discovery they would fail `--check` when a checkout sits beside its published copy; on the bound set alone they would stop covering every installed module, which makes `--check` a repository-wide gate here.
- `limit-no-command-outside-a-marketplace`: Known limit: a module resolved `local` or `shared` cannot publish a command, since the harness puts only an enabled marketplace plugin's `bin/` on `PATH`; yet `--check` reports the dependency met, accepting a name any discovered module publishes, a leniency written for `$SCRUMIA_MODULE_DIR`. So moving between locations is free for a module that ships data, not yet for one that ships a command. Ends when `--check` distinguishes the tiers and the promotion pass says so.

### two-answers

- `rank-is-written` [BR-5]: The rank `local`, `shared`, `marketplace` is written in the code, not inherited from the order tiers are discovered in: it is the reason given to a person for which copy runs, and must not move when someone reorders the discovery.
- `limit-two-keys-one-root`: Known limit: a conflict is detected between roots, never between two keys naming one root. A project declaring `shared:x` and `local:x` where both are the same directory gets that module's directives twice in one table, unreported; promotion makes it reachable by accident. Ends with a duplicate check across declarations.

### broken

- `withdrawn-read-from-the-source`: What a source still publishes is read from its marketplace manifest, as the machine last fetched it. With no manifest at hand, the module is reported as not installed, and nothing claims it was withdrawn. A module still installed resolves, listed or not.

## Criteria

- `found-without-a-session` (limit) proves `outside-a-session`: Given a terminal with nothing from a session on `PATH`, and modules installed for this project, for another one and for the person, when a register is asked for, then the directives of those enabled here appear, each from the copy meant for this project; with no Claude Code, they are absent, nothing fails and the error stream says why. Test: `studio/composition/src/found.rs` > `without_a_session_the_copy_meant_for_this_project_is_the_one`, `studio/composition/tests/composition.rs` > `outside_a_session_claude_code_says_where_the_modules_are`.
- `a-partial-path` (limit) proves `outside-a-session`: Given two of the modules a project declares put on `PATH` by hand, when the modules are listed, then the others appear too, those that come with a declared one included; with no Claude Code, a note names those that are missing; and with all of them on `PATH`, Claude Code is not asked. Test: `studio/composition/tests/composition.rs` > `a_module_the_path_does_not_lead_to_is_looked_for_or_named`.
- `shared-checkout-reaches-the-table` (nominal) [AC-1, BR-1] proves `one-pass-three-tiers`, `shared-tier`, `no-path-outside-the-project`: Given a well-formed module in a directory of checkouts, contributing a directive to a register this composition opens, when that register's directives are asked for, then its directive appears, after exactly two steps: the checkout placed in the directory this machine names and one `shared:` key added to `modules`, with no path in a versioned file and no other per-module configuration. A published module of the same name that is not declared changes nothing. Test: `tools/test_scrumia_extends.py` > `test_ac1_ac2_each_source_resolves_from_its_own_location`, `test_ac5_identity_and_declaration_settle_the_other_two_cases`.
- `in-project-module-reaches-the-table` (nominal) [AC-2, BR-1] proves `one-pass-three-tiers`, `local-tier`: Given the same module at `.scrumia/modules/<module>/`, declared `local:`, when that register is asked for, then its directive appears identically, and nothing distinguishes it from a published module's but the location reported beside it. Test: `tools/test_scrumia_extends.py` > `test_ac1_ac2_each_source_resolves_from_its_own_location`.
- `every-module-shows-its-location` (nominal) [AC-3, BR-5] proves `location-is-reported`, `modules-surface`: Given a composition mixing published modules, one from a shared checkout and one inside the project, when `scrumia-extends --modules` runs, then each shows the location and the directory it resolved to, and none is shown without one: a module this machine cannot reach is a declared absence naming the location it would come from, never a blank. Test: `tools/test_scrumia_extends.py` > `test_ac3_resolution_states_where_each_module_came_from`.
- `brought-once-and-overridden` (limit) proves `brought-modules`: Given modules that bring each other, and one the project also declares under another source, when `scrumia-extends --modules` runs, then each is there once, and the project's own declaration is the one shown. Test: `tools/test_scrumia_extends.py` > `test_a_module_brings_the_ones_its_manifest_names`.
- `two-modules-one-key` (limit) [AC-5, BR-7, BR-9] proves `conflict`, `a-conflict-blocks-one-module`, `check-surface`: Given one declaration that a module and its fork both answer, side by side in the location its key names, when it is resolved, then the conflict names both directories, neither is used, none of that module's directives reaches a register, every other declaration resolves, and the dependency check exits non-zero, reporting it once and not once per register that module opens. Test: `tools/test_scrumia_extends.py` > `test_ac5_one_declaration_two_modules_is_a_conflict` (partial: its composition declares nothing else, so the other declarations resolving is not asserted).
- `one-directory-two-paths` (limit) [AC-5, BR-7] proves `one-module-two-routes`: Given a module reachable at two paths that are the same directory, when the composition resolves it, then it is one module, used, its location reported once. Test: `tools/test_scrumia_extends.py` > `test_ac5_identity_and_declaration_settle_the_other_two_cases`.
- `checkout-beside-its-published-copy` (nominal) [AC-5, BR-7] proves `the-declaration-already-chose`: Given a published module installed and a checkout of it declared `shared:`, when the declaration is resolved, then the checkout is used, the published copy is a module this project does not run, and no conflict is reported. Test: `tools/test_scrumia_extends.py` > `test_ac5_identity_and_declaration_settle_the_other_two_cases`.
- `bare-name-shadowed` (limit) [AC-11, BR-5, BR-7] proves `shadow`, `check-surface`: Given a declaration in the retired list shape answered by a published module and a checkout of it, when it is resolved, then the narrowest is used, its directives render normally, the report names every location that answered, which one won and the fix, and the dependency check does not fail on it. Test: `tools/test_scrumia_extends.py` > `test_ac11_a_bare_name_answered_twice_is_a_shadow_not_a_conflict`.
- `no-outside-path-versioned` (nominal) [AC-9, BR-6] proves `no-path-outside-the-project`, `the-machines-half`, `location-in-the-key`: Given a project running a module from a shared checkout, when every file the repository versions is read, then the module is keyed `shared:<module>` with nothing beside it stating its location, no path outside the project appears, the path comes from `.scrumia/.env.local`, and that file is excluded from version control. Test: `tools/test_scrumia_extends.py` > `test_ac9_ac10_no_versioned_path_and_no_installation` (the exclusion).
- `env-file-as-people-write-it` (limit) [AC-9, BR-6] proves `reading-the-env-file`, `an-empty-file-is-reported`: Given `.scrumia/.env.local` with an `export` prefix, spaces around the `=`, a quoted value, a trailing space or a comment above, when resolution reads it, then the shared location resolves in every case; where it names nothing, or a directory not on this machine, that is reported. Test: `tools/test_scrumia_extends.py` > `test_env_local_is_read_or_reported_never_silently_empty`.
- `withdrawn-is-not-absent` (nominal) proves `withdrawn-declaration`, `withdrawn-read-from-the-source`: Given two declared modules this machine lacks, one that its marketplace still lists and one that it does not, when the dependency check runs, then it fails on the second alone, naming the module, its source and the marketplace; and with no listing to read, it fails on neither. Test: `tools/test_scrumia_extends.py` > `test_ac14_a_withdrawn_module_fails_the_check_and_an_absent_one_does_not`.

## Assessment

- `observability` (treated): A known limit: two keys that name one folder load a module twice, and nothing says so. Probability 2.
