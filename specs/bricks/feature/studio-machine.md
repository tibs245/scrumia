# The studio: what it does on this machine

- icon: laptop
- area: Specs and studio
- reached: anywhere
- sketch: sketches/studio-machine.html
- sizes: half, computer
- implemented: studio
- impact: 3
- usage: 2

## Why

- `value`: For whoever installs the studio: they see what it may do here, what it lacks and what to type to add it, without knowing how it is made.
- `measure`: Not instrumented today; read by counting the questions about an installation.

## Rules

### commands: The commands it uses

- `as-few-as-possible` answers `reliability`: The studio needs two commands a person installs: Git, and Claude Code for the modules. It reads and writes specs without either. What reads the settings of the modules comes with it.
- `says-what-is-missing` answers `errors`, `observability`: A command that is missing or too old is named, with what it is for and what to type to have it on this system. An action that needs it says the same, never an error of the system.
- `the-one-the-agents-need` answers `errors`: The command `scrumia` is looked at too: the studio does without it, the modules do not. Older than the studio, it is too old. A script of that name, which a module publishes to start it, does not count as the command. The line to type is the one of the installation page for this system and this processor, and a link leads to that page.
- `finds-what-a-terminal-finds` answers `reliability`: Opened with a click, the studio finds the same commands as a terminal of the person.

### github: Speaking to GitHub

- `one-key-for-github` answers `security`: The studio speaks to GitHub itself. It takes the key the person gave it, else `GH_TOKEN` or `GITHUB_TOKEN`, else the one `gh` holds, else the one git keeps. It sends it to GitHub alone, and never shows it.
- `kept-by-the-system` answers `security`, `personal-data`: A key given to the studio is tried first, then kept where the system keeps passwords, never in a file. Without such a place it is refused, and the reason is said. The person takes it back when they want.
- `rights-are-listed` answers `security`: Each right the key needs is written with its reason, and the page of GitHub opens with them already chosen.
- `another-server` (limit): Where the project is on a GitHub of its own, only the key `gh` holds for that server is used.

## Screen

### commands

- `each-with-its-state`: One card per command: what it is for, whether it is ready, its version, and the line to copy when it is not. They are looked at again on coming back to the window.

### rights: What it may do

- `said-in-plain-words` answers `security`, `legal`: The screen says what the studio reads, what it writes, when it reaches the network and with which key. When the system refuses a folder, it says where to allow it.

## Technical

### commands

- `reader-of-its-own`: The packed studio calls the libraries of the tools and brings no `jq` of its own.

## Criteria

- `read-without-a-command` (nominal) proves `as-few-as-possible`, `reader-of-its-own`: Given a machine with no command at all, neither `scrumia` nor `jq`, when a project whose modules are in a folder of checkouts is read, then they are found with their version, and one from elsewhere waits to be read. Test: `the_modules_are_read_with_no_command_on_the_machine`.
- `silent-claude-blames-no-module` (limit) proves `says-what-is-missing`: Given Claude Code absent or without an answer, when the modules of a project are read, then that is said, and those it would have listed show as not known, never as not installed. Test: `a_module_is_not_said_absent_when_claude_code_does_not_answer`.
- `click-or-terminal` (nominal) proves `finds-what-a-terminal-finds`: Given a window opened with only the folders of the system, when a command is looked for, then the folders of the person's terminal are searched. Test: `a_window_opened_with_a_click_finds_what_a_terminal_finds`.
- `opened-as-packed` (nominal) proves `as-few-as-possible`, `reader-of-its-own`, `each-with-its-state`: Given the packed studio, when it is opened on Windows, then it shows the modules of a project, and looks for Git, Claude Code and `scrumia` alone. Test: `studio/tests/opens.js`, by the workflow that packs it.
- `old-git-is-told` (limit) proves `says-what-is-missing`: Given a git older than 2.38, when the commands are looked at, then it is said to be too old. Test: `a_version_is_read_and_an_old_git_is_told`.
- `script-is-not-the-command` (limit) proves `the-one-the-agents-need`: Given a folder that holds only the script a module publishes under the name `scrumia`, when the command is looked for, then it is not found there, and a compiled one further on is. Test: `the_script_of_a_module_is_not_the_command`.
- `older-than-the-studio` (limit) proves `the-one-the-agents-need`: Given a `scrumia` older than the studio, when the commands are looked at, then it is said to be too old. Test: `a_command_older_than_what_is_needed_is_told`.
- `line-of-the-page` (nominal) proves `the-one-the-agents-need`: Given each system and processor the command is published for, when its line is asked for, then it is word for word one of the installation page. Test: `the_line_to_type_is_the_one_of_the_installation_page`.
- `wrong-key-is-refused` (limit) proves `kept-by-the-system`, `one-key-for-github`: Given a key GitHub refuses, when it is given, then it is not kept and the reason shows. Test: `studio/tests/window.js`.
- `proposed-with-the-key` (nominal) proves `one-key-for-github`: Given a branch and a key, when the branch is proposed, then GitHub receives one draft with that key. Test: `studio/tests/window.js`, `a_branch_is_proposed_as_a_draft_and_found_again`.
- `missing-right-is-said` (limit) proves `rights-are-listed`: Given a key without the right to propose, when a branch is proposed, then the answer leads to the list of the rights. Test: `a_refusal_says_what_to_do`.

## Assessment

- `security` (treated): A key that opens a whole account may be given; the narrow one is offered first. Impact 4, probability 1.
- `performance` (irrelevant): It asks a few commands for their version.
- `contracts` (irrelevant): It only uses the interface GitHub publishes.
