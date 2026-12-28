# The hero of the home page

- icon: megaphone
- area: The site
- uses: constraint/site-arrival-motion
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- leads: feature/site-start-page (the filled button is chosen)
- leads: feature/site-run-horizon (one scrolls down)
- reached: start
- sketch: sketches/site-hero.html
- implemented: site
- impact: 3
- usage: 4

## Why

- `value`: For a first-time visitor on the home page: what ScrumIA is, stated plainly enough that they understand it and want to know more rather than leave. Every other section is read only if the hero earns the scroll past it.
- `search-result`: The headline and the lead are also what a search result shows before anyone visits.
- `measure`: Not instrumented today: neither search impressions nor time spent below the fold is tracked.

## Scope

- `only-the-hero` (out): The feature is the hero alone, built in the direction of `design/explorations/orbit.html`. What stands below it belongs to `feature/site-slot-index`, `feature/site-run-horizon` and the others, the header to `feature/site-ground-and-shell`, and the human and agent colour rule to `constraint/site-actor-colours`.

## Rules

### actions: Buttons and figures

- `counts-are-computed` answers `maintainability`: The three figures of `.counts` are counted when the site is built, never typed: the modules from `.claude-plugin/marketplace.json`, the slots from the rows the page shows, the human touchpoints from the moments it describes. A figure that counts nothing fails the build.

## Screen

- `no-actor-colour`: The hero never spends `--human` or `--agent`, only `--accent`, the text colours and the surfaces. It does not anticipate the actor colour rule either way.
- `one-state`: There is no empty, loading or error state: the hero renders from the build or not at all.

### actions

- `two-controls`: `.cta-row` holds one filled `.btn-primary`, leading to the page that installs (`start.html`), and one `.btn-ghost`, leading to the download of the studio. A screen carries one filled control, not one per section (`design/components/button/spec.md`).

### words: What you first read

- `reading-order`: Eyebrow, headline, lead, controls, Hop, counts; in both languages, at the top of the home page.
- `copy`: An eyebrow, a three-line headline at architecture scale and one sentence of lead, in plain text with no component.
- `authored-breaks`: The headline's breaks are authored: `hero_title` carries `<br>` where a line ends, in both languages, and no `text-wrap: balance` replaces that choice. A change of copy checks the outline of the lines again in both languages.
- `no-emphasised-word`: The headline emphasises no word when its clauses are parallel: pointing at one of three equals makes the other two read as lesser. The filled control is then the hero's only accent (`design/identity.md`, decision 4).
- `headline-agrees-with-the-page`: The headline states no model of the composition that a section further down contradicts. It is checked against what `#slots`, or its successor, describes.

### mascot: The mascot arriving

- `hop`: `.hero-figure` shows Hop at default size, its first appearance on the site (`design/components/hop/spec.md`: its states, its sizes, what it refuses).
- `ring-first`: The ring (`.hero-figure`) is visible from the first frame and never waits behind the fade of the rest. The eyebrow, headline and lead fade in after it, never before: motion stands for causality (`design/identity.md`, decision 2), and Hop arriving before anything summoned it is the one order this page never shows.
- `hop-arrives-once`: Hop's arrival (`.hop-arrive`) plays once, only under `.js`, and never loops: `.hop-loop` is for previews.

- `slots-dock`: Once Hop stands, the names of the six slots leave the centre and take their place on the ring, once. They are decoration, hidden from a screen reader, which reads the slots in their own section, and they are left out where the figure stands above the headline.

## Criteria

- `renders-with-its-breaks` (nominal) [AC-1] proves `authored-breaks`: Given the site built by `tools/build_site.py`, when the English and French home pages are read, then the hero has no unresolved template token and the authored `<br>` breaks land in the same place whatever the viewport width, with nothing re-wrapped by `text-wrap: balance`. Test: none automated. Checked by a person on the built pages, in both languages and at several widths.
- `one-filled-control` (nominal) [AC-2] proves `two-controls`: Given the rendered hero, when every control in it is inspected, then exactly one carries `.btn-primary`, and no other element in the hero's viewport is filled with the accent colour. Test: none automated. Checked by a person on the page.
- `counts-match-the-page` (limit) [AC-3] proves `counts-are-computed`: Given the built home page in either language, when the three figures of `.counts` are read, then they equal the number of modules in the marketplace, of slot rows and of human moments on that page. Test: `tools/test_build_site.py` > `test_the_hero_counts_what_the_page_shows`.
- `arrival-plays-once` (a11y) [AC-4] proves `ring-first`, `hop-arrives-once`: Given a reader with JavaScript and no reduced-motion preference, when the hero loads, then the ring is visible from the first frame and not faded in with the rest, Hop's segments and eye animate in once inside it under the same `.js` class the shell sets and never repeat, and the eyebrow, headline and lead fade in after the ring, never before. Test: none automated. Checked by a person in a browser.
- `assembled-without-motion` (a11y) [AC-4] proves `hop-arrives-once`, `slots-dock`, `constraint/site-arrival-motion.nothing-waits-for-a-script`: Given a reader with JavaScript disabled or `prefers-reduced-motion: reduce`, when the hero loads, then Hop is already assembled with its eye lit, the six names are in their place and nothing travels. Test: none automated. Checked by a person with each setting.
- `no-actor-colour-spent` (nominal) [AC-5] proves `no-actor-colour`: Given the rendered hero, when the colour every element spends is inspected, then none uses `--human`, `--human-surface`, `--agent` or `--agent-surface`, and only `--accent`, the text colours, `--ground`, the surfaces and their borders appear. Test: none automated. Checked by reading the styles applied.
- `headline-matches-the-sections` (limit) [AC-6] proves `headline-agrees-with-the-page`: Given the rendered headline and the sections that follow it, when the model it states is compared with the one `#slots` (or whichever section describes the composition) shows, then it names no capability, count or relationship they contradict; a headline still reading "every capability is a slot" fails once any section of the page describes a capability filling no slot. Test: none automated. Checked by a person reading the page.

## Assessment

- `contracts` (irrelevant): Nothing is sent or received: it is text and two links built ahead of time.
- `security` (irrelevant): It shows only public text, takes nothing in and changes nothing.
- `personal-data` (irrelevant): Nothing about a person is kept, shown or sent.
- `errors` (irrelevant): It is built ahead of time, with nothing to load or fill in, so a visitor meets no failure.
