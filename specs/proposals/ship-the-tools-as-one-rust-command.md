# Ship the tools as one Rust command shared with the studio

- state: next
- reason: The tools the modules run need bash, jq, a YAML reader and, for two of them, Python, which is a burden on Windows. The studio runs the same scripts and ships its own jq. The specs engine is already Rust, shared with the studio and released for three systems. Asked by the person on 2026-12-29, as an evolution to prepare and chain after the fix of module discovery. Decided by the person the same day, after a review of the design: the scripts are replaced without a fallback, another author's tracker answers from the start, Linux on ARM gets the command, and the small scripts are ported too.
- touches: mechanism/module-check
- touches: mechanism/find-a-module
- touches: constraint/pluggable-module
- touches: feature/studio-machine
- touches: feature/release-versioning
- other-words: Could the modules work without Python, bash or jq on the machine?
- other-words: Peut-on remplacer les scripts par un programme Rust unique, utilisable en ligne de commande et par le studio ?

## Changes

- create `mechanism/command-line`: The tools as one command
- add `mechanism/command-line.value` in Why: For whoever runs ScrumIA, on any system: the tools work without a shell, jq, a YAML reader or Python being set up first, and the studio and the agents get the same answer from the same code.
- add `mechanism/command-line.one-binary` in Rules: The tools are one binary, `scrumia`, with one subcommand for each: one download and one version for each system.
- add `mechanism/command-line.commands-by-need` in Rules: Commands are named after what one wants to do, never after the module that does it: `rules`, `modules`, `settings`, `check`, `status`, `doctor`, `spec`, `ticket`, `module check`, `code`. The person and the agent learn one name, `scrumia`. What to do next stays a skill, which judges.
- add `mechanism/command-line.help-at-every-level` in Rules: The command and each of its subcommands say in a few lines what they do and what comes under them, so that an agent finds its way without having been told the names.
- add `mechanism/command-line.readable-by-an-agent` in Rules: Every command that answers takes `--json`, its exit codes keep their meaning from one version to the next, and an error says what to run next.
- add `mechanism/command-line.one-check` in Rules: One command runs every check the composition has, before a push.
- add `mechanism/command-line.says-why` in Rules: One command diagnoses the installation: what is missing or not found, why, and how to repair it.
- add `mechanism/command-line.through-the-composed-module` in Rules: A command that depends on a module goes through the one the project composed: a ticket command supposes no tracker. With no module to answer, it fails and says so.
- add `mechanism/command-line.a-tracker-declares-its-command` in Rules: A tracker module, of any author, declares the published name that answers `scrumia ticket`, its verbs and the shape of its answers being those of the tracker contract. The command runs the name declared by the module the composition names; two that answer are a conflict, and none is picked.
- add `mechanism/command-line.a-library-for-each-domain` in Rules: Each domain is a Rust library of its own, holding its logic. The command line only reads its arguments and prints, and the studio calls the library, never a script.
- add `mechanism/command-line.names-are-kept` in Rules: The names the modules publish under `bin/` are kept and run the binary, with the same arguments, output and exit codes, and each tells the binary which module it was called from. `scrumia-spec` stays a second name of `scrumia spec` for two releases.
- add `mechanism/command-line.missing-binary-is-said` in Rules: The binary is required. A published name that finds none says how to install it, with one documented command for each system, and downloads nothing on its own.
- add `mechanism/command-line.version-is-checked` in Rules: A published name passes the oldest version its module accepts; an older binary refuses, with the way to update it.
- add `mechanism/command-line.published-for-each-system` in Rules: A release publishes the command for Linux on x64 and ARM, macOS and Windows. The studio window is not published for Linux on ARM.
- add `mechanism/command-line.released-with-the-binary` in Rules: A module that needs the binary reaches the main branch, which projects update from, only with a published release that holds that binary.
- add `mechanism/command-line.found-outside-a-session` in Rules: The command finds the published modules without a session having put anything on `PATH`.
- add `mechanism/command-line.one-tool-at-a-time` in Rules: A tool is ported one at a time and its script is removed by its port, with no copy kept as a fallback.
- add `mechanism/command-line.small-scripts-too` in Rules: Hooks, detectors and every other script a module ships are ported as well, and no skill pipes to `jq`.
- add `mechanism/command-line.same-answer` in Criteria (nominal): Given a ported tool, when its tests run against the script and then against the binary, then every assertion on output, files and exit code gives the same result; only how the tool is started may change, and an assertion removed is named with its reason.
- add `mechanism/command-line.nothing-else-installed` in Criteria (nominal): Given a system with the binary and Git alone, when a ported tool is run, then it answers.
- add `mechanism/command-line.found-from-the-help` in Criteria (nominal): Given the help of the command and of each subcommand, when it is read, then every command appears in its parent's help with one line and one example.
- add `mechanism/command-line.no-module-answers` in Criteria (limit): Given a project with no tracker module, when a ticket command is run, then it fails and says that the project has no tracker.
- add `mechanism/command-line.other-tracker` in Criteria (nominal): Given a composition whose tracker is a module of another author that declares its command, when `scrumia ticket` reads a ticket, then that module answers.
- add `mechanism/command-line.same-outside-a-session` in Criteria (limit): Given a terminal with nothing from a session on `PATH`, when `scrumia rules implement` runs, then it lists the same directives as in a session.
- add `mechanism/command-line.binary-absent` in Criteria (limit): Given no binary on the machine, when a published name is run, then it exits with a failure, says how to install it and downloads nothing.
- change `constraint/pluggable-module.running-a-name-is-not-resolving` @29811ef3: Running a published name is not the dynamic resolution `docs/adr/0009` rejected: the name is written down, constant and greppable, which a relative path is not. One exception, `scrumia ticket`: it runs the name declared by the tracker module the composition names, which is read from what the project wrote and never guessed.
- change `feature/studio-machine.reader-of-its-own` @7c16fb64: The packed studio calls the libraries of the tools and brings no `jq` of its own.
- change `constraint/pluggable-module.reaches-another-by-name` @9e9d5c7f: Given two modules that need to interoperate, for example the tracker's ticket skill reading the specs module's acceptance-file vocabulary, when one module's skill reaches a capability the other provides, then it names the other module in its own prose, in a form the harness resolves, never a relative path, and there is no runtime call, verb, or registry that resolves the name to a module on the agent's behalf, except `scrumia ticket`, as `running-a-name-is-not-resolving` says. Test: none automated. Checked by reading the skill's prose.
- change `feature/release-versioning.studio-packaged-on-three-systems` @2e1878e2: A tag `v<version>` packages the studio for Linux, macOS and Windows, and the `scrumia` command for these and for Linux on ARM, with `scrumia-spec` as its second name, with the sums that verify them. A tag that is not the version of the studio builds nothing.
- change `mechanism/module-check.reached-in-ci` @ffd08aad: `tools/validate.py`, its only named consumer, runs in CI, where no harness puts a plugin's `bin/` on `PATH`. CI builds the binary first, and the gate runs the published name by its path in this repository, never by a bare name.
