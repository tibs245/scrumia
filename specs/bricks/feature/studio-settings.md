# The studio: the settings of a project

- icon: settings
- area: Specs and studio
- reached: anywhere
- sketch: sketches/studio-settings.html
- sizes: half, computer
- uses: mechanism/module-contribution
- implemented: studio
- impact: 3
- usage: 2

## Why

- `value`: For whoever runs a project without knowing its files: they see which modules work on which folder, add one, set it up, and find the command they need, all in one place.
- `measure`: Not instrumented today; read by asking whether they still open the configuration by hand to add a module.

## Scope

- `official-ones-only` (out): Only the modules of ScrumIA are added and set up here; those of any marketplace are updated. Another one is shown where it is declared, and changed in the file.

## Rules

### modules: Adding a module

- `installs-then-writes` answers `reliability`, `errors`: Adding a module installs it on this machine, for this project, then writes its line in the configuration. `scrumia-core`, without which the agents are given nothing of a module, comes with the first one. When the installation fails nothing is written, and what Claude Code answered is shown.
- `missing-ones-in-one-click` answers `errors`: The modules this machine lacks are told together, here and in what waits for the person, with one button that installs all those of ScrumIA. The configuration, which names them already, does not move. One that fails keeps no other from coming, and is named.
- `command-told-with-them` answers `errors`: When the command `scrumia` is missing too, or too old, the same place says that the agents need it to read these modules, with what to type to have it (`feature/studio-machine.the-one-the-agents-need`).
- `without-the-button`: The same place gives the commands to type, and a prompt that has an agent do it. For a module of another marketplace only the prompt is there, and it asks before it adds that marketplace.
- `one-line-at-a-time` answers `errors`: A change touches the lines it concerns and no other: comments, order and spacing stay. A configuration written in a way the studio does not understand is refused and left as it is.
- `nothing-is-sent`: What is changed stays in the files of the project until the person shares it.

### versions: Versions and updates

- `version-and-later-one` answers `observability`: Each module says its version, and the later one its marketplace offers. One that states no version is told by the commit it was read from. An older one is never offered.
- `looked-for-on-demand`: Later versions are looked for when the person asks. The screen says the day of the last time, by the studio or by Claude Code. Looking installs nothing.
- `updated-by-a-person` answers `security`: Nothing is updated without a click, on one module or on all that are late. An update never raises the trust: from a marketplace to read, the module then waits until what changed was read.
- `one-failure-stops-no-other` answers `errors`: When several are updated and one fails, the others are, and the one that failed is named with the reason.
- `limit-before-reading` (essential) answers `security`: An update is installed before it is read. Claude Code loads by itself its skills and its hooks from the next session, read or not; only what ScrumIA hands out waits.

### setup: Setting a module up

- `only-what-a-module-names` answers `security`: A setting shows when its module names it. The other values of the configuration are never shown, neither here nor in the page that is exported.
- `usual-value-when-empty`: A setting left empty is taken out of the file, and its usual value applies.

## Screen

### setup

- `one-module-in-a-drawer`: Choosing a module opens a drawer: its settings, its commands, its pages, and the folders it works on, each to check or not.
- `names-its-file`: Each thing that is changed in its file rather than on this screen names that file.

### tabs: What the screen shows

- `four-tabs`: Installed, browse, guide, then team and languages. Each has its address.
- `installed-by-folder` answers `observability`: The modules of the whole project first, then those of each folder. Each says in one sentence what it does, and whether it is ready, late, missing from this machine, to read before agents follow it, withdrawn, in conflict, or not known when Claude Code did not answer.
- `browse-by-need`: The modules of ScrumIA grouped by what one looks for, with a search. One already there says so.
- `guide-by-step`: The steps of the work in order, each with the commands to copy, then every command grouped by what one wants to do. A step no installed module does says so and leads to the module that does.

## Technical

### modules

- `installed-by-claude-code`: `claude plugin install`, at the scope of the project: it writes `.claude/settings.json`, which the team shares.

### versions

- `updated-by-claude-code`: `claude plugin marketplace update` for the marketplaces this project uses and no other, then `claude plugin update` at the scope the module was installed in. A command a marketplace would have run is never accepted on the person's behalf.

### tabs

- `packed-with-the-studio`: What the modules of ScrumIA say of themselves is packed when the studio is built, in English and in French. Browsing asks the network for nothing.

## Criteria

- `placed-in-a-folder` (nominal) proves `installs-then-writes`, `one-line-at-a-time`: Given a module this machine lacks, when it is added to one folder, then it is installed, and the configuration gains its line in that folder and nothing else moves. Test: `studio/tests/window.js`, `a_module_is_placed_by_the_line_that_names_it_and_nothing_else_moves`.
- `all-that-is-missing` (nominal) proves `missing-ones-in-one-click`, `without-the-button`: Given a project that names three modules this machine lacks, one of which cannot be installed, when the button is pressed, then two are installed, the third is named with the reason and is the only one still told, and the configuration is as it was. Test: `studio/tests/window.js`.
- `without-the-command` (limit) proves `command-told-with-them`: Given a project that lacks modules on a machine without `scrumia`, when what waits is read, then the command is told with the modules, and its line can be copied. Test: `studio/tests/window.js`.
- `set-up-from-the-drawer` (nominal) proves `one-module-in-a-drawer`, `usual-value-when-empty`: Given an installed module with a setting, when it is changed and then emptied, then the file carries it and then no longer does. Test: `studio/tests/window.js`, `a_setting_is_written_in_its_place_and_emptied_goes_back_to_its_usual_value`.
- `failed-installation-writes-nothing` (limit) proves `installs-then-writes`: Given a module Claude Code refuses to install, when it is added, then the configuration is as it was and the reason shows. Test: `studio/tests/window.js`.
- `late-then-updated` (nominal) proves `version-and-later-one`, `looked-for-on-demand`, `updated-by-a-person`, `updated-by-claude-code`: Given a module of another marketplace, when updates are looked for and one is found, then nothing is installed until the button is pressed; the module then shows its new version, and waits with only the changed files to read. Test: `studio/tests/window.js`.
- `versions-in-order` (limit) proves `version-and-later-one`: Given 1.9.0 here, when the marketplace offers 1.10.0, then it is offered, and 1.8.0 would not be. Test: `tools/test_scrumia_extends.py` > `test_a_later_version_is_seen_in_the_marketplace`.
- `waits-and-late` (limit) proves `version-and-later-one`: Given a module that waits to be read, when a later version exists, then both are said. Test: `each_module_says_its_version_and_the_later_one`.
- `unreadable-configuration-stays` (limit) proves `one-line-at-a-time`: Given a configuration written on one line, when a module is added, then the change is refused and the file is as it was. Test: `a_file_the_studio_does_not_understand_is_left_alone`.
- `state-of-each` (limit) proves `installed-by-folder`: Given modules that are ready, late, absent and withdrawn, when the settings are read, then each says its own state. Test: `folders_say_what_runs_where_and_whether_this_machine_has_it`.
- `said-in-both-languages` (nominal) proves `packed-with-the-studio`, `mechanism/module-contribution.says-of-itself`: Given the modules of ScrumIA, when they are packed, then each says what it is for, its commands and its settings, in English and in French. Test: `every_module_of_scrumia_says_what_it_is_for_in_both_languages`.
