# The labels and who reads them

- icon: tags
- uses: data/scope-label
- impact: 2
- usage: 3

## Why

- `serves`: People and skills adding or reading a label on a ticket know what each one changes, so a label is not read two ways and an open discussion is not mistaken for work waiting to start.

## Scope

- `absent-label-default` (out): Which default applies when a scope or risk label is absent, and that the assumption is stated rather than silently applied, belongs to `feature/execution-policy`.
- `where-discussions-come-from` (out): What sends an issue to `discussion` is `feature/knowledge-placement`'s. Here is only that it can be queried, and by whom.

## Rules

- `a-label-has-a-reader` answers `maintainability`: A label is declared only when something queries it, or as a marker said to be for humans. A label nothing queries is documentation, not a filter.

### axes: Size and risk labels

- `one-meaning-per-label`: `scope/*` has one programmatic reader, `scrumia-pick-model`, and what its cell means is specified in `feature/execution-policy`.
- `manager-reads-scope`: The manager reads `scope/*` at entry to route who is asked while the ticket runs (`feature/agent-team`), and at exit to say which review to expect: a convenience, not a gate.

### discussion: Open points, not work

- `discussion-is-not-a-ticket`: An issue labelled `discussion` is not a ticket awaiting refinement; counted as one, it makes the backlog unreadable.
- `discussion-has-no-card`: A discussion issue is created without `--project`, so it takes no card. The board carries what is in flight. Being uncarded is what keeps it out of the readings; subtracting it in the board read is a backstop for an issue a human carded by hand.
- `discussion-stays-findable`: `scrumia-board issues --search "label:discussion"` returns every one of them, open and closed: the only way to see what was left unresolved, and the label's ordinary reader. The label is not queried on every path by a skill that runs unprompted; its readers are that published command and the status reading's fallback.

### bugs: Bugs, counted by feature

- `a-bug-names-its-feature`: An issue that says something promised does not hold carries `bug` and names its feature. Something new to add, or a rule that changes, is not a bug.
- `bugs-counted-by-feature` answers `observability`: `scrumia-board bugs` counts the open ones by the feature they name, or gives those of one feature. It reads the issues, not the board, because a bug nobody put on the board is still one. Those that name no feature are listed apart, and a count that stopped at its limit says so. For stability, it also gives those created in the last 120 hours, open or closed, with the time each was created.

### features: Tickets by feature

- `label-per-feature`: On GitHub, a ticket carries one label for each feature it belongs to: `f/` in the place of `feature/` in the name `scrumia-board bugs` counts it by, so `f/checkout` for `feature/checkout`. The description of the label is the feature as the specs name it. A ticket that a feature waits for, or that asks to check it again, does not belong to it.
- `name-comes-first`: The label is made from the name written in the ticket and never takes its place. What finds tickets by name, the studio and the count of bugs among them, does not read it, and a ticket without it is not lost. Where the two disagree, the label is corrected.
- `created-by-its-first-ticket`: A feature gets its label with the first ticket that names it. Refining a ticket, or splitting work into tickets, labels those very tickets without asking. A feature without a ticket has no label, so the list of labels stays the list of what is asked for.
- `asked-before-labelling-in-bulk`: On a project that already has tickets, the setup shows the labels it would create and the tickets it would put them on, and does it only once a person agrees. A no covers that bulk labelling alone: the setup says that refining and splitting go on labelling their own tickets.
- `neighbours-read-first`: Before it goes further, a refinement looks for the open tickets on the same feature twice: by the label, and by the name, since a ticket may not have the label. It reads up to 200 of each and says so when there were more. One that asks for the same thing is told to the person, never closed or merged by the skill.
- `same-feature-is-no-conflict`: Two tickets on one feature may well run side by side: `scrumia-board overlap` goes on comparing their footprints, and does not read this label.
- `three-features-is-too-many`: A ticket that belongs to more than two features is proposed for a split, never split for that reason alone.
- `no-specs-no-feature-label`: Without a specs module nothing names the features, so no such label is created or asked for.

## Data

### axes

- `scope`: `scope/*`, read by `scrumia-pick-model` and by `scrumia-manager` at entry: the scope axis of the execution matrix.
- `risk`: `risk/*`, read by `scrumia-pick-model`: the risk axis of the same matrix.

### discussion

- `discussion`: `discussion`, found by `scrumia-board issues --search "label:discussion"` and subtracted by `scrumia-status` and the next-step reading: an issue holding something unresolved that is not work waiting to be started. It is the only label read as a subtraction.

### bugs

- `bug`: `bug`, or a label that holds that word such as `type: bug`, but never the label of a feature, such as `f/bug-report`. Read by `scrumia-board bugs`, by `scrumia-status` and by the studio.

### features

- `feature`: `f/<name>`, found by `scrumia-board issues --search 'label:"f/<name>" state:open'`, which the refinement runs, and by a person who filters the board or the list of issues.

### markers: Labels that flag tickets

- `epic`: `epic`, read by no script: a marker for a human scanning the board.
- `sprint-fast`: `process/sprint-fast`, read by the gather at gate 3 and by the retrospective's trigger: a ticket of a `sprint-fast` sprint, whose gate-2 verdict lives on the sprint's pull request and not on its own.

## Criteria

- `discussion-filed-without-a-card` (limit) [AC-14] proves `discussion-has-no-card`: Given a discussion routed to a new issue, when the issue is created, then it has no project card, so it enters none of the six columns and appears in no board read. Test: none automated. File a discussion and look for its card.
- `carded-discussion-is-a-failure` (limit) [AC-14] proves `discussion-has-no-card`, `discussion-is-not-a-ticket`: Given a discussion filed with a card instead, when a board read returns it, under `discussions` or in a column, then the filing failed either way, whether or not the label saved the readings downstream: a card is what makes an issue visible as work, and this one is not work. Test: none automated. Check that no skill files a discussion with `--project`.
- `bugs-by-name` (limit) proves `bugs-counted-by-feature`, `a-bug-names-its-feature`: Given three open bugs, two that name a feature and one that names none, when they are counted, then the feature has two and the last is listed apart; a feature a bug only waits for is not counted. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
- `a-feature-is-not-a-bug` (limit) proves `label-per-feature`, `bug`: Given a ticket whose only labels are `debug` and `f/bug-report`, when the bugs are counted, then it is not one of them. Test: `plugins/scrumia-github-project/scripts/test_board.sh`, `the_bugs_of_the_last_hours_are_read_from_the_tickets_not_the_board` in `studio/engine/tests/board.rs`, `studio/ui/tests/maturity.test.ts`.
- `first-ticket-of-a-feature` (nominal) proves `label-per-feature`, `created-by-its-first-ticket`: Given a ticket that names `feature/checkout` and no label `f/checkout` on the project, when it is refined, then the label is created with `feature/checkout` as its description, and the ticket carries it. Test: none automated. Refine such a ticket and read its labels.
- `same-need-is-told` (nominal) proves `neighbours-read-first`: Given two open tickets that ask for the same thing on `feature/checkout`, one labelled `f/checkout` and one that only names the feature, when a third for the same thing is refined, then the person is told all three numbers and no ticket is closed. Test: none automated. Refine the third one and read the report.
- `more-than-read-is-said` (limit) proves `neighbours-read-first`: Given more than 200 open tickets on a feature, when another is refined, then the report says that some were not read. Test: none automated. Read the report when `truncated` is true.
- `no-leaves-the-tickets-alone` (limit) proves `asked-before-labelling-in-bulk`: Given a project with open tickets and no feature label, when the setup proposes them and the person says no, then no label is created and no ticket is changed. Test: none automated. Answer no, then read the labels of the project.
- `label-missing-is-harmless` (limit) proves `name-comes-first`: Given a bug that names `feature/pay` and carries no label of a feature, when the bugs of that feature are counted, then it is among them. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
- `no-specs-module` (limit) proves `no-specs-no-feature-label`: Given a project without a specs module, when a ticket is refined, then no `f/` label is created and nothing is said to be missing. Test: none automated. Refine a ticket in such a project.
