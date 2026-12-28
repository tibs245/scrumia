# What an installed module adds to the specs and the studio

- icon: gift
- uses: mechanism/read-a-module-first
- impact: 4
- usage: 3

## Why

- `serves`: A person or agent whose project runs a module: the spec pieces, links and screens it knows about come with it, with nothing to copy or compile, and no unknown code running in the studio.
- `origin`: The owner asked that extensions be settings of parts the studio already has, and that the whole stay simple. `specs/decisions/who-adds-a-part-to-the-studio.md`

## Rules

### bringing: What a module may bring

- `bricks` answers `duplication`: A module may ship constraints, data and mechanisms, never a feature: what the product does is the project's to say. A project includes them by name, prefixed by the module, like its own. The text is read from the installed version each time and nothing is copied, so a project follows the version it installs.
- `changed-at-its-source`: A brick of a module is not the project's to change: a proposal that rewords one is refused, and its page says which module it comes with.
- `offered-then-shown`: The command line offers every brick of the installed modules to whoever writes; the screens show only those the project includes.

### parts: Parts of the studio

- `parts-ship-with-the-studio` answers `security`: What needs code is part of the studio and does nothing until something asks for it. A module never brings code to the window, and nobody compiles anything to add one: a part that is missing is added to the studio, for every module.
- `a-module-configures`: A module names the parts it wants and gives their settings. The project asks for the same parts in the same way for itself, and what it asks comes first.
- `unknown-part-named` answers `errors`: A part that this studio does not have is named with the module that asks for it, and everything else still shows.
- `data-only` answers `security`: What a module ships for the specs and the studio is read, never run. Trust in what a module says never covers what it could do on the machine. To find, accept and install modules, the studio runs three commands, by name, and none that a module chooses: `scrumia-extends`, `scrumia-accept-module` and `claude plugin`.

### missing answers `observability`: When a module is missing

- `missing-module-names-who-loses`: A module that is not here is said in one line, with why (withdrawn by its source, not installed on this machine, in conflict, or used without being declared) and the features that lose its rules, those that reach them through another brick included. When the list of modules cannot be read, none is said to be missing.
- `missing-module-to-repair`: A missing module is to repair when a feature loses something or when its source withdrew it, and only to look at otherwise. What is to repair comes first among what waits for the person, before any decision.
- `nothing-when-absent`: Without the module, none of its bricks, links or screens exist.

## Data

### bringing

- `files` answers `contracts`: At the root of the module, `studio.json`, an object whose keys are parts, and `bricks/<constraint|data|mechanism>/<name>.md`, with their summaries under `summaries/<language>/` in the same layout. For the project, `settings.studio`. The parts today are `links`, `tickets`, `documentation` and `maturity`.
- `says-of-itself`: Beside its parts, a module may say what it is for (`about`), its commands (`commands`), the settings a person can change (`settings`), and the same in another language (`words`). A command or a setting without its sentence is said to its author, and not shown.
- `look`: Beside its parts, a module gives its `look`: an `icon` of the studio's family and a `colour`. They tell its rules, its guides and its links from the project's. Without it, the module shows a plain brick in grey. An icon or a colour the studio does not know is said, and the module shows in grey.

## Technical

### parts

- `same-answer-as-the-agents` answers `duplication`: The modules and the settings are asked of `scrumia-extends`, the command agents use, so the two never disagree. A window opened by a person has no plugin on its `PATH`: it asks `claude plugin list` where they are. The window asks again when the configuration of the project moves, or when it is opened again.

## Criteria

- `absent-leaves-no-trace` (limit) proves `nothing-when-absent`: Given a project that runs no module and names nothing itself, when it is opened, then nothing is asked of any tool and no part shows. Test: `a_project_without_modules_is_asked_nothing`.
- `unknown-part-is-said` (limit) proves `unknown-part-named`: Given a module that asks for a part this studio does not have, when the project opens, then the studio names the module and the part, and shows everything else. Test: `studio/tests/window.js`.
- `not-installed-is-said` (limit) proves `missing-module-names-who-loses`: Given a module the project declares and this machine lacks, when the project opens, then the studio names it once; a feature that includes one of its bricks is an error of the check. Test: `studio/tests/window.js`, `a_missing_module_is_named_and_its_bricks_are_not_the_projects_to_change`.
- `withdrawn-names-the-features` (nominal) proves `missing-module-names-who-loses`: Given a module its marketplace no longer publishes, and two features that use its rules, one of them through another brick, when the project opens, then the studio names the module, its source, what to do and both features. Test: `a_withdrawn_module_names_its_source_and_the_features_that_lose_its_rules`, `studio/tests/window.js`.
- `unread-list-blames-none` (limit) proves `missing-module-names-who-loses`: Given a list of modules that could not be read, when the specs are checked, then no module is said to be missing. Test: `a_list_of_modules_that_could_not_be_read_blames_none`.
- `included-by-name` (nominal) proves `bricks`: Given a project that runs a module shipping a brick, when a feature includes that brick, then its text is read from the module and weighed with the feature. Test: `a_brick_of_a_module_is_included_by_name_and_weighed`.
- `look-that-cannot-be-drawn-is-said` (limit) proves `look`: Given a module whose look names an unknown icon or colour, when the project opens, then the studio names the module and shows it in grey. Test: `a_module_gives_its_look`.

## Assessment

- `security` (treated): Five bricks reach this one, and an installed module brings text that agents read. A person reads it first, unless the project trusts its marketplace; what Claude Code loads by itself stays out of reach. Probability 2.
