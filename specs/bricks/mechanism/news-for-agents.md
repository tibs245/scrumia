# Telling agents at work what changed

- icon: newspaper
- uses: data/decision
- impact: 3
- usage: 3

## Why

- `serves`: An agent already at work when a rule or an answer changes under it: it learns what moved since it started without reading the specs all over again.
- `origin`: Several agents work at once, and an answer given to one can change what another is writing. A short message worked out from git was chosen over a list kept by hand. `specs/decisions/how-agents-learn-what-changed`

## Rules

- `names-only`: The message names the decisions that changed, each in its short form, the rules added, reworded or removed, the bricks included or left out or given other values, the moves between screens and the journeys that changed, and the ideas that are new or changed state, said not to be built. It says how to read each one, and gives no other text.
- `computed` answers `maintainability`: It is the difference between the specs at a given commit and the specs as they are. No list is kept by hand.
- `narrowed-to-a-feature`: Narrowed to a feature, it keeps what touches it or a brick it includes. That is what an agent asks for, from the commit it started at.
- `nothing-is-said`: When nothing changed, it says so in one line.

## Criteria

- `only-what-changed` (nominal) proves `names-only`, `computed`: Given a decision settled and a rule reworded since a commit, when the message is asked for, then it names both, and neither the rule's text nor the unchanged ones. Test: `the_message_names_what_changed_and_nothing_else`.
- `only-what-concerns` (nominal) proves `narrowed-to-a-feature`, `nothing-is-said`: Given a change in a brick a feature does not include, when the message is narrowed to that feature, then it says that nothing changed. Test: `the_message_names_what_changed_and_nothing_else`.
