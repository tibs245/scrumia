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

## Data

### axes

- `scope`: `scope/*`, read by `scrumia-pick-model` and by `scrumia-manager` at entry: the scope axis of the execution matrix.
- `risk`: `risk/*`, read by `scrumia-pick-model`: the risk axis of the same matrix.

### discussion

- `discussion`: `discussion`, found by `scrumia-board issues --search "label:discussion"` and subtracted by `scrumia-status` and the next-step reading: an issue holding something unresolved that is not work waiting to be started. It is the only label read as a subtraction.

### bugs

- `bug`: `bug`, or a label that holds that word such as `type: bug`, read by `scrumia-board bugs`, by `scrumia-status` and by the studio.

### markers: Labels that flag tickets

- `epic`: `epic`, read by no script: a marker for a human scanning the board.
- `sprint-fast`: `process/sprint-fast`, read by the gather at gate 3 and by the retrospective's trigger: a ticket of a `sprint-fast` sprint, whose gate-2 verdict lives on the sprint's pull request and not on its own issue.

## Criteria

- `discussion-filed-without-a-card` (limit) [AC-14] proves `discussion-has-no-card`: Given a discussion routed to a new issue, when the issue is created, then it has no project card, so it enters none of the six columns and appears in no board read. Test: none automated. File a discussion and look for its card.
- `carded-discussion-is-a-failure` (limit) [AC-14] proves `discussion-has-no-card`, `discussion-is-not-a-ticket`: Given a discussion filed with a card instead, when a board read returns it, under `discussions` or in a column, then the filing failed either way, whether or not the label saved the readings downstream: a card is what makes an issue visible as work, and this one is not work. Test: none automated. Check that no skill files a discussion with `--project`.
- `bugs-by-name` (limit) proves `bugs-counted-by-feature`, `a-bug-names-its-feature`: Given three open bugs, two that name a feature and one that names none, when they are counted, then the feature has two and the last is listed apart; a feature a bug only waits for is not counted. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
