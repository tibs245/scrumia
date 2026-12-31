# A ticket's life on the GitHub board

- icon: refresh-cw
- uses: mechanism/sprint-branch
- uses: mechanism/github-reference-and-close
- impact: 3
- usage: 4

## Why

- `serves`: A person or an agent looking at the board: they can tell what is raw, ready, under way, waiting for review or merged, so no ticket is forgotten and no dropped one passes for work in progress.

## Scope

- `tickets-only` (in): This lifecycle is a ticket's, an issue filed as work to be done. An issue that holds a discussion has no state to be in.

## Rules

### cards: Cards and columns

- `card-only-for-work`: A card is what makes an issue visible as work: an issue that is work takes one, an issue that is not takes none. `scrumia-board read` and `ready` only see cards, so a ticket without one is as forgotten as no ticket: it reaches no status reading, no sprint and no reviewer. An issue nobody intends to start takes none, because a card with no Status is work someone has to triage.
- `reservation-needs-its-card`: A reservation raised during a review is not handled until its ticket has a card.
- `no-status-is-its-own-group` answers `observability`: A card just added (`gh issue create --project` or `gh project item-add`) carries no Status at all, not `Backlog`, until someone places it. `scrumia-board read` reports it in a `(no status)` group instead of folding it into `Backlog`: a card nobody placed is worth seeing.
- `flow-step-not-column` answers `maintainability`: Skills move a card by naming a flow step, never a column. `settings.tracker.board.flow` in `.scrumia/config.yaml` maps each step to this board's column, so ScrumIA adopts an existing board without renaming anything or touching a skill.
- `state-tells-live-work`: Whether a ticket is still live work is read from the issue's own `state` (open or closed), not from its card's Status.

### moves: Moving across the board

- `selection-may-not-show` answers `errors`: A board with no column for selected tickets loses only that: the move is refused, the sprint goes on, and the person is told that the board does not show it. A board that names no column for the step but has `To dev` uses it.

- `refinement-keeps-a-started-card`: Refining a ticket whose card is past `ready` starts by asking the person: refine it where it is, send it back to `ready`, or stop. A column that is neither `Backlog` nor the one of `ready` counts as past it. The card goes back only if the person says so, and with nobody to ask nothing is changed.

### done: Reaching the Done column

- `moved-by-the-platform`: Nobody and no skill moves a card to `Done` at the merge: GitHub does. The pull request closes the ticket, `mechanism/github-reference-and-close` says how, and the automation "Item closed" of the GitHub project puts a closed ticket in `Done`. It is turned on once per project, by a person, on GitHub: `scrumia-board doctor` says when it is off, and the setup says where to turn it on.
- `checked-after-each-sprint` answers `reliability`: Once a sprint has merged, an agent reads every ticket of the sprint and puts right what the automation missed: a delivered ticket still open or not in `Done`, a ticket in `Done` that nothing delivered. It says what it changed. It is the only time a skill uses the step `done`, or closes a ticket a pull request delivered.
- `done-is-not-merged`: A ticket may leave the flow sideways: closed as not planned from `Backlog`, or abandoned in `Ready for dev` or `In progress` with no pull request ever opened. The automation then puts its card in `Done` too, or leaves it where it was when it is off. Neither says that it was merged: GitHub keeps the reason a ticket was closed for, and a ticket closed as not planned is read apart, whatever its column.

## Data

### cards

- `columns`: Six, in order: `Backlog` (raw intent, not refined), `Ready for dev` (refined: criteria written, scope and risk set), `To dev` (selected into the current sprint), `In progress` (being executed), `In review` (pull request ready, awaiting the merge), `Done` (merged).
- `flow-steps`: Six: `backlog`, `ready`, `selected`, `in_progress`, `in_review`, `done`. A configuration that says nothing of `backlog` has it in the column `Backlog`.

### moves

- `to-backlog`: No status to `Backlog`: a ticket is filed. Step `backlog`, once.
- `to-ready`: `Backlog` to `Ready for dev`: `scrumia-refine` judges its four readiness conditions met. Step `ready`.
- `to-to-dev`: `Ready for dev` to `To dev`: a ticket is selected into a sprint's batch, once the person has launched it and before any of its tickets starts. Step `selected`, moved by the skill that runs the sprint. A ticket taken out of the batch before it starts goes back by the step `ready`.
- `to-in-progress`: `To dev` to `In progress`: execution starts on the ticket. Step `in_progress`.
- `to-in-review`: `In progress` to `In review`: the pull request is ready: the reviews it needs are done, or said not to have run, and none is Blocked. While it is a draft, the ticket stays in `In progress`. Step `in_review`.
- `back-to-ready`: `To dev`, `In progress` or `In review` to `Ready for dev`: a person stops the sprint, and the ticket is not finished (`feature/dev-flow.stopped-sprint-goes-back`). Step `ready`.
- `sent-back-by-refinement`: Past `ready` to `Ready for dev`: a person refining a started ticket asks for it (`refinement-keeps-a-started-card`). Step `ready`.

### done

- `to-done`: `In review` to `Done`, no sprint running: the pull request merges into the default branch and closes its ticket, and the board's own automation moves the card (`moved-by-the-platform`). The column is the one of the step `done`.
- `to-done-with-the-sprint`: `In review` to `Done`, in a sprint: the sprint's own pull request merges into the default branch, which closes every ticket its body names, and the automation moves their cards. The column is the one of the step `done`.

## Criteria

- `new-card-has-no-status` (nominal) [AC-1] proves `no-status-is-its-own-group`: Given a ticket created with `gh issue create --project` or `gh project item-add`, when its card is read before anyone sets a status, then it is reported in its own `(no status)` group, not folded into `Backlog`. Test: none automated. Create a card and read the board before placing it.
- `started-ticket-is-asked-about` (limit) proves `refinement-keeps-a-started-card`: Given a ticket whose card is past `ready`, when it is refined, then the person is asked before anything changes, and its card does not go back on its own. Test: none automated. Refine a ticket in `In progress` and read the board.
- `selected-shows-on-the-board` (nominal) proves `selection-may-not-show`, `to-to-dev`: Given a ticket picked for a sprint, when its card is moved by the step `selected`, then it sits in the column the configuration names for it, else in `To dev`. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
- `no-column-for-the-selection` (limit) proves `selection-may-not-show`: Given a board with neither, when the same move is asked for, then it is refused with the known columns, and no card moves. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
- `merged-ticket-reaches-done` (nominal) proves `moved-by-the-platform`: Given a project whose automation is on, when a pull request that closes a ticket merges by hand on GitHub, then the card is in `Done` and no skill moved it. Test: none automated. Read who moved the card in the ticket's timeline.
- `missed-card-is-put-right` (limit) proves `checked-after-each-sprint`: Given a sprint that merged while the automation was off, when the check after the sprint runs, then every delivered ticket is closed and in `Done`, and the report names those it moved. Test: none automated. Read the report and the board.
- `automation-off-is-said` (limit) proves `moved-by-the-platform`: Given a project whose automation is off, when `scrumia-board doctor` runs, then it says so and where to turn it on. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.

## Assessment

- `reliability` (treated): The check of missed moves runs after a sprint only, and the automation is turned on by hand. Probability 2.
