# What counts as typed by the person

- icon: keyboard
- impact: 4
- usage: 3

## Why

- `protects`: Messages also arrive from agents, timers and other plugins. Mistaken for the person's, one of them could carry off answers meant for their next message, or list tickets they never mentioned: the session would act on words they did not write.
- `origin`: A review of the questions inbox. Until then answers left with whatever message came next; since, a background notification or a message of unknown origin leaves them waiting. `plugins/scrumia-questions/CHANGELOG.md`

## Rules

- `typed` [BR-q9, BR-i9] answers `security`: Only the person's own gesture (the prompt box, the Remote Control bridge) and a plugin submitting explicitly as the person count as typed.
- `not-typed` [BR-q9, BR-i9] answers `security`: An agent's hand-back, a background-task notification, a peer or coordinator message, a scheduled trigger, a prompt submitted by another plugin, and a prompt whose origin is not known are not typed by the person.
