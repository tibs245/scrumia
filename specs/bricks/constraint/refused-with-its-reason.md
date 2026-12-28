# A malformed call is refused with its reason

- icon: circle-x
- params: thing, store
- impact: 2
- usage: 2

## Why

- `protects`: The person would open a pane with gaps in it: a question with nothing to answer, or a line that does not say where the work stands. And the agent, told nothing, would believe its record complete and move on.
- `origin`: The review of the first questions inbox found four faults to fix before it could be accepted, and unchecked input was one of them. The tables of tickets and of sprints follow the same rule. `docs/adr/0027`

## Rules

- `nothing-stored` [BR-q1, BR-i3, BR-r1] answers `errors`: {thing} missing a mandatory part, or with a malformed one, is refused with the reason, and nothing is stored.
- `call-again` [BR-q1, BR-i3, BR-r1]: The agent reads the reason and calls again, so {store} never holds what it cannot show.
