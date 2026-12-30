# The tools as one command

## Why

- `value`: For whoever runs ScrumIA, on any system: the tools work without a shell, jq, a YAML reader or Python being set up first, and the studio and the agents get the same answer from the same code.

## Rules

- `one-binary`: The tools are one binary, `scrumia`, with one subcommand for each: one download and one version for each system.
- `commands-by-need`: Commands are named after what one wants to do, never after the module that does it: `rules`, `modules`, `settings`, `check`, `status`, `doctor`, `spec`, `ticket`, `module check`, `code`, `detect`; `hook` is for the hooks of the modules, not for a person. The person and the agent learn one name, `scrumia`. What to do next stays a skill, which judges.
- `help-at-every-level`: The command and each of its subcommands say in a few lines what they do and what comes under them, so that an agent finds its way without having been told the names.
- `readable-by-an-agent`: Every command that answers takes `--json`, its exit codes keep their meaning from one version to the next, and an error says what to run next.
- `one-check`: One command runs every check the composition has, before a push.
- `says-why`: One command diagnoses the installation: what is missing or not found, why, and how to repair it.
- `through-the-composed-module`: A command that depends on a module goes through the one the project composed: a ticket command supposes no tracker. With no module to answer, it fails and says so.
- `a-tracker-declares-its-command`: A tracker module, of any author, declares the published name that answers `scrumia ticket`, its verbs and the shape of its answers being those of the tracker contract. The command runs the name declared by the module the composition names; two that answer are a conflict, and none is picked.
- `a-library-for-each-domain`: Each domain is a Rust library of its own, holding its logic. The command line only reads its arguments and prints, and the studio calls the library, never a script.
- `names-are-kept`: The names the modules publish under `bin/` are kept and run the binary, with the same arguments, output and exit codes, and each tells the binary its own name and the module it was called from. `scrumia-spec` stays a second name of `scrumia spec` for two releases.
- `missing-binary-is-said`: The binary is required. A published name that finds none says how to install it, with one documented command for each system, and downloads nothing on its own.
- `version-is-checked`: A published name passes the oldest version its module accepts; an older binary refuses, with the way to update it. Known limit: the program `scrumia-spec` of a release, found on `PATH` before the module's name, answers without this check.
- `binary-found-in-order`: A published name takes the binary `SCRUMIA_BIN` points at, then the first `scrumia` on `PATH` that is not a script, then the one in Cargo's folder. A `SCRUMIA_BIN` that leads to no program is passed over, and named when nothing else is found. `SCRUMIA_SPEC_BIN` still points `scrumia-spec` at a build of its own, whose version is not checked.
- `refusals-by-exit-code`: No binary exits 127, a binary too old exits 1, and a command that does not exist exits 2.
- `hook-without-the-binary`: A hook that finds no binary, or one too old, lets the write through and says why. Without a binary it exits 0 and tells the person in the session, only in a project composed with ScrumIA and for the kind of file it looks at: a note to agent memory, or a Markdown file.
- `published-for-each-system`: A release publishes the command for Linux on x64 and ARM, macOS and Windows. The studio window is not published for Linux on ARM.
- `released-with-the-binary`: A module that needs the binary reaches the main branch, which projects update from, only with a published release that holds that binary.
- `found-outside-a-session`: The command finds the published modules without a session having put anything on `PATH`.
- `one-tool-at-a-time`: A tool is ported one at a time and its script is removed by its port, with no copy kept as a fallback.
- `small-scripts-too`: Hooks, detectors and every other script a module ships are ported as well, and no skill pipes to `jq`.

## Criteria

- `same-answer` (nominal) proves `one-tool-at-a-time`: Given a ported tool, when its tests run against the script and then against the binary, then every assertion on output, files and exit code gives the same result; only how the tool is started may change, and an assertion removed is named with its reason. Test: none automated. Each port runs the tool's existing tests both ways.
- `nothing-else-installed` (nominal) proves `small-scripts-too`: Given a system with the binary and Git alone, when a ported tool is run, then it answers. Test: `test_board.sh` > `with git and the binary alone, a state file is still refused`, for one hook. The other tools are run on a system that has nothing else.
- `found-from-the-help` (nominal) proves `help-at-every-level`: Given the help of the command and of each subcommand, when it is read, then every command appears in its parent's help with one line and one example; those under `scrumia spec` appear with their line alone. Test: `every_command_is_in_the_help_of_what_it_is_under_with_an_example`, except for `scrumia spec`, read from its help.
- `no-module-answers` (limit) proves `through-the-composed-module`: Given a project with no tracker module, when a ticket command is run, then it fails and says that the project has no tracker. Test: `without_a_tracker_every_ticket_command_says_so`.
- `other-tracker` (nominal) proves `a-tracker-declares-its-command`: Given a composition whose tracker is a module of another author that declares its command, when `scrumia ticket` reads a ticket, then that module answers. Test: none automated. Run with a second tracker.
- `same-outside-a-session` (limit) proves `found-outside-a-session`: Given a terminal with nothing from a session on `PATH`, when `scrumia rules implement` runs, then it lists the same directives as in a session. Test: `studio/composition/tests/composition.rs` > `outside_a_session_claude_code_says_where_the_modules_are`, with a stand-in for Claude Code. With the real one, compare the two listings.
- `binary-absent` (limit) proves `missing-binary-is-said`: Given no binary on the machine, when a published name is run, then it exits with a failure, says how to install it and downloads nothing. Test: `tools/test_scrumia_command.py` > `binary_absent`.
- `hook-lets-through` (limit) proves `hook-without-the-binary`: Given a project composed with ScrumIA and no binary on the machine, when an agent writes a file a hook looks at, then the write goes through and the person is told that nothing was checked and how to install the command; for any other file, or outside a composition, nothing is said; with a binary too old, the write goes through as well and the refusal says how to update. Test: `tools/test_scrumia_command.py` > `hook_without_the_binary`.
- `older-binary-refuses` (limit) proves `version-is-checked`, `refusals-by-exit-code`: Given a binary older than what a module accepts, when its published name is run, then it exits 1, names the module and both versions, and says how to update. Test: `an_older_binary_refuses_and_says_how_to_update`.
- `binary-found` (nominal) proves `binary-found-in-order`: Given a script named `scrumia` first on `PATH` and the binary behind it, when a published name is run, then the binary answers. Test: `tools/test_scrumia_command.py` > `found`.
- `spec-under-both-names` (nominal) proves `names-are-kept`: Given the same words, when `scrumia spec` and `scrumia-spec` are run, then output and exit code are the same. Test: `tools/test_scrumia_command.py` > `two_names`.
- `every-system-in-the-release` (nominal) proves `published-for-each-system`, `missing-binary-is-said`: Given the files gathered for a release, when they are compared with the systems and with the install commands of the documentation, then Linux on x64 and on ARM, macOS and Windows each have an archive, its fingerprint and one command that names it, and Linux on ARM has no window. Test: `tools/test_scrumia_command.py` > `published`, and the job `gather` of `.github/workflows/release.yml`.
