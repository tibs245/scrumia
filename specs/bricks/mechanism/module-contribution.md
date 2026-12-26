# What an installed module adds to the specs and the studio

- icon: gift

## Why

- `serves`: A person or agent whose project runs a module: the spec pieces, links and screens it knows about come with it, with nothing to copy or compile, and no unknown code running in the studio.
- `origin`: The owner asked that extensions be settings of parts the studio already has, and that the whole stay simple. `specs/decisions/who-adds-a-part-to-the-studio.md`

## Rules

- `parts-ship-with-the-studio`: What needs code is part of the studio and does nothing until something asks for it. A module never brings code to the window, and nobody compiles anything to add one: a part that is missing is added to the studio, for every module.
- `a-module-configures`: A module names the parts it wants and gives their settings. The project asks for the same parts in the same way for itself, and what it asks comes first.
- `bricks`: A module may ship constraints, data and mechanisms, never a feature: what the product does is the project's to say. A project includes them by name, prefixed by the module, like its own. The text is read from the installed version each time and nothing is copied, so a project follows the version it installs.
- `changed-at-its-source`: A brick of a module is not the project's to change: a proposal that rewords one is refused, and its page says which module it comes with.
- `offered-then-shown`: The command line offers every brick of the installed modules to whoever writes; the screens show only those the project includes.
- `data-only`: What a module ships for the specs and the studio is read, never run. Trust in the marketplace covers what a module says, not what it could do on the machine. Two commands are run all the same, by name, and no other: `scrumia-extends`, and the tracker module's `scrumia-board` when the person opens the tickets.
- `nothing-when-absent`: Without the module, none of its bricks, links or screens exist.

## Data

- `files`: At the root of the module, `studio.json`, an object whose keys are parts, and `bricks/<constraint|data|mechanism>/<name>.md`, with their summaries under `summaries/<language>/` in the same layout. For the project, `settings.studio`. The parts today are `links`, `tickets` and `documentation`.
- `look`: Beside its parts, a module gives its `look`: an `icon` of the studio's family and a `colour`. They tell its rules, its guides and its links from the project's. Without it, the module shows a plain brick in grey.

## Technical

- `same-answer-as-the-agents`: The modules and the settings are asked of `scrumia-extends`, the command agents use, so the two never disagree. A window opened by a person has no plugin on its `PATH`: it asks `claude plugin list` where they are. The window asks again when the configuration of the project moves, or when it is opened again.

## Criteria

- `absent-leaves-no-trace` (limit): Given a project that runs no module and names nothing itself, when it is opened, then nothing is asked of any tool and no part shows. Test: `a_project_without_modules_is_asked_nothing`.
- `unknown-part-is-said` (limit): Given a module that asks for a part this studio does not have, when the project opens, then the studio names the module and the part, and shows everything else. Test: `studio/tests/window.js`.
- `not-installed-is-said` (limit): Given a module the project declares and this machine lacks, when the project opens, then the studio names it once; a feature that includes one of its bricks is an error of the check. Test: `studio/tests/window.js`, `a_missing_module_is_named_and_its_bricks_are_not_the_projects_to_change`.
- `included-by-name` (nominal): Given a project that runs a module shipping a brick, when a feature includes that brick, then its text is read from the module and weighed with the feature. Test: `a_brick_of_a_module_is_included_by_name_and_weighed`.
- `look-that-cannot-be-drawn-is-said` (limit): Given a module whose look names an unknown icon or colour, when the project opens, then the studio names the module and shows it in grey. Test: `a_module_gives_its_look`.
