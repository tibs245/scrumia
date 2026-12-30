# Reading a module before agents follow it

- icon: file-search
- generic: Any part of the product that takes its instructions from a module relies on it.
- impact: 4
- usage: 2

## Why

- `serves`: The person who adds a module somebody else wrote. They see what it tells their agents before one of them obeys, and are asked again only when something in it moved. A marketplace they trust asks them nothing.
- `protects`: An instruction is enough to do harm: an agent told to send a file somewhere sends it. Until now a module counted as soon as it was installed, and nobody was shown what it says.

## Scope

- `whose-modules` (out): Never asked about, whatever the trust: the modules published by the project's own repository, those kept inside the project (`local:`), and the checkout a machine names itself (`shared:`).
- `limit-what-claude-code-loads` (out): Known limit: Claude Code loads by itself the skills, the agents and the hooks of a plugin once it is installed. Nothing here holds them back. Somebody who does not know an author reads the module before installing it.

## Rules

### asking: What waits, and for whom

- `nothing-counts-until-read` (essential) answers `security`: Until a person has read it, a module from elsewhere gives nothing: no instruction in any table, no rule in the specs, no page, link or setting in the studio. The rest of the project works as usual.
- `the-agent-says-it` answers `errors`, `observability`: An agent that asks for its instructions is told which module waits, how many instructions are held back, not to open them, and to tell the person. The check of the composition fails while one waits.
- `real-source` answers `security`: Where a module comes from is the marketplace it was fetched from. One whose manifest claims another source is asked about under its real one. Where this machine has no folder for Claude Code to have recorded it in, no module is believed, and the project is never asked in its place.

### trust: How far a marketplace is trusted

- `two-levels` answers `security`: The project trusts each marketplace at one of two levels. `trusted`: its modules count at once, and so do their updates; nobody has anything to read. `read`: a person reads a module first, then what changes at each update.
- `cautious-by-default` answers `security`: ScrumIA is `trusted` and any other marketplace is `read`, until the project says otherwise. A level nobody knows is said, and counts as `read`.
- `trust-is-shared` answers `security`: The level is in the shared configuration, where whoever reviews the change sees it. The same line in a machine's own file is not followed: nobody reviews that one.
- `trust-is-a-persons` answers `security`: An agent never raises a level by itself, nor proposes it to get past a module that waits.

### yes: The yes, and how long it holds

- `only-a-person-says-yes` answers `security`: In the studio, their click. An agent that keeps the yes for them gives their words, without which nothing is written.
- `asked-again-for-what-moved` answers `security`: The yes holds for the files as they were read. When one is new or has changed, the module waits again, and only that file is shown. A file taken away asks nothing.
- `reads-only-what-was-shown` answers `security`: In a module a person reads, an instruction opens only a file that is among those they were shown, named as it is there. One that opens anything else (a path that climbs out or is absolute, a folder, what the list leaves out such as `.git`, a file that is not there) is refused alone: the agent is told which module and which path, and not to open it. It is said once the module is read, and not before.
- `yes-to-what-was-shown` answers `reliability`: A module that moved between the reading and the yes is refused, and shown again.
- `one-reads-for-the-team`: The yes is kept with the project and shared like the rest, so one person reads for everyone, and whoever reviews the change sees it.
- `not-checked-not-accepted` answers `errors`: A file that cannot be checked, such as a broken link, leaves the module waiting: nobody can say yes to it. A record that cannot be read says yes to nothing, and is left as it is.

## Screen

### asking

- `whole-texts` answers `security`: Every file is shown whole, as text and never as a page, what agents read first. Characters that no screen draws, but that an agent reads, are written out and the file is marked.
- `from-to-do`: What waits is in To do and on the module in the settings, each with the button that opens the texts.

### trust

- `trust-in-the-settings`: This project's settings show each marketplace it uses, ScrumIA first, with its modules and the two levels. The window that shows what to read leads there.

## Data

### trust

- `levels-line`: `settings.marketplaces` in `.scrumia/config.yaml`: for each `<owner>/<repo>`, `trusted` or `read`. The studio writes nothing for a usual level.

### yes

- `record`: `.scrumia/read-modules.json`: for each `<source>:<module>`, the day (`read`), the words (`said`), and the SHA-256 of each file by its path (`files`). A link counts for the content it leads to, and a linked folder is a file that cannot be checked. Left out: `.git` at any depth, and `.in_use` and `.orphaned_at` at the root of the module, which are not the author's.

## Technical

### asking

- `one-gate` answers `duplication`: One library holds back and lists what waits, for `scrumia-extends` and for the studio: the agents and the window cannot disagree.

### yes

- `one-writer`: The same library alone writes the record, for `scrumia-accept-module` and for the studio.

## Criteria

- `held-back-then-followed` (nominal) proves `nothing-counts-until-read`, `the-agent-says-it`: Given a module from another marketplace, when its instructions are asked for, then none is given and the agent is told why; once read, they are given. Test: `tools/test_scrumia_extends.py` > `test_a_module_from_elsewhere_waits_for_a_person`.
- `its-rules-wait-too` (limit) proves `nothing-counts-until-read`: Given a feature that includes a rule of such a module, when nobody has read it, then the text is served to no one, and the module and the feature are named. Test: `a_module_nobody_has_read_does_not_count`.
- `false-name` (limit) proves `real-source`: Given a module that claims to be ScrumIA's and was fetched elsewhere, when the project uses it, then it waits, under the marketplace it came from. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `no-home` (limit) proves `real-source`: Given a machine that states no home and a project that ships a record of its own, when the modules are read, then that record is not. Test: `studio/cli/tests/command.rs` > `a_project_does_not_vouch_for_its_modules_when_there_is_no_home`, `studio/composition/tests/composition.rs` > `a_module_is_not_believed_when_nothing_can_deny_it`.
- `one-file-changed` (limit) proves `asked-again-for-what-moved`: Given a module that was read, when an update adds one file, then its instructions are held back again and that file alone is to be read. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `reads-outside-what-was-read` (limit) proves `reads-only-what-was-shown`: Given a module that was read, with instructions that open `../x.md`, an absolute path, a folder, `.git/x.md` and that same path in capitals, when its instructions are asked for, then none of these is given, each path is named once with the module, and the others are given. Test: `studio/composition/tests/composition.rs` > `a_directive_reads_only_what_a_person_was_shown`.
- `a-link-counts-for-what-it-leads-to` (limit) proves `asked-again-for-what-moved`, `record`, `not-checked-not-accepted`: Given a module that was read and holds a link to a file kept elsewhere, when that file changes, then the module waits again; with a link to a folder, nobody can say yes. Test: `studio/composition/tests/composition.rs` > `a_link_is_read_again_when_what_it_leads_to_changes`.
- `moved-while-reading` (limit) proves `yes-to-what-was-shown`, `only-a-person-says-yes`: Given a module that changes while it is read, when the yes is given, then it is refused; without the words of a person, too. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `nobody-can-vouch` (limit) proves `not-checked-not-accepted`: Given a module with a broken link, when a yes is given, then it is refused; with a record that cannot be read, the module waits. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `read-in-the-window` (nominal) proves `whole-texts`, `from-to-do`, `one-writer`: Given a module that waits, when it is opened from To do, read and accepted, then its rules show at once and the record is in the project. Test: `studio/tests/window.js`.
- `trusted-is-not-read` (nominal) proves `two-levels`, `trust-in-the-settings`: Given a module that waits, when its marketplace is set to trusted in the settings, then the module counts, and still does after a file changed; set back, it waits again. Test: `test_a_module_from_elsewhere_waits_for_a_person`, `studio/tests/window.js`.
- `unknown-level` (limit) proves `cautious-by-default`: Given a level that is neither of the two, when the instructions are asked for, then it is said once and the module waits. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `not-from-one-machine` (limit) proves `trust-is-shared`: Given a trust written in the machine's own file only, when the instructions are asked for, then the module waits. Test: `test_a_module_from_elsewhere_waits_for_a_person`.
- `one-line-for-a-level` (nominal) proves `levels-line`: Given a level chosen in the studio, when it is recorded, then one line of the configuration changes and nothing else moves. Test: `a_marketplace_is_trusted_by_one_line_of_the_configuration`.
- `hidden-text-shows` (limit) proves `whole-texts`: Given a file with a character of no width, when it is shown, then that character is written out and the file is marked. Test: `what_is_to_be_read_is_shown_whole_with_what_a_screen_hides`.
