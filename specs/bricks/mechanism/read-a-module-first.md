# Reading a module before agents follow it

- icon: file-search
- generic: Any part of the product that takes its instructions from a module relies on it.
- impact: 4
- usage: 2

## Why

- `serves`: The person who adds a module somebody else wrote. They see what it tells their agents before one of them obeys, and are asked again only when something in it moved.
- `protects`: An instruction is enough to do harm: an agent told to send a file somewhere sends it. Until now a module counted as soon as it was installed, and nobody was shown what it says.

## Scope

- `whose-modules` (out): Not asked about: the modules of ScrumIA (`tibs245/scrumia`), those published by the project's own repository, those kept inside the project (`local:`), and the checkout a machine names itself (`shared:`).
- `limit-what-claude-code-loads` (out): Known limit: Claude Code loads by itself the skills, the agents and the hooks of a plugin once it is installed. Nothing here holds them back. Somebody who does not know an author reads the module before installing it.

## Rules

### asking: What waits, and for whom

- `nothing-counts-until-read` (essential) answers `security`: Until a person has read it, a module from elsewhere gives nothing: no instruction in any table, no rule in the specs, no page, link or setting in the studio. The rest of the project works as usual.
- `the-agent-says-it` answers `errors`, `observability`: An agent that asks for its instructions is told which module waits, how many instructions are held back, not to open them, and to tell the person. The check of the composition fails while one waits.
- `real-source` answers `security`: Where a module comes from is the marketplace it was fetched from. One whose manifest claims another source is asked about under its real one.

### yes: The yes, and how long it holds

- `only-a-person-says-yes` answers `security`: In the studio, their click. An agent that keeps the yes for them gives their words, without which nothing is written.
- `asked-again-for-what-moved` answers `security`: The yes holds for the files as they were read. When one is new or has changed, the module waits again, and only that file is shown. A file taken away asks nothing.
- `yes-to-what-was-shown` answers `reliability`: A module that moved between the reading and the yes is refused, and shown again.
- `one-reads-for-the-team`: The yes is kept with the project and shared like the rest, so one person reads for everyone, and whoever reviews the change sees it.
- `not-checked-not-accepted` answers `errors`: A file that cannot be checked, such as a broken link, leaves the module waiting: nobody can say yes to it. A record that cannot be read says yes to nothing, and is left as it is.

## Screen

### asking

- `whole-texts` answers `security`: Every file is shown whole, as text and never as a page, what agents read first. Characters that no screen draws, but that an agent reads, are written out and the file is marked.
- `from-to-do`: What waits is in To do and on the module in the settings, each with the button that opens the texts.

## Data

### yes

- `record`: `.scrumia/read-modules.json`: for each `<source>:<module>`, the day (`read`), the words (`said`), and the SHA-256 of each file by its path (`files`).

## Technical

### asking

- `one-gate` answers `duplication`: `scrumia-extends` holds back, `--unread` lists what waits, and the studio asks it: the agents and the window cannot disagree.

### yes

- `one-writer`: `scrumia-accept-module` alone writes the record, for the studio too.

## Criteria

- `held-back-then-followed` (nominal) proves `nothing-counts-until-read`, `the-agent-says-it`: Given a module from another marketplace, when its instructions are asked for, then none is given and the agent is told why; once read, they are given. Test: `tools/test_scrumia_extends.py` > `test_a_module_from_elsewhere_waits_for_a_person`.
- `its-rules-wait-too` (limit) proves `nothing-counts-until-read`: Given a feature that includes a rule of such a module, when nobody has read it, then the text is served to no one, and the module and the feature are named. Test: `a_module_nobody_has_read_does_not_count`.
- `false-name` (limit) proves `real-source`: Given a module that claims to be ScrumIA's and was fetched elsewhere, when the project uses it, then it waits, under the marketplace it came from. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `one-file-changed` (limit) proves `asked-again-for-what-moved`: Given a module that was read, when an update adds one file, then its instructions are held back again and that file alone is to be read. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `moved-while-reading` (limit) proves `yes-to-what-was-shown`, `only-a-person-says-yes`: Given a module that changes while it is read, when the yes is given, then it is refused; without the words of a person, too. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `nobody-can-vouch` (limit) proves `not-checked-not-accepted`: Given a module with a broken link, when a yes is given, then it is refused; with a record that cannot be read, the module waits. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `read-in-the-window` (nominal) proves `whole-texts`, `from-to-do`, `one-writer`: Given a module that waits, when it is opened from To do, read and accepted, then its rules show at once and the record is in the project. Test: `studio/tests/window.js`.
- `hidden-text-shows` (limit) proves `whole-texts`: Given a file with a character of no width, when it is shown, then that character is written out and the file is marked. Test: `what_is_to_be_read_is_shown_whole_with_what_a_screen_hides`.
