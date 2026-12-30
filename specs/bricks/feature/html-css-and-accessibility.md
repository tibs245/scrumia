# HTML, CSS and accessibility

- icon: accessibility
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the W3C and Mozilla corpus", excluded = "a blog post, an opinion piece, a Stack Overflow answer")
- uses: constraint/scoped-by-default (modules = "`scrumia-impl-reactjs` and `scrumia-impl-solidjs`", gained = "accessibility directives", others = "a project with no React or SolidJS at all: a server-rendered app, a static site, an HTML-only prototype")
- uses: constraint/taught-and-audited (topic = "features for accessibility", problems = "the recurring accessibility problems a web app meets: navigation landmarks, form labelling, focus management, modal focus trapping, live regions, error messaging", question = "is this component accessible?", learned = "the rules", slip = "a violation")
- uses: constraint/contributions-name-no-consumer
- uses: constraint/own-emoji-and-prose
- implemented: plugins/scrumia-html-css
- impact: 3
- usage: 3

## Why

- `value`: For whoever ships a web app: interfaces that stay accessible and aligned with W3C and Mozilla guidance. A `<div>` that behaves like a button is a defect no design system catches: the visual layer passes, the assistive layer fails, and the bug ships.
- `measure`: Not instrumented today: nothing counts how many refusals a project triggered during implementation.

## Scope

- `composing-is-elsewhere` (out): How a module declares its contributions and what its `extends.json` owes to compose is `feature/modular-composition`'s; the procedural check every plugin passes is `feature/module-anatomy`'s.
- `room-for-other-plugins` (in): The capability names the principle. The plugin `scrumia-html-css` is one realisation, and later plugins may add to the same register without rewriting this feature.
- `no-surface-of-its-own` (out): The capability carries no interface, no personal data and no privileged surface.

## Rules

### writing: Choosing the right element

- `the-principle` answers `accessibility`: A semantic element beats an ARIA role when both express the same intent, an interactive widget uses the element that matches its purpose, and tests query the component the way a screen reader does.
- `anchored-in-the-tests` [BR-5] answers `accessibility`: Accessibility is anchored in the application's test suite, not in a separate audit pass: what a project's tests assert, not what its docs claim. Tests query components through `getByRole`, `getByLabelText` and `getByText`, so a passing test catches what a screen reader would surface and a failing one catches the regression. The directive that activates when vitest is detected does the anchoring.
- `contrast-measured` answers `accessibility`: Text whose contrast an automated check leaves unresolved, because a gradient or an image is behind it, has not been measured. It is computed against the least contrasted colour painted behind it, at 4.5:1 or 3:1 for large text, and reported with its ratio and its pair. One that cannot be computed is a failure.
- `solid-accessibility` [BR-4]: The module helps web development carry solid notions of accessibility: durable across browser generations, derived from a specification and grounded in established assistive-technology behaviour. Not fashionable, not minimal, not framework-specific.

### source: Sources and their licences

- `cited-pages` [BR-3]: A rule cites pages of MDN or of the W3C. The rule on test queries cites Testing Library's pages as well.
- `attribution-travels`: MDN content is CC BY-SA 4.0 and W3C documents ship under the W3C Document Licence. Both require attribution, which travels with each rule the plugin ships; the plugin's README names each source URL with its licence.
- `rotted-citation` [BR-3] answers `maintainability`: A source URL that has rotted (a 404, a redirect to unrelated content) is a finding against the plugin, reported by the audit skill. The rule is rewritten in terms of a source that still resolves, not removed for the dead link.
- `principle-pinned-not-content` answers `maintainability`: The plugin does not pin source content, since MDN and W3C pages evolve and a snapshot would drift. What is pinned is the principle each rule enforces, which the sources agree on across versions; a rule depending on a specific MDN example would be another rule, written differently.

## Data

### writing

- `semantics`: The contract between an element and the assistive layer: what a screen reader announces, what keyboard activation does, what focus management expects.
- `aria-role`: The override that lets a non-semantic element opt into the same contract, at the cost of carrying it by hand.

## Contract

### shipping: What the module ships

- `two-registers`: The plugin contributes three refusals to `implement` (opened by `scrumia-github-pull-requests` through `scrumia-ticket`) and, to `review` (through `scrumia-review`), two refusals: one that points at the audit skill, and `contrast-measured`. The default scope, React and SolidJS, is set by the project's composition. A finding against any of these rules names the source it cites.
- `contribution-fields`: The three `implement` contributions are the refusals written in `rules/semantic-over-aria.md`, `rules/element-follows-purpose.md` and `rules/tests-query-by-role.md`; the contrast one, for `review`, is in `rules/contrast-incomplete-is-unmeasured.md`. Of the three, the first two are `required`; the `when` of the third is the script `bin/detect-vitest.sh`.
- `conditional-on-vitest`: `tests-query-by-role` activates only when `bin/detect-vitest.sh`, which runs `scrumia detect vitest`, finds `vitest` in the project's `package.json` and at least one `*.test.ts(x)` file in the source tree. When it returns false the table omits the row. The other two rules are unconditional.

## Technical

### shipping

- `layout`: `plugins/scrumia-html-css/` holds `bin/detect-vitest.sh`, `rules/` (one file per contribution, plus `element-catalog.md` and `element-obsolete-to-avoid.md`), `skills/html-css-audit/SKILL.md`, `extends.json`, `studio.json`, `README.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`.
- `one-file-per-refusal`: Each refusal has its own file under `rules/`: what is refused, what is written instead, why, and its sources with their licences. The audit skill reads the file and reports the rule's name against a target.

## Criteria

- `semantic-over-aria` (a11y) [AC-1, BR-1] proves `the-principle`: Given an interactive component implemented as `<div role="button" onClick>`, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`semantic-over-aria`) and one line of what was not met (a native `<button>` carries keyboard activation and announcement for free), and cites MDN's accessibility guidance. Test: none automated. The audit is run on such a component.
- `element-follows-purpose` (a11y) [AC-2, BR-2] proves `the-principle`: Given an interactive widget styled to look like a button, implemented as a `<div>` or `<span>` with `cursor: pointer`, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`element-follows-purpose`) and one line of what was not met (the element follows the purpose, `<button>` or `<a>`, not the appearance), and cites the W3C ARIA Authoring Practices. Test: none automated. The audit is run on such a widget.
- `accessible-queries-advised` (a11y) [AC-3, BR-5] proves `anchored-in-the-tests`, `conditional-on-vitest`: Given a project with `vitest` in `devDependencies` and at least one component test file (`*.test.tsx` or `*.test.ts`), when the plugin's `implement` contribution runs against the project, then a directive advises `getByRole`, `getByLabelText` or `getByText` over `data-testid` and CSS-class queries, citing WAI-ARIA's testing guidance, and names the vitest detection it activated on. Test: none automated. The directive table is read in such a project.
- `silent-without-vitest` (limit) [AC-3, BR-5] proves `conditional-on-vitest`: Given a project where vitest is absent or no component test exists, when the same contribution runs, then no such directive is contributed: the plugin's silence is its statement. Test: none automated. The directive table is read in such a project.
- `unresolved-is-not-a-pass` (a11y) proves `contrast-measured`: Given a page whose text lies on a gradient and a tool that reports no contrast violation with unresolved cases, when the audit runs, then contrast is not reported as passing until each case has its ratio and its pair. Test: none automated. Read from the audit's report.
- `source-and-licence-cited` (nominal) [AC-4, BR-3] proves `attribution-travels`, `constraint/rules-cite-their-source.cited-or-not-shipped`: Given any refusal the plugin ships, when the plugin's README is read, then the rule's source URL is present with its licence line beside it ("MDN content is CC BY-SA 4.0" or "W3C documents ship under the W3C Document Licence"); a rule without both is a finding. Test: none automated. The README is read.
- `passes-the-gate` (nominal) [AC-5] proves `two-registers`: Given the plugin's tree, with an `extends.json` contributing to `implement` and `review` scoped to `scrumia-impl-reactjs` and `scrumia-impl-solidjs`, when the marketplace gate runs from the repository root, then it passes and names the plugin once in its listing. Test: `tools/validate.py`.

## Assessment

- `accessibility` (treated): Only three things are refused, and the test one needs vitest, so focus or label faults can still pass. Impact 3, probability 2.
- `security` (irrelevant): It has no privileged surface and changes no right, as `no-surface-of-its-own` says.
- `personal-data` (irrelevant): It keeps no personal data, as `no-surface-of-its-own` says.
- `reliability` (irrelevant): It gives rules and reads code, so a run that stops loses nothing.
- `performance` (irrelevant): It is a few rules read while writing code, so nobody waits for it.
