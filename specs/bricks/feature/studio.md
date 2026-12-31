# The studio

- icon: monitor
- area: Specs and studio
- part: feature/studio-home
- part: feature/studio-map
- part: feature/studio-editing
- part: feature/studio-journeys
- part: feature/studio-contracts
- part: feature/studio-analysis
- part: feature/studio-proposals
- part: feature/studio-board
- part: feature/studio-branches
- part: feature/studio-sharing
- part: feature/studio-prompts
- part: feature/studio-documentation
- part: feature/studio-links
- part: feature/studio-projects
- part: feature/studio-settings
- part: feature/studio-preferences
- part: feature/studio-machine
- part: feature/studio-about
- impact: 3
- usage: 4

## Why

- `value`: For everyone who works on the product, whether or not they write code: one window to read what it does, see what a change reaches, answer what waits for them and write the specs, without opening the files.
- `measure`: Not instrumented today; read by asking whether people still open the Markdown files to find a rule.

## Scope

- `reading-and-writing` (in): Reading the specs, writing them, and working on them with others from one window.
- `no-agent-inside` (out): No agent runs in the window: it writes requests to copy, and the person gives them to the agent of their choice.
- `format-is-elsewhere` (out): How a spec is written is the matter of `feature/specs`: the studio adds nothing to the files that a person could not write by hand.
