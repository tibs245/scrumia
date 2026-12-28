# The slot index of the home page

- icon: layout-grid
- area: The site
- uses: constraint/site-slot-row (group = "slot")
- uses: constraint/site-shows-what-runs
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- leads: feature/site-composer (the card that chooses the modules is followed, further down)
- sketch: sketches/site-slot-index.html
- implemented: site
- impact: 3
- usage: 3

## Why

- `value`: For a visitor who wants to know what this repository itself runs on: the six questions of `feature/modular-composition`, each with what currently answers it or the honest admission that nothing does. "Modular" is a claim any project can make; showing the real composition is what makes it checkable.
- `measure`: Not instrumented today: no opening of a row and no reading time is tracked.

## Scope

- `slot-card-is-retired-elsewhere` (out): Removing the Claude Design card of the former `slot-card` component is out of scope: the component is gone from `design/components/`, the Claude Design side has not caught up yet.
- `no-rule-of-its-own` (out): It has no Business parent: `feature/modular-composition` names its own mechanism as implemented by no App feature. This one renders that concept without being its implementation.

## Screen

- `the-section`: `#slots` on the home page is one typographic index: each row shows what answers its slot in this repository's own `.scrumia/config.yaml`, or that nothing does, and opens on the answer.
- `follows-the-configuration` answers `maintainability`: What a row names is compared with `.scrumia/config.yaml` each time the site is built. A module added, removed or replaced there and not here stops the build.
- `six-real-rows`: No made-up row is added to the six. An "and if you leave a slot empty?" example is the kind of claim "mechanism over claim" exists to block.
- `slot-reads-in-french`: In French text a slot is « emplacement »: a reader who does not speak English understands the page. The six names (specs, tracker, team, discovery, implementation, design) stay as the configuration writes them, in both languages.
- `intro-states-the-rule` answers `maintainability`: The sentence introducing the slots says what a slot is and what an empty one means (a slot is a question, a module is one answer, empty on purpose is a real answer), never how many are empty, so that it stays true the day a slot is filled. It keeps word for word "nothing is faked in their place" / "rien n'y est simulé", the honest half of the argument.

## Criteria

- `opens-without-javascript` (nominal) [AC-1] proves `constraint/site-slot-row.native-accordion`: Given a reader with JavaScript disabled or whose script failed, when the home page loads and they activate a row's summary, then all six rows with their names, questions and fills are readable, the activated row's answer opens and the previously open row closes, entirely through the native `<details name="slot">`. Test: none automated. Checked by a person in a browser.
- `empty-in-words` (a11y) [AC-2] proves `the-section`, `constraint/site-slot-row.empty-row`, `constraint/site-absence-in-words.said-in-words`: Given a row whose slot no module of this repository's composition fills, when it is read with or without colour vision, then its `.slot-fill` reads `nothing installed`, and its dashed leader reinforces that word and is never the only signal. Test: none automated. Checked by a person on the page.
- `one-component-draws-a-slot` (nominal) [AC-3] proves `constraint/site-slot-row.one-drawing`: Given `design/components/`, when it is searched for a component that draws a slot, then `slot-index/spec.md` is the only spec doing so and carries the refusals, and `slot-card/spec.md` does not exist: migrated, not duplicated. Test: none automated. Checked by reading the directory.
- `keyboard-in-both-themes` (a11y) [AC-4] proves `constraint/site-slot-row.keyboard-opens-every-row`: Given a reader operating by keyboard alone, when they tab to a row's summary and press Enter or Space, then the row opens and a visible focus ring is drawn around the summary in both the light and the dark theme, for every one of the six rows. Test: none automated. Checked by a person in both themes.
- `intro-names-the-rule-not-the-count` (limit) [AC-5] proves `intro-states-the-rule`: Given the key `slots_intro` of `site/i18n/{en,fr}/index.json`, when the sentence is read beside the slots it introduces, then it says what a slot and an empty one are, gives no number of empty ones, and holds the kept words. Test: none automated. Checked by reading both files.
- `row-that-lies` (limit) proves `follows-the-configuration`: Given a composition whose tracker module was replaced, when the site is built, then the build fails and names the row and both modules. Test: `tools/test_build_site.py`.

## Assessment

- `contracts` (irrelevant): Nothing is sent or received: it is one part of a page built ahead of time.
- `security` (irrelevant): It shows only public facts about the project, takes nothing in and changes nothing.
- `performance` (irrelevant): It draws six fixed rows.
- `personal-data` (irrelevant): Nothing about a person is kept, shown or sent.
- `errors` (irrelevant): A visitor only reads and opens rows, with nothing to load or fill in, so they meet no failure.
