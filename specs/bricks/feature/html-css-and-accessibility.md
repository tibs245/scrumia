# HTML, CSS and accessibility

- icon: accessibility
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the W3C and Mozilla corpus", excluded = "a blog post, an opinion piece, a Stack Overflow answer")
- uses: constraint/scoped-by-default (modules = "`scrumia-impl-reactjs` and `scrumia-impl-solidjs`", gained = "accessibility directives", others = "a project with no React or SolidJS at all: a server-rendered app, a static site, an HTML-only prototype")
- uses: constraint/taught-and-audited (topic = "features for accessibility", problems = "the recurring accessibility problems a web app meets: navigation landmarks, form labelling, focus management, modal focus trapping, live regions, error messaging", question = "is this component accessible?", learned = "the rules", slip = "a violation")
- uses: constraint/own-emoji-and-prose

## Why

- `value`: For whoever ships a web app: interfaces that stay accessible and aligned with W3C and Mozilla guidance. A `<div>` that behaves like a button is a defect no design system catches: the visual layer passes, the assistive layer fails, and the bug ships.
- `measure`: Not instrumented today: nothing counts how many refusals a project triggered during implementation.

## Scope

- `composing-is-elsewhere` (out): How a module declares its contributions and what its `extends.json` owes to compose is `feature/modular-composition`'s; the procedural check every plugin passes is `feature/module-anatomy`'s.

## Rules

- `the-principle`: A semantic element beats an ARIA role when both express the same intent, an interactive widget uses the element that matches its purpose, and tests query the component the way a screen reader does.
- `stands-alone` [BR-1]: A project that adopts the module without `scrumia-impl-reactjs` or `scrumia-impl-solidjs` still composes. One that overrides the scope to take it standalone pays no cost for the contributions it does not enable.
- `five-sources` [BR-3]: A rule cites one of five sources: MDN Web HTML (`https://developer.mozilla.org/fr/docs/Web/HTML`), what every element and attribute does; MDN HTML Accessibility (`https://developer.mozilla.org/fr/docs/Learn_web_development/Core/Accessibility/HTML`), HTML that works with assistive technology without reaching for ARIA; MDN WAI-ARIA basics (`https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/WAI-ARIA_basics`), when ARIA is the answer and its boundaries; W3C HTML (`https://www.w3.org/html/`), the conformance requirements; W3C ARIA Authoring Practices Guide (`https://www.w3.org/WAI/ARIA/apg/patterns/`), concrete patterns with keyboard interaction, focus management and markup.
- `attribution-travels`: MDN content is CC BY-SA 4.0 and W3C documents ship under the W3C Document Licence. Both require attribution, which travels with each rule the plugin ships; the plugin's README names each source URL with its licence.
- `rotted-citation` [BR-3]: A source URL that has rotted (a 404, a redirect to unrelated content) is a finding against the plugin, reported by the audit skill. The rule is rewritten in terms of a source that still resolves, not removed for the dead link.
- `principle-pinned-not-content`: The plugin does not pin source content, since MDN and W3C pages evolve and a snapshot would drift. What is pinned is the principle each rule enforces, which the sources agree on across versions; a rule depending on a specific MDN example would be another rule, written differently.
- `solid-accessibility` [BR-4]: The module helps web development carry solid notions of accessibility: durable across browser generations, derived from a specification and grounded in established assistive-technology behaviour. Not fashionable, not minimal, not framework-specific.
- `anchored-in-the-tests` [BR-5]: Accessibility is anchored in the application's test suite, not in a separate audit pass: what a project's tests assert, not what its docs claim. Tests query components through `getByRole`, `getByLabelText` and `getByText`, so a passing test catches what a screen reader would surface and a failing one catches the regression. The directive that activates when vitest is detected does the anchoring.
- `room-for-other-plugins`: The capability names the principle; the plugin `scrumia-html-css` is one realisation, and later plugins may add to the same register without rewriting this feature.
- `no-surface-of-its-own`: The capability carries no interface, no personal data and no privileged surface.

## Data

- `semantics`: The contract between an element and the assistive layer: what a screen reader announces, what keyboard activation does, what focus management expects.
- `aria-role`: The override that lets a non-semantic element opt into the same contract, at the cost of carrying it by hand.

## Contract

- `two-registers`: The plugin contributes refusals to `implement` (opened by `scrumia-github-project` through `scrumia-ticket`) and `review` (through `scrumia-review`), scoped by default, in `extends.json`, to `scrumia-impl-reactjs` and `scrumia-impl-solidjs`. They appear in the table `scrumia-extends` prints, and a finding against any of them names the source it cites.
- `contribution-fields`: Each contribution carries a `name` (`semantic-over-aria`, `element-follows-purpose` or `tests-query-by-role`), the `type` `refusal` for both registers, `required: false` (opt-in through the project's composition, not enforced by being on disk), a `one_liner` of what the refusal catches, and a `fragment` pointing at `rules/<rule-name>.md`. It lives in `extends.json#implements` or `extends.json#reviews`.
- `conditional-on-vitest`: `tests-query-by-role` activates only when a shell script the plugin publishes under `bin/`, named by the contribution's metadata, finds `vitest` in the project's `package.json` and at least one `*.test.ts(x)` file in the source tree. When it returns false the table omits the row. The other two rules are unconditional.

## Technical

- `layout`: `plugins/scrumia-html-css/` holds `bin/detect-vitest.sh`, `rules/` (one file per contribution name), `skills/html-css-audit/SKILL.md`, `extends.json`, `README.md`, `CHANGELOG.md`, `.claude-plugin/plugin.json`, and a `marketplace.json` if the plugin is published externally.
- `a-rule-file-is-one-paragraph`: Each rule file is one paragraph: the rule, the source URL, the licence line. The audit skill reads the file and reports the rule's name against a target.

## Criteria

- `semantic-over-aria` (a11y) [AC-1, BR-1]: Given an interactive component implemented as `<div role="button" onClick>`, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`html-css-and-accessibility/BR-1`) and one line of what was not met (a native `<button>` carries keyboard activation and announcement for free), and cites MDN's accessibility guidance. Test: none automated. The audit is run on such a component.
- `element-follows-purpose` (a11y) [AC-2, BR-2]: Given an interactive widget styled to look like a button, implemented as a `<div>` or `<span>` with `cursor: pointer`, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`html-css-and-accessibility/BR-2`) and one line of what was not met (the element follows the purpose, `<button>` or `<a>`, not the appearance), and cites the W3C ARIA Authoring Practices. Test: none automated. The audit is run on such a widget.
- `accessible-queries-advised` (a11y) [AC-3, BR-5]: Given a project with `vitest` in `devDependencies` and at least one component test file (`*.test.tsx` or `*.test.ts`), when the plugin's `implement` contribution runs against the project, then a directive advises `getByRole`, `getByLabelText` or `getByText` over `data-testid` and CSS-class queries, citing WAI-ARIA's testing guidance, and names the vitest detection it activated on. Test: none automated. The directive table is read in such a project.
- `silent-without-vitest` (limit) [AC-3, BR-5]: Given a project where vitest is absent or no component test exists, when the same contribution runs, then no such directive is contributed: the plugin's silence is its statement. Test: none automated. The directive table is read in such a project.
- `source-and-licence-cited` (nominal) [AC-4, BR-3]: Given any refusal the plugin ships, when the plugin's README is read, then the rule's source URL is present with its licence line beside it ("MDN content is CC BY-SA 4.0" or "W3C documents ship under the W3C Document Licence"); a rule without both is a finding. Test: none automated. The README is read.
- `passes-the-gate` (nominal) [AC-5]: Given the plugin's tree, with an `extends.json` contributing to `implement` and `review` scoped to `scrumia-impl-reactjs` and `scrumia-impl-solidjs`, when the marketplace gate runs from the repository root, then it passes and names the plugin once in its listing. Test: `tools/validate.py`.
