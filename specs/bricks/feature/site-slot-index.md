# The slot index of the home page

- icon: layout-grid
- area: The site
- uses: constraint/site-slot-row (group = "slot")
- uses: constraint/site-shows-what-runs
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- leads: feature/site-composer (one scrolls down)
- sketch: sketches/site-slot-index.html

## Why

- `value`: For a visitor who wants to know what this repository itself runs on: the six questions of `feature/modular-composition`, each with what currently answers it or the honest admission that nothing does. "Modular" is a claim any project can make; showing the real composition is what makes it checkable.
- `measure`: Not instrumented today: no opening of a row and no reading time is tracked.

## Scope

- `slot-card-is-retired-elsewhere` (out): Retiring the older `slot-card` preview and its Claude Design card is out of scope: the local retirement is done, the Claude Design side has not caught up yet.

## Rules

- `no-rule-of-its-own`: It has no Business parent: `feature/modular-composition` names its own mechanism as implemented by no App feature. This one renders that concept without being its implementation.

## Screen

- `the-section`: `#slots` on the home page is one typographic index: each row shows what answers its slot in this repository's own `.scrumia/config.yaml`, or that nothing does, and opens on the answer.
- `six-real-rows`: Exactly six rows, no seventh example. A made-up "and if you leave a slot empty?" row is the kind of claim "mechanism over claim" exists to block.
- `slot-stays-untranslated`: "Slot" stays untranslated in the French copy: it is the French site's own term, not a word awaiting translation. The rule sits here because this section owns the word.

## Criteria

- `opens-without-javascript` (nominal) [AC-1]: Given a reader with JavaScript disabled or whose script failed, when the home page loads and they activate a row's summary, then all six rows with their names, questions and fills are readable, the activated row's answer opens and the previously open row closes, entirely through the native `<details name="slot">`. Test: none automated. Checked by a person in a browser.
- `empty-in-words` (a11y) [AC-2]: Given the `implementation` row, empty in this repository's real composition, when it is read with or without colour vision, then its `.slot-fill` reads `nothing installed`, and its dashed leader reinforces that word and is never the only signal. Test: none automated. Checked by a person on the page.
- `one-component-draws-a-slot` (nominal) [AC-3]: Given `design/components/`, when it is searched for a component that draws a slot, then `slot-index/spec.md` is the only spec doing so and carries the card's own refusals (no "coming soon", no count, no dashes-only signal, no JavaScript to open or close), and `slot-card/spec.md` does not exist: migrated, not duplicated. Test: none automated. Checked by reading the directory.
- `keyboard-in-both-themes` (a11y) [AC-4]: Given a reader operating by keyboard alone, when they tab to a row's summary and press Enter or Space, then the row opens and a visible focus ring is drawn around the summary in both the light and the dark theme, for every one of the six rows. Test: none automated. Checked by a person in both themes.
- `intro-names-the-rule-not-the-count` (limit) [AC-5]: Given the key `slots_intro` of `site/i18n/{en,fr}/index.json`, when the sentence is read beside the slots it introduces, then it says what a slot is and what an empty one means (a slot is a question, a module is one answer, empty on purpose is a real answer) without saying how many are empty, it is still true the day a slot is filled, and it keeps word for word "nothing is faked in their place" / "rien n'y est simulé", the honest half of the argument. Test: none automated. Checked by reading both files.
