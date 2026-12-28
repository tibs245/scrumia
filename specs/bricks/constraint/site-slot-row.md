# A slot is drawn one way on the site

- icon: rows-3
- params: group
- uses: constraint/site-absence-in-words (thing = "An empty slot", words = "nothing installed")
- impact: 2
- usage: 3

## Why

- `protects`: A visitor who meets the same slot drawn in two ways has to learn it twice, and may think they are two different things. An empty slot left out or poorly marked looks like an oversight, when it is a choice.
- `origin`: A separate card once showed the same information as this row. The designer ruled that the card goes and the row stays: with two drawings, a design system "has decided nothing". `design/components/slot-index/spec.md`

## Scope

- `what-a-slot-is-lives-elsewhere` (out): What the six slots are, their questions and what an absent capability means belong to `feature/modular-composition`; the site draws them and does not redefine them.

## Rules

- `one-drawing` answers `duplication`: `design/components/slot-index/spec.md` is the only component that draws a slot, and carries its refusals: no card alongside it, no "coming soon", no count, no signal by dashes only, no script to open or close.
- `anatomy`: A row is a sign, a name, a question, a dotted leader and a fill, in that order; the fill says what answers the question. There is one row per slot, six in all: `specs`, `tracker`, `team`, `discovery`, `implementation`, `design`.
- `empty-row`: An empty row has a muted name and a dashed leader beside its words.
- `native-accordion`: Rows are `<details name="{group}">`: opening one closes the last one of the same group, entirely through the browser. No script tracks which row is open.
- `keyboard-opens-every-row` answers `accessibility`: A row opens by keyboard, with Enter or Space on its summary, and shows a visible focus ring in both themes.
