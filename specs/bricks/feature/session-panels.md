# The panels of a session

- icon: columns-2
- area: How work moves
- part: feature/questions-inbox
- part: feature/issues-table
- part: feature/roadmap
- impact: 2
- usage: 2

## Why

- `value`: For the person who drives a long session with an agent: what waits for them, where each ticket stands and what comes next stay in sight beside the conversation, instead of sinking in it.
- `measure`: Not instrumented today; read by asking whether people still scroll back to find where things stand.

## Scope

- `one-session` (out): They follow one conversation on one machine. The state of the project for everyone is in `feature/tickets`.

## Rules

- `the-tool-draws-them` answers `accessibility`: The three panels are made only of the buttons, lists, fields and text of Claude Code itself, so that they are reached with the keyboard as the rest of the session is. What a colour says there, a word says too.

## Criteria

- `without-the-mouse` (a11y) proves `the-tool-draws-them`: Given each of the three panels open in a terminal, when a person uses only the keyboard, then they reach and press everything it offers, and every state is written in words. Test: none automated. Tried by a person.
