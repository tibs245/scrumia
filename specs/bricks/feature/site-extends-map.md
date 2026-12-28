# The extensions, on the reference page

- icon: network
- area: The site
- uses: constraint/site-shows-what-runs
- uses: constraint/site-absence-in-words (thing = "A register with no contribution", words = "no contribution")
- uses: constraint/site-actor-colours
- uses: constraint/site-arrival-motion
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- leads: feature/site-module-pages (the link to the catalogue is followed)
- reached: anywhere
- sketch: sketches/site-extends-map.html
- implemented: site
- impact: 2
- usage: 2

## Why

- `value`: For a reader deciding whether ScrumIA bends to their project without being forked. Slots answer what can be replaced; without this section, a reader whose need is not a slot concludes that nothing can be added.
- `one-claim`: The section argues one thing, which the slot section cannot: a project extends ScrumIA without replacing anything and without forking anything. A skill declares where it can be extended, any module contributes, and nothing is stored, so nothing goes stale.
- `origin`: The gap it closes was counted: `extends` appeared twice on the whole home page and not once in the reference.

## Scope

- `renders-a-rule-it-does-not-own` (out): What a register, a directive and a contribution are, what a contribution may name and the order the table renders in belong to `feature/modular-composition`. This section renders them, states none of them and does not implement them. The figure is drawn from the mechanism as that feature describes it; when the mechanism changes the figure is wrong, not stale.
- `not-a-tutorial` (out): It does not teach how to write a contribution: that belongs to the reference and to each module's documentation. It ends by pointing at that section of the same page, and stops.
- `beside-the-slots` (out): `feature/site-slot-index` answers what can be replaced, this section what can be added without replacing anything. Neither restates the other, and a reader of one can reach the other.
- `locations-are-elsewhere` (out): The three locations a contributing module may live in (`feature/local-extension`) are deliberately absent: a second mechanism in the figure is how the empty register gets dropped to make room. They are in the documentation of the repository.

## Rules

- `shown-not-asserted`: The claim is carried by showing the mechanism, never by asserting it (`design/identity.md`). It is the most tempting place on the site to break that, because the mechanism is abstract and an assertion would be shorter.
- `no-count-that-rots` answers `maintainability`: A number of registers, modules or directives is generated with the page or is not written: the composition changes.

## Screen

### place: Where the section sits

- `before-writing-a-module`: `#extends` stands on the reference page, after the rules of code and just before how to write a module: whoever reads it is about to extend something, and the next section says how.
- `not-for-a-newcomer`: It is neither on the home page nor beside `#slots`: a newcomer first needs what can be replaced, and the mechanism is for whoever already uses ScrumIA. It links to `#slots`.
- `three-beats`: The claim in one line, then the figure, then one real table. A reader who stops after the first has still received the argument; the third keeps the second honest, because a diagram of a mechanism nobody sees running is a claim with a picture on it.

### figure: What the drawing shows

- `three-facts-in-the-figure`: Three labelled columns, the idiom `design/identity.md` names: declares, register, contributes: a skill declares a register without naming who fills it; several modules contribute to that register, none naming the skill; a register carries nothing, as a legitimate outcome.
- `no-edge-between-the-outer-columns`: Nothing joins the declaring skill and the contributing modules but the register, and the absence of an edge between them is the honest drawing.
- `empty-register-is-real`: The empty register shown is one this repository really opens and nobody fills, such as `sprint`. It is the fact that tells this mechanism from a plugin registry.
- `computed-by-position`: That the table is computed when asked and stored nowhere is not drawn, because a table beside some modules reads as taken from somewhere. Position carries it: under the columns the invocation `scrumia-extends implement`, and under it the table as its output.
- `prose-says-it-too` answers `accessibility`: Whatever the figure shows is also in the section's prose, and its text alternative describes the mechanism, not the shapes.
- `three-column-table`: The table lists the directives a register really carries in this repository: directive, what it says, which module it came from. Not the path of the fragment, which the tool also prints: it is for an agent, and is the column that would force a sideways drag.

### look: Colours, motion and shape

- `accent-on-the-invocation`: Columns are in `--text` and `--text-soft`; `--accent` is spent on exactly one element, the invocation, the point the mechanism's own claim turns on.
- `mechanism-takes-no-actor-colour`: A register, a skill, a module or a file is mechanism, not an actor: neither `--agent` nor `--human` applies in this section. The site already had to undo the agent's colour on a file once.
- `motion-carries-the-order`: The columns arrive on `--stagger` and the table after the invocation: causality is motion's job (`design/identity.md`, decision 2). A section whose central fact is temporal and in which nothing moves is mute, which is a defect here. Motion is arrival only, and its absence costs nothing but that cue.
- `nothing-opens-or-closes`: No disclosure, no tab, no state beyond what the page loads with. `#slots` earns its `<details>` by six rows with long answers; three beats and one figure do not.
- `html-not-svg`: The figure is HTML and CSS. Inline SVG on this site means Hop, and the other mechanism figure, the run, is HTML: SVG would mean both the character and the diagram.
- `turns-never-scrolls` answers `accessibility`: Below the width where three columns fit, the figure becomes a vertical list, each register then its contributors indented under it: same rows, same order, same words, nothing cut. A column that fell off would take half the argument with it. Only the table may scroll, inside the existing `.table-wrap`.

## Technical

- `no-mechanism-of-its-own`: The section is generated by the same build as every other.

## Criteria

- `mechanism-shown` (nominal) [AC-1] proves `shown-not-asserted`, `three-beats`: Given `#extends` as rendered, when it is read, then it shows a skill declaring a register, more than one module contributing to it and a table of real directives, and nowhere states that a project extends without forking as a bare assertion without the mechanism producing it. Test: `tools/test_extends_map.py`, `test_ac1_mechanism_not_a_bare_claim`.
- `every-name-is-real` (nominal) [AC-2] proves `constraint/site-shows-what-runs.nothing-illustrative`: Given the figure and the table, when each module, register and directive named is checked against this repository's composition, then all exist and none is illustrative. Test: `tools/test_extends_map.py`, `test_ac2_every_name_is_real`.
- `empty-register-appears` (nominal) [AC-3] proves `empty-register-is-real`, `constraint/site-absence-in-words.never-left-out`, `constraint/site-absence-in-words.said-in-words`: Given at least one register of this repository carrying no contribution, when the section is rendered, then that state is shown and said in words as a legitimate outcome, not omitted and not drawn only as an absence of lines. Test: `tools/test_extends_map.py`, `test_ac3_empty_register_is_named_not_omitted`.
- `reaches-reference-and-slots` (nominal) [AC-4] proves `not-a-tutorial`, `beside-the-slots`: Given a reader who has finished the section, when they look for how to write a contribution, then the section points at where it is explained rather than explaining it, and a path exists from here to the slot section and back. Test: `tools/test_extends_map.py`, `test_ac4_reaches_reference_and_slots` (the way out; the way back is not tested).
- `legible-without-script` (limit) [AC-5] proves `nothing-opens-or-closes`, `constraint/site-arrival-motion.nothing-waits-for-a-script`: Given JavaScript disabled, when the section is loaded, then the claim, the figure and the table are present and readable, and nothing needs interaction to be understood. Test: `tools/test_extends_map.py`, `test_ac5_legible_with_no_script`.
- `both-themes-through-tokens` (a11y) [AC-6] proves `constraint/site-tokens-only.values-from-the-tokens`: Given the page rendered in each theme, when the figure is inspected, then it carries no literal colour, spacing or duration, every value comes from `design/tokens.css`, and every stroke and label remains legible in both. Test: `tools/test_extends_map.py`, `test_ac6_tokens_only` (the literals; legibility is looked at by a person).
- `figure-turns` (limit) [AC-7] proves `turns-never-scrolls`: Given a viewport narrower than three columns need, when the page is displayed, then the figure is a vertical list, each register followed by its contributors indented under it, with the same rows, order and words, nothing cut or off-screen; neither the figure nor the page body scrolls sideways, and only the table may scroll inside its own container. Test: `tools/test_extends_map.py`, `test_ac7_turns_rather_than_scrolls` (the stylesheet and the single `.table-wrap`; the rendered page is looked at by a person).
- `figure-not-the-only-carrier` (a11y) [AC-8] proves `prose-says-it-too`, `computed-by-position`: Given a reader who cannot see the figure, when the section is read as text, then its three facts, and the fourth carried by the position of the invocation, are each stated in the prose or in the figure's text alternative, which describes the mechanism rather than the shapes. Test: `tools/test_extends_map.py`, `test_ac8_figure_is_not_the_only_carrier`.
- `changed-mechanism-makes-it-wrong` (limit) [AC-9] proves `renders-a-rule-it-does-not-own`: Given a change to what `feature/modular-composition` states about registers, contributions or rendering order, when it is reviewed, then this section is named among what the change invalidates and treated as stating something no longer true rather than as pending work, and the names and rows shown are checked again as in `every-name-is-real`. Test: none automated. A review obligation, on purpose: a build can check that names exist, it cannot compare the meaning of a spec with a figure.
- `no-hard-written-count` (limit) [AC-10] proves `no-count-that-rots`: Given the section as written, when it is checked for claims about the composition, then any count of registers, modules or directives is generated with the page and none is written into the prose. Test: `tools/test_extends_map.py`, `test_ac10_no_count_that_rots`.

## Assessment

- `contracts` (irrelevant): Nothing is sent or received: it is one part of a page built ahead of time.
- `security` (irrelevant): It shows only public facts about the project, takes nothing in and changes nothing.
- `performance` (irrelevant): It is one small fixed figure and one table, built ahead of time.
- `maintainability` (treated): No automatic check sees the figure become wrong when the mechanism changes (criterion changed-mechanism-makes-it-wrong). Probability 2.
- `personal-data` (irrelevant): Nothing about a person is kept, shown or sent.
- `errors` (irrelevant): Nothing is loaded, chosen or opened here, so a visitor meets no failure.
