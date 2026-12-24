# Open the tickets in the tracker on approval

- state: undecided
- reason: Approving prints the tickets and someone creates them by hand. Doing it at once would save a step, but writes to a shared place from a local tool.
- question: Does the tool create them itself, or hand them to the tracker module, which already owns that?

## Changes

- change `mechanism/approve-a-proposal.nothing-is-sent` @67cd6991: Approving commits nothing. The tickets are created in the tracker once the person confirms the list.
- add `mechanism/approve-a-proposal.created-once-confirmed` in Criteria (nominal): Given an approved proposal with two tickets, when the person confirms, then both exist in the tracker, the second naming the first as what has to land before it.
