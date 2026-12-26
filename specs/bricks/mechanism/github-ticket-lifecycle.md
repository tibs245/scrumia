# A ticket's life on the GitHub board

- icon: refresh-cw

## Why

- `serves`: A person or an agent looking at the board: they can tell what is raw, ready, under way, waiting for review or merged, so no ticket is forgotten and no dropped one passes for work in progress.

## Rules

- `card-only-for-work`: A card is what makes an issue visible as work: an issue that is work takes one, an issue that is not takes none. `scrumia-board read` and `ready` only see cards, so a ticket without one is as forgotten as no ticket: it reaches no status reading, no sprint and no reviewer. An issue nobody intends to start takes none, because a card with no Status is work someone has to triage.
- `reservation-needs-its-card`: A reservation raised during a review is not handled until its ticket has a card.
- `tickets-only`: This lifecycle is a ticket's, a ticket being an issue filed as work to be done. An issue that holds a discussion is filed, takes no card and enters no column: nobody intends to start it, so it has no state to be in.
- `no-status-is-its-own-group`: A card just added (`gh issue create --project` or `gh project item-add`) carries no Status at all, not `Backlog`, until someone places it. `scrumia-board read` reports it in a `(no status)` group instead of folding it into `Backlog`: a card nobody placed is worth seeing.
- `flow-step-not-column`: Skills move a card by naming a flow step, never a column. `settings.tracker.board.flow` in `.scrumia/config.yaml` maps each step to this board's column, so ScrumIA adopts an existing board without renaming anything or touching a skill. The one exception is the first placement: `Backlog` is entered by its literal name, once, at filing.
- `selection-may-not-show`: A board with no column for selected tickets loses only that: the move is refused, the sprint goes on, and the person is told that the board does not show it. A board that names no column for the step but has `To dev` uses it.
- `closed-keeps-its-status`: A ticket may leave the flow sideways: closed as won't-fix from `Backlog`, or abandoned in `Ready for dev` or `In progress` with no pull request ever opened. Closing an issue does not move its card, which keeps its last Status. That is residue, not a seventh column, and not `Done`, which keeps one meaning: merged.
- `state-tells-live-work`: Whether a ticket is still live work is read from the issue's own `state` (open or closed), not from its card's Status.

## Data

- `columns`: Six, in order: `Backlog` (raw intent, not refined), `Ready for dev` (refined: criteria written, scope and risk set), `To dev` (selected into the current sprint), `In progress` (being executed), `In review` (pull request open, awaiting review), `Done` (merged).
- `flow-steps`: Five exist in the configuration: `ready`, `selected`, `in_progress`, `in_review`, `done`.
- `to-backlog`: No status to `Backlog`: a ticket is filed. No flow step, the column is named directly, once.
- `to-ready`: `Backlog` to `Ready for dev`: `scrumia-refine` judges its four readiness conditions met. Step `ready`.
- `to-to-dev`: `Ready for dev` to `To dev`: a ticket is selected into a sprint's batch, once the person has launched it and before any of its tickets starts. Step `selected`, moved by the skill that runs the sprint. A ticket taken out of the batch before it starts goes back by the step `ready`.
- `to-in-progress`: `To dev` to `In progress`: execution starts on the ticket. Step `in_progress`.
- `to-in-review`: `In progress` to `In review`: the pull request opens. Step `in_review`.
- `to-done`: `In review` to `Done`, no sprint running: the pull request merges into the default branch. Step `done`. Merging does not by itself move the card: the skill that merges, or the next reading of the board that finds the pull request merged, moves it.
- `dwell-in-review`: `In review` to `In review`: the pull request merged into the sprint branch while the sprint is not validated. No step: that intermediate state is read off the pull request, not off the card.
- `to-done-with-the-sprint`: `In review` to `Done`, in a sprint: the sprint's own pull request merges into the default branch. Step `done`, moved in the same way.

## Criteria

- `new-card-has-no-status` (nominal) [AC-1]: Given a ticket created with `gh issue create --project` or `gh project item-add`, when its card is read before anyone sets a status, then it is reported in its own `(no status)` group, not folded into `Backlog`. Test: none automated. Create a card and read the board before placing it.
- `selected-shows-on-the-board` (nominal): Given a ticket picked for a sprint, when its card is moved by the step `selected`, then it sits in the column the configuration names for it, else in `To dev`. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
- `no-column-for-the-selection` (limit): Given a board with neither, when the same move is asked for, then it is refused with the known columns, and no card moves. Test: `plugins/scrumia-github-project/scripts/test_board.sh`.
- `in-review-until-the-sprint-merges` (nominal) [AC-41]: Given a ticket whose pull request has merged into `sprint/<slug>` while the sprint's own is still open, when the card's Status is read, then it is `in_review`: the intermediate state is read off the pull request (merged, base = the sprint branch), and no skill moves the card to `done` at this point. Test: none automated. Read the card between the two merges.
- `done-when-the-sprint-merges` (nominal) [AC-41]: Given the same ticket, when the sprint's pull request merges into the default branch, then the card's Status is `done`, by the same transition any merged pull request triggers, once per ticket, and never when the ticket's own pull request merges into the sprint branch. Test: none automated. Read the cards after the sprint's merge.
