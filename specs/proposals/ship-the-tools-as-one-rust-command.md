# Ship the tools as one Rust command shared with the studio

- state: next
- reason: The tools the modules run need bash, jq, a YAML reader and, for two of them, Python, which is a burden on Windows. The studio runs the same scripts and ships its own jq. The specs engine is already Rust, shared with the studio and released for three systems. Asked by the person on 2026-12-29, as an evolution to prepare and chain after the fix of module discovery.
- question: Is Linux on ARM a system to publish for?
- touches: mechanism/module-check
- touches: mechanism/find-a-module
- other-words: Could the modules work without Python, bash or jq on the machine?
- other-words: Peut-on remplacer les scripts par un programme Rust unique, utilisable en ligne de commande et par le studio ?

## Changes

- create `mechanism/command-line`: The tools as one command
- add `mechanism/command-line.value` in Why: For whoever runs ScrumIA, on any system: the tools work without a shell, jq, a YAML reader or Python being set up first, and the studio and the agents get the same answer from the same code.
- add `mechanism/command-line.one-binary` in Rules: The tools are one binary, `scrumia`, with one subcommand for each: one download and one version for each system.
- add `mechanism/command-line.commands-by-need` in Rules: Commands are named after what one wants to do, never after the module that does it: what to do next, which rules apply to some code, find a spec, check, diagnose, handle a ticket. The person and the agent learn one name, `scrumia`.
- add `mechanism/command-line.help-at-every-level` in Rules: The command and each of its subcommands say in a few lines what they do and what comes under them, so that an agent finds its way without having been told the names.
- add `mechanism/command-line.readable-by-an-agent` in Rules: Every command that answers takes `--json`, its exit codes keep their meaning from one version to the next, and an error says what to run next.
- add `mechanism/command-line.one-check` in Rules: One command runs every check the composition has, before a push.
- add `mechanism/command-line.says-why` in Rules: One command diagnoses the installation: what is missing or not found, why, and how to repair it.
- add `mechanism/command-line.through-the-composed-module` in Rules: A command that depends on a module goes through the one the project composed: a ticket command supposes no tracker. With no module to answer, it says so.
- add `mechanism/command-line.a-library-for-each-domain` in Rules: Each domain is a Rust library of its own, holding its logic. The command line only reads its arguments and prints, and the studio calls the library, never a script.
- add `mechanism/command-line.names-are-kept` in Rules: The names the modules publish under `bin/` are kept and run the binary, with the same arguments, output and exit codes, so no skill changes.
- add `mechanism/command-line.missing-binary-is-said` in Rules: A published name that finds no binary says how to install it. It downloads nothing on its own.
- add `mechanism/command-line.version-is-checked` in Rules: A module says the oldest binary it works with, and an older one is refused with the way to update it.
- add `mechanism/command-line.published-for-each-system` in Rules: A release publishes the binary for Linux, macOS and Windows.
- add `mechanism/command-line.one-tool-at-a-time` in Rules: A tool is replaced one at a time. The script it replaces is removed only once the same tests pass on the binary.
- add `mechanism/command-line.same-answer` in Criteria (nominal): Given a tool that was ported, when its existing tests run against the binary, then they pass unchanged.
- add `mechanism/command-line.nothing-else-installed` in Criteria (nominal): Given a system with the binary and Git alone, when a ported tool is run, then it answers.
- add `mechanism/command-line.found-from-the-help` in Criteria (nominal): Given an agent that knows only the name `scrumia`, when it reads the help, then it reaches the command for its need and how to call it.
- add `mechanism/command-line.no-module-answers` in Criteria (limit): Given a project with no tracker module, when a ticket command is run, then it fails and says that the project has no tracker.
- add `mechanism/command-line.binary-absent` in Criteria (limit): Given no binary on the machine, when a published name is run, then it exits with a failure, says how to install it and downloads nothing.
