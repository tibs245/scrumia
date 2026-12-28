# The studio: the roadmap of proposals

- icon: milestone
- area: Specs and studio
- uses: data/proposal
- uses: mechanism/approve-a-proposal
- leads: feature/studio-map (a brick the idea changes is opened)
- reached: anywhere
- sketch: sketches/studio-proposals.html
- sizes: half, computer
- implemented: studio
- impact: 3
- usage: 2

## Why

- `value`: For the person who decides what comes next: they read each idea as the sentences it would change, see what it costs, and decide where they read it.
- `measure`: Not instrumented today; read by using it to prepare a sprint.

## Screen

- `board`: One column per state, in the order they are read as a roadmap: next version, later, to decide, declined. Each card gives the reason, and, unless it was declined, whether something has to be settled first.
- `one-proposal`: Each change is shown as the text today and the text proposed, with what blocks approval, the features to check again and the tickets it would open.
- `decide-here`: The person moves it with a reason, or approves it. Approval stays closed while something blocks it, and then shows the tickets.
- `decided-on-what-was-read` answers `reliability`, `errors`: What a person approves, moves or settles is the text on their screen. When an agent rewrote it meanwhile, nothing is written, and the new text is shown.
- `copy-is-read-only` answers `security`: The copy that opens in a browser shows the same and decides nothing.

## Criteria

- `decided-in-the-window` (nominal) proves `decide-here`: Given the window open on a project, when the person moves a proposal with a reason, then its file holds both. Test: `studio/tests/window.js`.
- `approved-in-the-window` (nominal) proves `decide-here`, `mechanism/approve-a-proposal.what-approving-does`: Given a proposal nothing blocks, when the person approves it, then the bricks hold its changes, its file is gone, and the tickets are shown. Test: `studio/tests/window.js`.
- `rewritten-meanwhile` (limit) proves `decided-on-what-was-read`: Given a proposal rewritten since it was shown, when the person approves it, then nothing is written and they are told. Test: `only_the_text_that_was_read_can_be_decided_on`.
- `blocked-in-the-window` (limit) proves `decide-here`, `one-proposal`, `mechanism/approve-a-proposal.what-blocks-it`: Given a proposal with an open question, when it is opened, then the question shows and approval is closed. Test: `studio/tests/window.js`.

## Assessment

- `observability` (irrelevant): The person decides on screen and sees the result at once.
- `performance` (irrelevant): It shows the ideas of one project; nobody waits for it.
- `personal-data` (irrelevant): It shows ideas and their reasons, nothing about a person.
