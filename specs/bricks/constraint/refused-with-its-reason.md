# A malformed call is refused with its reason

- icon: circle-x
- params: thing, store

## Rules

- `nothing-stored` [BR-q1, BR-i3, BR-r1]: {thing} missing a mandatory part, or with a malformed one, is refused with the reason, and nothing is stored.
- `call-again` [BR-q1, BR-i3, BR-r1]: The agent reads the reason and calls again, so {store} never holds what it cannot show.
