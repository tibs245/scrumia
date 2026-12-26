# The labels and who reads them

- icon: tags

## Why

- `serves`: People and skills adding or reading a label on a ticket know what each one changes, so a label is not read two ways and an open discussion is not mistaken for work waiting to start.

## Rules

- `a-label-has-a-reader`: A label is declared only when something queries it, or as a marker said to be for humans. A label nothing queries is documentation, not a filter.
- `one-meaning-per-label`: `scope/*` has one programmatic reader, `scrumia-pick-model`, and what its cell means is specified in `feature/execution-policy`. A label read two ways is two labels, and the second one drifts.
- `gates-ignore-the-scope-label`: Gate 2 routes by the diff's actual scope, not by `scope/*` (`docs/adr/0005`): a wrong label is what a review guards against, and a label cannot guard against itself.
- `manager-reads-scope`: The manager reads `scope/*` at entry to route who is asked while the ticket runs (`feature/agent-team`), and at exit to say which review to expect: a convenience, not a gate.
- `absent-label-default`: Which default applies when a scope or risk label is absent, and that the assumption is stated rather than silently applied, belongs to `feature/execution-policy`.
- `discussion-is-not-a-ticket`: An issue labelled `discussion` is not a ticket awaiting refinement; counted as one, it makes the backlog unreadable. What sends an issue there is specified in `feature/knowledge-placement`; that it can be queried, and by whom, here.
- `discussion-has-no-card`: A discussion issue is created without `--project`, so it takes no card. The board carries what is in flight. Being uncarded is what keeps it out of the readings; subtracting it in the board read is a backstop for an issue a human carded by hand.
- `discussion-stays-findable`: `scrumia-board issues --search "label:discussion"` returns every one of them, open and closed: the only way to see what was left unresolved, and the label's ordinary reader. The label is not queried on every path by a skill that runs unprompted; its readers are that published command and the status reading's fallback.

## Data

- `scope`: `scope/*`, read by `scrumia-pick-model` and by `scrumia-manager` at entry: the scope axis of the execution matrix.
- `risk`: `risk/*`, read by `scrumia-pick-model`: the risk axis of the same matrix.
- `epic`: `epic`, read by no script: a marker for a human scanning the board.
- `sprint-fast`: `process/sprint-fast`, read by the gather at gate 3 and by the retrospective's trigger: a ticket of a `sprint-fast` sprint, whose gate-2 verdict lives on the sprint's pull request and not on its own issue.
- `discussion`: `discussion`, found by `scrumia-board issues --search "label:discussion"` and subtracted by `scrumia-status` and the next-step reading: an issue holding something unresolved that is not work waiting to be started. It is the only label read as a subtraction.

## Criteria

- `discussion-filed-without-a-card` (limit) [AC-14]: Given a discussion routed to a new issue, when the issue is created, then it has no project card, so it enters none of the six columns and appears in no board read. Test: none automated. File a discussion and look for its card.
- `carded-discussion-is-a-failure` (limit) [AC-14]: Given a discussion filed with a card instead, when a board read returns it, under `discussions` or in a column, then the filing failed either way, whether or not the label saved the readings downstream: a card is what makes an issue visible as work, and this one is not work. Test: none automated. Check that no skill files a discussion with `--project`.
