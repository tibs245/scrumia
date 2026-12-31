# The page that composes a project

- icon: sliders-horizontal
- area: The site
- uses: constraint/site-slot-row (group = "composer-slot")
- uses: constraint/site-actor-colours
- uses: constraint/site-tokens-only
- uses: constraint/site-both-languages
- leads: feature/site-module-pages (a module is chosen in the catalogue below)
- leads: feature/site-start-page (the commands are copied)
- reached: anywhere
- sketch: sketches/site-composer.html
- implemented: site
- impact: 3
- usage: 3

## Why

- `value`: For a visitor deciding whether ScrumIA fits their project: the one place on the site where they act rather than read. They assemble a composition slot by slot and leave with the install commands and the `.scrumia/config.yaml` their choices produce, so "swap a module" becomes something they just did.
- `measure`: Not instrumented today: nothing tracks how far a visitor gets through the six slots or whether they copy an artifact.

## Scope

- `what-it-does-not-own` (out): The section reporting this repository's own composition is `feature/site-slot-index`, the run is `feature/site-run-horizon`, and the catalogue of modules under it is `feature/site-module-pages`. It applies the rules of `feature/modular-composition` to one screen and copies none.
- `run-by-ci-in-part` (out): What CI runs of `composer.js`, and what is checked instead, is in `feature/site-ground-and-shell`.

## Rules

### choosing: Choosing in each row

- `empty-is-an-offered-option`: Every slot can be left empty, and the cost of that absence is said in the voice of `feature/modular-composition` (the gap named, the next step proposed, work continuing). The five rows that take one module offer a `leave it empty` choice; `implementation` is emptied by checking nothing, its cost shown under the boxes. No sentence implies that the agents break.
- `never-asked-is-never-emitted`: A slot the visitor was never asked is not emitted as a decided absence, which is why `design` is a question here and not a silent default.
- `preset-is-method-only`: A preset answers the five rows that take one module, and nothing else: it neither ticks nor clears an implementation, an addition or the visitor's own module. A situation belongs to the whole project and a stack to one app, so no preset can know which languages a visitor writes.
- `no-stack-at-load`: No implementation is ticked when the page loads: a visitor who touches nothing never leaves with an app they did not ask for.

### additions: Modules past the six

- `additions-are-offered-not-asked`: The modules that fill no slot are offered past the six, and picking none is a complete composition, not an unanswered question. The kernel is not among them: it is installed whatever happens, and a choice that cannot be declined would misstate what the block is.
- `no-custom-slot`: There is deliberately no custom slot: the configuration has no slot key to write one into. A visitor wanting their own step contributes a directive to a register (`feature/local-extension`), which needs neither module nor slot.

### takeaway: The files you leave with

- `honest-install-claim`: No one-liner consumes a generated config, and the site claims none. It says what is true: commit the file, install the modules, run `scrumia-init`, which finds an existing `.scrumia/config.yaml` and verifies it instead of proposing one.
- `unknown-module-never-installed` answers `errors`: No install command is emitted for a module the site does not ship: it cannot know one, and one fabricated line makes the true ones unverifiable. The composition carries the module, and the emission says the omission rather than leaving it to be noticed.

## Screen

### choosing

- `assembling-not-filling-a-form`: `#composer` is drawn as a composition assembling: the six rows of a slot index, each answered by choosing, not a form being filled.
- `choosable-is-a-third-state`: The composer draws no slot of its own. It adds *choosable* to the row's filled and empty states, as `design/components/slot-index/spec.md` describes.
- `implementation-is-per-app`: `implementation` is the slot that repeats, so it is a row of checkboxes. Each of the five other slots is a row that takes one module. A module that fills no slot is offered once, on the additions shelf, whatever it adds.
- `told-apart-by-colour`: The fills of `#slots` report and are `--text-soft`; those of `#composer` record the visitor's decisions and are `--human`, because choosing is the one human act of the section.
- `consequence-said-three-times`: An emptied slot the project declares states its cost three times: in the option's description when deciding, in the open row's gap line after, and as a comment in the emitted YAML. The comment is the only one that survives being pasted into a repository.
- `keyboard-reaches-everything` answers `accessibility`: Every choice and both copy buttons work by keyboard alone, arrow keys stay inside one slot's radio group, and a focus ring shows in both themes.
- `presets-say-their-reach`: A sentence beside the presets says that they set the method only, and that the code is chosen in the `implementation` row. It shows and hides with them.

### additions

- `shelf-without-a-row`: The additions reuse `.shelf` and `.opt`, what the six rows open into, and nothing of the row: no sign, no leader, no fill, no `<details>`. Three of a row's five cells would have nothing true in them, and `design/components/slot-index/spec.md` refuses "a row with a claim where its question should be".
- `shelf-has-a-heading`: The additions carry a heading: without one, a shelf just after the sixth row looks like the body of an open row, and a visitor who left `design` open reads `scrumia-rules` as one of its options. The heading wears the label register of `.presets-label`, never `slot-name`'s, and labels the shelf's `role="group"`.
- `own-module-is-one-field`: The visitor's own module is one field taking the whole `<source>:<module>` key (`design/components/key-entry/spec.md`), not a name plus an origin, a pairing ADR-0021 rejects. A picker cannot do it: the set of prefixes is open, and a picker always has a value, so a name with no source could never be typed, nor refused.
- `field-has-a-real-label` answers `accessibility`: The field is drawn by a component of `design/components/`, and its label is not the placeholder alone.

### takeaway

- `takeaway-is-two-files`: The choices are written into two artifacts, the install commands and `.scrumia/config.yaml`, each with its own copy button.

## Contract

### takeaway

- `config-shape` answers `contracts`: The emitted YAML has the shape of ADR-0021 and `feature/modular-composition`, not of a consuming module's template: a `project:` block with `name` and `repo`; a `modules:` mapping of the modules the project runs; one `apps[]` entry per chosen stack with `name`, `path`, `type` and its own `modules:` mapping.
- `every-key-has-a-source` answers `contracts`: Every key is `<source>:<module>`, with no bare name and no exception: a bare name is a key nothing resolves. For a module this site ships the source is `tibs245/scrumia`, the marketplace the install block adds. Each value is an empty mapping.
- `no-settings-no-params`: The composer never emits `settings:`, nor `params:` under a key: each module's setup skill writes those, and `scrumia-init` filling them in later is not drift.

### entries: What the file lists

- `addition-is-an-ordinary-key`: A module filling no slot is one more entry of `modules:`, indistinguishable from the others, because the mapping records no slot.
- `own-module-in-the-config-only`: The visitor's own module is emitted among the others under the same grammar. A key that does not match it is refused, a name with no source included: an unsourced name is not assumed published.
- `refusal-says-how-to-write-it` answers `errors`: Under the field, a refused key says that it was not added and shows the three ways a source is written. It says so when the person leaves the field, never while they type, and an empty field is refused nothing.
- `key-emitted-once`: A key a chosen module already put in the mapping is emitted once, because a duplicate key silently overwrites in whatever parses the file. The same name under another source is another module and stands beside it.
- `absence-is-a-comment`: An absent capability has no key: a slot left empty is a comment carrying the consequence its row stated, where the module would have been keyed. An app with no module carries it on its empty mapping, and an app that keeps an implementation module carries none: its mapping already names what runs. The order of the rows is a courtesy; no reader takes meaning from a key's position.
- `no-app-is-written`: With no stack chosen, the file carries `apps: []` with what it costs as a comment on the same line. A missing key would not tell an app nobody chose from an app somebody forgot.
- `empty-composition-still-emitted`: Emptying every project-level slot gives a `modules:` key with its five comments and no entry: the empty composition in the rows' own words, not a file that failed to generate.

## Technical

### additions

- `shelf-is-derived` answers `maintainability`: `tools/build_site.py` builds one option per `site/modules.json` entry that fills no slot, minus the kernel, whose value is the module's name. `composer.js` holds no list of them, so a new module reaches the shelf on the build that adds it.

### noscript: Choosing without a script

- `choosing-needs-no-script` answers `reliability`: `<details>` owns what is open, native radios and checkboxes what is chosen, and CSS `:has()` which fill the row reports. Script writes the two artifacts and nothing else; without it they are pre-rendered in the template for the default composition, so the takeaway is never stale or empty.
- `free-entry-needs-script` answers `reliability`: The field for the visitor's own module needs script, because text cannot become YAML through `:has()`, and a field that silently does nothing is worse than none. It stays hidden until the root carries `.has-js`, set by the inline script of `<head>`. That marker is not `.js`, which is also withheld from a reader asking for reduced motion: a motion preference must not cost a capability.
- `presets-need-script` answers `reliability`: The row of presets needs script, so it is hidden without it, by `.presets { display: none }` and `.has-js .presets`. Never `.js`: a reader asking for reduced motion keeps the presets.

## Criteria

- `a-composition-assembles` (nominal) [AC-1] proves `assembling-not-filling-a-form`, `constraint/site-slot-row.anatomy`: Given `#composer`, when it is inspected, then it draws six rows with the anatomy of the slot index, sign, name, question, leader and fill, one per slot; no `<fieldset>`, `<legend>` or step number is there; and every row's fill restates the current composition, so answering a question changes what the index says rather than adding to a list of answers. Test: none automated. Checked by a person on the page.
- `empty-is-a-choice-with-its-cost` (nominal) [AC-2] proves `empty-is-an-offered-option`, `consequence-said-three-times`, `constraint/site-slot-row.empty-row`: Given any of the five slots that take one module, when its row is opened, then `leave it empty` is among its choices and its description states what the absence costs, a named degradation and never a claim that the agents break; when it is chosen, the row falls to the empty state and the YAML carries the same consequence as a comment. Given `implementation` with nothing checked, then its cost is shown under the boxes. Test: `tools/test_composer.py`, `test_ac6_no_slot_is_answered_without_being_asked` (the consequence of each option; the row's empty state is looked at by a person).
- `comments-start-with-a-hash` (limit) [AC-2] proves `absence-is-a-comment`: Given a comment emitted for an absence, when the file is parsed, then it starts with `#`: a comment that lost it is read as configuration. A project-level comment is the whole of its line; the one of an emptied app trails its `modules: {}` on the same line, which a lost marker turns into a parse error. Test: `tools/test_composer.py`, `test_ac6_no_slot_is_answered_without_being_asked`.
- `no-note-beside-a-present-module` (limit) [AC-2] proves `absence-is-a-comment`: Given an app that keeps an implementation module and nothing else, when its block is emitted, then it carries no comment. Test: none automated. Checked by reading the emitted file.
- `artifacts-match-the-rows` (nominal) [AC-3] proves `config-shape`, `every-key-has-a-source`, `takeaway-is-two-files`: Given a composition chosen in the composer, when the two artifacts are read, then the install block lists `/plugin install` for the kernel and exactly the modules chosen in the rows and the additions, and the config has `project:`, one `<source>:<module>` key in `modules:` per module chosen, and one `apps[]` entry per chosen stack with `name`, `path`, `type` and its own `modules:`; no key is emitted for an empty slot and none is a bare name; each artifact has its own copy button, which copies that artifact's text; and with JavaScript disabled both still show the default composition's real output. Test: `tools/test_composer.py`, `test_ac3_install_block_matches_the_rows`, `test_ac3_config_block_matches_the_rows`, `test_ac3_every_key_is_source_qualified` and `test_ac3_every_stack_installs_a_module_that_exists` (the pre-rendered artifacts, and the module of each stack; copying is tried by a person).
- `keyboard-and-both-languages` (a11y) [AC-4] proves `keyboard-reaches-everything`, `constraint/site-both-languages.same-keys-in-every-language`: Given a reader operating by keyboard alone, when they tab through the composer, then every row's summary, every radio and checkbox and both copy buttons are reachable, arrow keys cycle within one slot's radio group and not across slots, and a visible focus ring is drawn in both themes; the same holds on the French page, where every string comes from `site/i18n/fr/index.json` and no English text is hard-coded in the template or in `composer.js`. Test: none automated. Checked by a person on both pages and in both themes.
- `two-accordions` (limit) [AC-5] proves `constraint/site-slot-row.native-accordion`: Given `#slots` and `#composer`, drawn with the same component, when a row is opened in one, then no row closes in the other, because the composer's rows are grouped under `name="composer-slot"` and never under `name="slot"`. Test: `tools/test_composer.py`, `test_ac5_the_two_indexes_stay_two_accordions`.
- `no-silent-absence` (limit) [AC-6] proves `absence-is-a-comment`, `never-asked-is-never-emitted`: Given the emitted `.scrumia/config.yaml`, when a slot's module is named by no key of `modules:`, then a row offered that absence and the visitor or a preset selected it, `design` included, and the absence is stated as a comment, because the mapping's silence reads the same for a slot refused and a slot forgotten. It is checked on each option that causes an absence, since the default composition answers each of these five slots. Test: `tools/test_composer.py`, `test_ac6_no_slot_is_answered_without_being_asked`.
- `tracker-of-your-own-is-a-gap` (limit) [AC-6] proves `empty-is-an-offered-option`: Given `a tracker of your own` chosen, when the config is emitted, then its comment names the gap and the next step rather than a decision to go without: it is an absence for today and a future presence, not a refusal. Test: none automated. Checked by reading the emitted comment.
- `choosing-without-javascript` (limit) [AC-7] proves `choosing-needs-no-script`: Given a reader with JavaScript disabled, when they open a row and pick an option, then the row opens on the native toggle, the radio or checkbox is checked on click alone, and the fill updates to the chosen option through CSS `:has()`; no state above the pre-rendered artifacts needs script. Test: none automated. Checked by a person with JavaScript off.
- `fills-read-as-decisions` (nominal) [AC-8] proves `told-apart-by-colour`: Given `#slots` on the home page and `#composer` on its own, when a filled row is inspected in each, then the fill of `#slots` computes to `--text-soft` and that of `#composer` to `--human`, in both themes. Test: none automated. Checked by reading the computed styles.
- `extended-past-the-six` (nominal) [AC-9] proves `additions-are-offered-not-asked`, `shelf-without-a-row`, `addition-is-an-ordinary-key`: Given a visitor who answered the six slots, when they look for a module that adds a capability without replacing one, then the composer offers the modules that fill no slot as additions, not as one more slot; picking one changes both artifacts, the install commands and one more key of `modules`; leaving all unpicked is a complete composition; and the block carries no sign, no leader, no fill and no `<details>`. Test: `tools/test_composer.py`, `test_ac9_the_shelf_offers_every_module_that_fills_no_slot` and `test_ac9_the_additions_block_is_a_shelf_not_an_eighth_row` (what is offered and how it is drawn; that picking one changes both artifacts is tried by a person).
- `own-module-only-in-the-config` (nominal) [AC-10] proves `own-module-in-the-config-only`, `unknown-module-never-installed`, `key-emitted-once`: Given a visitor who runs a module this site has never heard of, when they name it in the additions block with its source, then it appears in `modules` keyed `<source>:<module>` like every other entry; no install command is emitted for it; an entry that does not match `<source>:<module>` is refused; a key a chosen module already put there is emitted once, and the same name under another source stands beside it. Test: `tools/test_composer.py`, `test_ac10_the_visitors_own_module_reaches_the_config_and_only_the_config` and `test_ac10_a_key_with_no_source_is_refused` (the code of `composer.js` and its key pattern are read, not executed; the emitted entry is looked at by a person).
- `free-entry-absent-without-script` (limit) [AC-11] proves `free-entry-needs-script`: Given the page with JavaScript disabled, when the additions are rendered, then the free entry is not present and every other choice, the six rows and the shelf, still works through `:has()` alone; given the page with script, then the free entry is the last option of the shelf and reveals its field only when checked, so the section at rest holds no empty box, which would make it read as a form being filled. Test: `tools/test_composer.py`, `test_ac11_the_free_entry_is_the_only_thing_gated_on_script`.
- `presets-survive-reduced-motion` (a11y) proves `presets-need-script`: Given the composer page with JavaScript and `prefers-reduced-motion: reduce`, when it is read, then the row of presets is visible and choosing one changes the composition, in both languages; and no rule under `.js` shows what the stylesheet otherwise hides. Test: `tools/test_composer.py`, `test_no_control_is_gated_on_the_motion_class`, and `tools/test_site_motion.js`.
- `preset-leaves-the-code-alone` (nominal) proves `preset-is-method-only`, `presets-say-their-reach`: Given Rust ticked, when any of the four presets is chosen, then the five rows that take one module follow it, Rust stays the only implementation ticked and the config still declares its app; and beside the presets a sentence says they set the method only, in both languages. Test: `tools/test_composer.py`, `test_presets_set_the_method_only`, and `tools/test_site_motion.js`.
- `nothing-ticked-at-load` (limit) proves `no-stack-at-load`, `no-app-is-written`: Given the page just loaded, with or without JavaScript, when it is read, then no implementation is ticked, no implementation module is installed, and the config holds `apps: []` followed by a comment that says what it costs; the two artifacts are the same with and without JavaScript. Test: `tools/test_composer.py`, `test_no_stack_is_chosen_at_load`, and `tools/test_site_motion.js`.
- `refused-key-explained` (limit) proves `refusal-says-how-to-write-it`: Given a name typed without a source, when the field is left, then the sentence under it says it was not added and shows `local:`, `shared:` and `owner/repo:`; emptied, the field says nothing. Test: none automated. Checked by a person on the page, in both languages.

## Assessment

- `security` (irrelevant): It takes in no secret and changes nothing on a server: the choices only write two texts in the visitor's own browser.
- `performance` (irrelevant): It handles six rows and a short list of modules on the visitor's machine, so nobody waits for it.
- `reliability` (treated): CI runs the composer script only through `tools/test_site_motion.js`, for what that file checks, so the rest of it can break unseen (feature/site-ground-and-shell, scripts-run-by-one-ci-check). Probability 2.
- `personal-data` (irrelevant): Nothing about a person is kept or sent: the choices stay on the page and in what the visitor copies.
- `accessibility` (treated): Keyboard use is only checked by a person, with no automatic test. Probability 2.
