# The run of seven steps on the home page

- icon: footprints
- area: The site
- uses: constraint/site-actor-colours
- uses: constraint/site-arrival-motion
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- leads: feature/site-slot-index (one scrolls down)
- sketch: sketches/site-run-horizon.html
- implemented: site
- impact: 2
- usage: 3

## Why

- `value`: For the visitor reading past the hero: a single run of seven steps, three carried by a human and four by an agent, so the split `feature/dev-flow` describes in words is seen in one glance. Someone who reads none of those words still sees the shape of the work.
- `measure`: Not instrumented today: neither scroll depth nor time on the section is tracked.

## Scope

- `what-it-does-not-own` (out): The seven steps belong to `feature/dev-flow`, which this section renders without implementing it. The legend's promise that swapping a module changes the shape of the line belongs to `feature/site-composer`. The composition output in `#install` and the per-module identities (`feature/site-module-pages`) share these files and not this section.
- `drawn-by-its-component` (out): `design/components/run-horizon/spec.md` owns how a step is drawn: the two variants, the two-line copy budget, and the refusals (scrolling sideways, a wash, more than one flare, a split by colour only, a third actor colour).

## Screen

### around: Place and legend

- `the-section`: `#flow` stands between the hero and `#slots`. It is read, not acted on: nothing in it is a control. It is reached by scrolling or by the `#flow` anchor.
- `follows-the-flow` answers `maintainability`: The steps are those of `feature/dev-flow`. A change to that path, or to who acts on it, corrects this section in both languages in the same pull request.
- `legend-in-digits`: `.run-legend` stands directly under the run on the horizon and above it on the rail. It states the ratio in digits, `3 of 7` and `4 of 7`, never by a position such as "above the line", because the rail has no line to be above.
- `three-moments`: Under the legend, the same three human steps are named in prose.

### steps: How steps are drawn

- `one-hairline`: The run (`.run`, one instance on the page) is a single hairline with human steps standing above it and agent steps hanging below, not seven boxed columns: the direction of `design/explorations/orbit.html`.
- `two-lines-per-step`: In both languages and at every width, a step's title holds on one line and its outcome on two. When it does not fit, the copy gives way, not the layout.
- `split-without-colour` answers `accessibility`: The split survives a reader who cannot tell the human blue from the agent coral, and a greyscale print: `.step-who` names the actor in words on every step, and the mark is filled or hollow rather than two colours of ring.
- `one-flare`: The only animated glow of the page is the pulse of the three human marks as they arrive: that step waits for you. Agent marks never pulse.
- `rail-on-a-narrow-screen`: Below the width that fits the horizon, the run is a vertical rail with the same seven marks in the same order.
- `wider-than-the-page`: The run is the only element of the page allowed past `--page-max`. It spends `--page-wide` only where the viewport pays for the extra out of its own margins, never out of the page's gutter.

## Technical

### checking: How it is checked

- `measured-in-a-browser` answers `observability`: `tools/check_run_horizon.py` renders the built pages in headless Chrome at nine widths in both languages and reads back the line counts, the marks, the actor words, the run's own edges and the legend's digits. CI does not run it: it is run by hand. It exits 2 and not 0 when it finds no browser: a check that passes because it could not run is worse than a missing one.
- `reduced-motion-is-read-not-run`: No script can prove that nothing blooms under reduced motion: forcing it is exactly what stops `.js` being set, so the path that would bloom is never under test. It is verified by reading the selectors: every animated descendant of the run appears in the `prefers-reduced-motion` block of `site/assets/style.css`, including `.step-dot`, a great-grandchild of the `.summon` container that a blanket `> *` reset misses.

## Criteria

- `two-lines-at-most` (nominal) [AC-1] proves `two-lines-per-step`: Given the site built by `tools/build_site.py`, when the run is rendered at every width from 390px to 1920px in English and in French, then every `.step-title` takes exactly one line, every `.step-out` at most two (the clause, and the board transition on its own line where there is one), and the layout was not widened to get there: the copy is what gave way. Test: `tools/check_run_horizon.py`.
- `three-of-seven-at-a-glance` (nominal) [AC-2] proves `one-hairline`, `rail-on-a-narrow-screen`, `legend-in-digits`: Given the run at a width that fits the horizon, when it is looked at rather than read, then exactly three marks stand above the line and four hang below, nothing has to be scrolled sideways to see all seven, below that width the run is a vertical rail with the same seven marks in the same order and the same three filled, and the legend states `3 of 7` and `4 of 7` in digits. Test: `tools/check_run_horizon.py`.
- `readable-without-colour` (a11y) [AC-3] proves `split-without-colour`: Given a reader who cannot distinguish the human blue from the agent coral, or a greyscale print, when any step is read, then `.step-who` names the actor in words on both variants (an agent step is labelled `agent`, never left blank), the human mark is filled where the agent mark is a ring, and no step depends on its side of the line to be understood. Test: `tools/check_run_horizon.py`.
- `one-animated-flare` (nominal) [AC-4] proves `one-flare`: Given the whole home page, when every `@keyframes` of `site/assets/style.css` is inspected, then exactly one animates a `box-shadow` and it is `bloom`; the only selector spending it contains `.step-human`, so the three human marks pulse on arrival, one idiom in three instances for the same state change (this step waits for you); the agent marks never bloom; and the standing lights (the primary control's glow, the limb's rim light, Hop's lit eye) are not animated, so are not flares. Test: `tools/check_run_horizon.py`.
- `at-rest-without-motion` (a11y) [AC-4] proves `constraint/site-arrival-motion.nothing-waits-for-a-script`, `reduced-motion-is-read-not-run`: Given a reader with `prefers-reduced-motion: reduce` or with JavaScript disabled, when the run loads, then no mark blooms, every step is readable from the first frame and the marks are in their resting state. Test: none automated. Verified by reading the selectors of the `prefers-reduced-motion` block in `site/assets/style.css`.
- `flow-changed` (limit) proves `follows-the-flow`: Given a pull request that adds a step to the path of a ticket, when it is reviewed, then the section shows that step in both languages, or the review asks for it. Test: none automated. Read the diff.

## Assessment

- `contracts` (irrelevant): Nothing is sent or received: it is one fixed part of a page.
- `security` (irrelevant): It shows only public text, takes nothing in and changes nothing.
- `observability` (treated): The layout check is run by hand and not by the automatic checks (measured-in-a-browser). Probability 2.
- `performance` (irrelevant): It draws seven fixed steps.
- `personal-data` (irrelevant): Nothing about a person is kept, shown or sent.
- `errors` (irrelevant): It is read and not acted on, with nothing to load, so a visitor meets no failure.
