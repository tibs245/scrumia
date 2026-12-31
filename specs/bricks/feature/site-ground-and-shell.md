# The ground and the shell of the site

- icon: panels-top-left
- area: The site
- uses: constraint/site-tokens-only
- uses: constraint/site-actor-colours
- uses: constraint/site-arrival-motion
- uses: constraint/site-both-languages
- reached: anywhere
- sketch: sketches/site-ground-and-shell.html
- implemented: site
- impact: 3
- usage: 4

## Why

- `value`: For every visitor, in either theme, either language, with or without JavaScript: the ground everything else is read on, legible and complete whatever their system or preferences ask for. Every other feature of the site is read through this one, so a broken shell undermines all of them at once.
- `measure`: Not instrumented today: neither legibility nor completion is tracked.

## Scope

- `scope` (in): Everything on the site that is not a section: the tokens the pages are written in, the lit ground, and the chrome (header, footer, skip link, theme toggle, arrival gate). The direction adopted is `design/explorations/orbit.html`. What stands on the ground belongs to the features of the sections and pages: `feature/site-hero`, `feature/site-run-horizon`, `feature/site-slot-index`, `feature/site-composer`, `feature/site-extends-map`, `feature/site-start-page`, `feature/site-studio-page` and `feature/site-module-pages`.
- `technical-only` (out): It has no Business parent and carries no business rule, only what keeps an interface honest across two themes, two languages and a reader without JavaScript.
- `no-personal-data` (out): The feature processes no personal data, so retention, rights and consent do not apply: asserted, not omitted. There is no payment, no user content and no regulated sector either.
- `where-the-decision-lives` (in): `design/identity.md` and `design/components/hop/spec.md` carry this decision day to day. The residual risk and its acceptance are recorded here, because neither of those is a legal file.

## Rules

### themes: Light and dark themes

- `theme-choice-wins`: The theme toggle overrides the system preference in both directions, and the choice survives a reload. Without a choice, the page follows the system.
- `contrast-in-both-themes` answers `accessibility`: Every pair of tokens a page lays one on another meets its WCAG 2.1 minimum in light and in dark: 4.5:1 for body text, 3:1 for a boundary that carries meaning.

### brand: Staying clear of Anthropic

- `why-a-legal-risk`: ScrumIA is a marketplace that distributes Claude Code plugins, uses a palette inspired by Claude Code's but, after the first mitigation, distinct from it, and ships an original mascot. That combination sits close enough to the edge of nominative fair use that the residual risk needs a name and an owner. It is a trademark risk, not a data-protection one.
- `named-never-affiliated`: Claude Code and Anthropic are third-party marks. ScrumIA may name them ("a Claude Code plugin marketplace" is accurate, necessary and protected as nominative fair use), but it may not imply sponsorship, endorsement or affiliation that does not exist.
- `the-risk-is-the-stack`: Each element alone (naming the platform, a warm accent of ScrumIA's own) sits well inside fair use. The risk is the stack: a Claude-adjacent warm accent, on the mascot, on a marketplace that distributes Claude Code plugins, read together, signals "official" more than any one part does: the very affiliation it may not imply.
- `own-accent`: First mitigation, like the two others required by the business role's review: the accent is ScrumIA's own token value, not Anthropic's identifiable brand hex. The `--human` and `--agent` pair is not Claude Code's own coral: `design/tokens.css` carried the hex values `9E4517` and `F0996F` when verified. The brand's code is written nowhere in the repository, `design/identity.md` included: it names the inspiration in words.
- `non-affiliation-statement`: Second mitigation: the footer of every page, in both languages, says plainly that ScrumIA is not affiliated. The string is `footer_non_affiliation` in `site/i18n/{en,fr}/common.json`.
- `no-anthropic-mark`: Third mitigation: no Anthropic mark, wordmark or mascot likeness. When verified, no Anthropic-branded asset, logo or wordmark existed anywhere in the repository. Hop carries no anthropomorphism and belongs to the Claude Code ecosystem through colour only (`design/components/hop/spec.md`).

### acceptance: Who accepted the risk

- `residual-risk-accepted-by-the-owner`: The business role found this compliant with reservations and declined to sign the residual risk alone. Under the three mitigations it is acceptable, and the acceptance belongs to the project owner (tibs245), not to whoever writes this text.
- `how-the-acceptance-takes-effect`: Recorded on 2026-08-09: the owner's own merge of the pull request carrying this text is that acceptance. If a pull request in this flow is ever merged by an agent instead, an explicit sign-off comment from him on the closing issue is required; a merge alone does not carry it.
- `acceptance-is-conditional`: The acceptance holds as long as the brand's colour code stays out of `design/identity.md`, and does not carry forward automatically if it comes back or if a later change adds a fourth element to the stack (a claim of endorsement, a shared name, an Anthropic asset): the business role is then asked again.

## Screen

### backdrop: Background and header

- `lit-not-filled`: The page sits on a fixed halo of two washes, near and far, standing for one cold light source behind it, plus a masked grid that belongs to peripheral vision and disappears wherever text sits. The page scrolls past the light; the halo does not move with the content.
- `washes-are-mixed`: Both washes are `color-mix()` derivations of themed tokens (`--halo-near`, `--halo-far`, `--grid-line`), never a flat fill. `--halo-far` is mixed from `--sky`, not from `--human` or `--agent`.
- `header-rail`: With a pointer that hovers, a rail is the header's one accent mark: it stands under the current page's link, moves under the link pointed at or focused, and slides back (`design/components/site-header/spec.md`). Under reduced motion it changes place without travelling.
- `static-underline`: On a touch device or without script, the current page keeps a static accent underline.
- `label-register` answers `duplication`: The mono, uppercase, faint label that names what the nearby controls are for is one component, `design/components/label-register/spec.md`; its call sites consume it and do not restate it.

## Technical

### themes

- `theme-before-first-paint`: The saved theme is applied by an inline script in `<head>`, the only point before anything has painted, so there is no flash of the wrong one. The deferred `theme.js` only owns the toggle afterwards.
- `transitions-frozen-on-toggle`: `theme.js` sets `data-theme-switching` on the root, flips the theme, reads a computed style to force the recalculation, and clears the attribute on the next task. Without it, a transition already running on a property resolved through `light-dark()` is not re-resolved and keeps the previous theme's colour for good.
- `style-read-is-not-dead-code`: That synchronous style read is what makes the freeze work; if a build step is ever introduced, it is protected from minification.
- `browser-floor`: The palette is written with `light-dark()` and the washes with `color-mix()`: Chrome and Edge 123, Firefox 120, Safari 17.5. This floor is a deliberate bet.
- `below-the-floor` answers `reliability`: Below it, every `var(--token)` carrying an unsupported `light-dark()` is invalid at computed-value time and falls back to inherited or initial: the page is unstyled default text. Content, layout, navigation and the behaviour without JavaScript survive; the identity does not.
- `no-second-palette` answers `duplication`: There is no `@supports` fallback: the invalidation happens where `var()` is substituted, so a guard would need a second full palette, the duplication `palette-written-once` prevents. If the floor must drop, a build step expands the pairs; nobody keeps a second copy by hand.

### backdrop

- `new-token-says-what-for`: A token added to `design/tokens.css` for the site's direction carries a comment saying what it is for.
- `pairs-declared-with-their-use` answers `maintainability`: `tools/check_contrast.py` measures only the pairs it is told about. Whoever lays one token on another for the first time in `site/assets/style.css` adds the row to `PAIRS` in the same pull request.

### checks: What automatic checks cover

- `scripts-run-by-one-ci-check` answers `observability`: CI runs the site's scripts only through `tools/test_site_motion.js`, for what that file checks: what stays visible and still on the French pages, the studio window, the composer's presets under reduced motion, and the two files the composer writes at load and once a stack is ticked. The rest of what `composer.js`, `header.js`, `motion.js`, `theme.js` and the inline `<head>` script do can break unseen. The gap is accepted, not closed.
- `every-script-is-parsed` answers `observability`: `node --check` runs on every `site/assets/*.js`, one file per invocation, because a single glob stops after the first file and still exits 0. The inline `<head>` script is not covered. It proves the file parses, not what it does, and Node accepts more syntax than the browser floor.
- `no-dom-stub`: A DOM stub or a `node --test` suite running `configParts()` is refused: it would become a small selector engine more likely to misreport a good script than the code it tests.
- `blocks-are-not-generated-from-the-script`: Generating the composer's pre-rendered blocks from the source `composer.js` reads is refused: two statements kept independently would become one, and the artifact checks of `tools/test_composer.py` tautologies.
- `when-to-reopen` answers `maintainability`: A second app shipping browser JavaScript, or the composer coming to own something a reader without JavaScript cannot get either way: the answer is then a real browser (Playwright), never a hand-made DOM stub.

## Criteria

- `palette-written-once` (nominal) [AC-1] proves `constraint/site-tokens-only.theme-is-a-token-redefinition`, `no-second-palette`: Given `design/tokens.css`, when a palette token's value is looked for, then it appears exactly once per theme, as one `light-dark()` pair, and no `[data-theme]` or `prefers-color-scheme` block restates it. Test: none automated. Checked by reading the file.
- `no-literal-outside-the-vocabulary` (nominal) [AC-2] proves `constraint/site-tokens-only.values-from-the-tokens`, `new-token-says-what-for`: Given `site/assets/style.css`, when it is read for colours, spacing rungs and durations, then every one is a `var(--token)`, the only literals left are the geometry of a single control that appears once, and every token `design/tokens.css` gained for this direction carries a comment saying what it is for or is not in the file. Test: none automated. Checked by reading both files.
- `theme-asked-for-is-shown` (nominal) [AC-3] proves `theme-choice-wins`, `theme-before-first-paint`: Given a reader whose system prefers dark and one whose system prefers light, when each loads the site then presses the theme toggle, then the page shows the theme they asked for in all four combinations, the choice survives a reload, and the toggle wins over the system in both directions. Test: none automated. Checked by a person in a browser.
- `complete-without-javascript` (limit) [AC-4] proves `constraint/site-arrival-motion.nothing-waits-for-a-script`, `constraint/site-arrival-motion.hidden-state-expires`, `theme-before-first-paint`: Given a reader with JavaScript disabled, whose script failed, or who asks for `prefers-reduced-motion: reduce`, when the page loads, then every element is visible, nothing is left hidden waiting for a script that will never run, and no reader sees one theme painted then replaced by another. Test: none automated. Checked by a person with each setting.
- `non-affiliation-on-every-page` (nominal) [AC-5] proves `non-affiliation-statement`, `constraint/site-both-languages.same-keys-in-every-language`: Given `site/i18n/en/common.json` and `site/i18n/fr/common.json`, when the site is built, then both carry `footer_non_affiliation`, the build failing otherwise, and the footer shows it on every built page in the language of that page. Test: `tools/build_site.py`, the guard of the build itself.
- `every-pair-measured` (a11y) [AC-6] proves `contrast-in-both-themes`, `constraint/site-actor-colours.human-is-not-the-pointer`, `pairs-declared-with-their-use`: Given `design/tokens.css`, when `python3 tools/check_contrast.py` resolves both themes from its `light-dark()` pairs, then every pair a page really lays one on another meets its minimum in light and in dark, the hue floor of the human colour holds, and the run exits non-zero when either fails. Test: `tools/check_contrast.py`, its own step of the `validate` workflow.
- `rail-is-the-one-accent` (nominal) [AC-7] proves `header-rail`, `static-underline`: Given a pointer that hovers, on a page with a current nav link, when the reader hovers or focuses another nav link then stops pointing, then the rail moves under that link and slides back to the current page's, and at no point do the rail and the static underline both show an accent mark. Test: none automated. Checked by a person in a browser.
- `touch-keeps-the-underline` (limit) [AC-8] proves `static-underline`: Given a touch device or a reader whose script never ran, when they load a page with a current nav link, then the header shows the current page with a static accent underline and no rail ever activates. Test: none automated. Checked by a person with each setting.
- `rail-without-travel` (a11y) [AC-9] proves `header-rail`: Given `prefers-reduced-motion: reduce` and a pointer that hovers, when the page loads and the reader hovers or focuses a nav link, then the rail is at the correct position at every point, home on load and under the link while pointing, with no animated transition between them. Test: none automated. Checked by a person with the setting on.
- `every-script-parses` (limit) [AC-10] proves `every-script-is-parsed`: Given the committed `site/assets/*.js`, when CI runs `node --check` on each, one file per invocation, then every check exits zero and CI fails the moment one does not. Test: the `node --check` step of `.github/workflows/validate.yml`.
- `label-register-named-once` (nominal) [AC-11] proves `label-register`: Given `design/components/label-register/spec.md` and `site/assets/style.css`, when the stylesheet is read for `font-family: var(--font-mono)`, `font-size: var(--text-xs)`, `letter-spacing: var(--tracking-label)`, `text-transform: uppercase` and `color: var(--text-faint)`, then among the five call sites (`.slot-name`, `.presets-label`, `.ext-label`, `.shelf-label`, `.key-entry-label`) the five appear together exactly once, inside the component whose CSS the build mirrors, with a documented weight variant carrying `.shelf-label`'s `--weight-medium`; the call sites consume its class and add only contextual overrides (their layout, the slot's `--slot-name-color`). `.page-head .kicker`, `.count span` and `th` carry all five by deliberate parallel construction, each with its reason in the component's spec. Test: none automated. Checked by reading the stylesheet.

## Assessment

- `contracts` (irrelevant): Nothing is sent between two apps: these are the shared parts of static pages.
- `security` (irrelevant): The pages are public, take nothing in and change nothing on a server.
- `observability` (treated): The spec accepts that a script behaviour no check looks at can ship broken with all checks passing (scripts-run-by-one-ci-check). Probability 2.
- `personal-data` (irrelevant): No personal data is processed, as no-personal-data in Scope says: only the chosen theme stays in the browser.
- `accessibility` (treated): Contrast is checked automatically only for the pairs listed by hand (pairs-declared-with-their-use). Probability 2.
