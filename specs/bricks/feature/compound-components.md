# Compound components

- icon: component
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the compound pattern page of patterns.dev", excluded = "a blog post, an opinion piece, a tutorial, a conference talk, an ad-hoc community convention")
- uses: constraint/scoped-by-default (modules = "the implementation modules shipped with ScrumIA whose framework supports context or its equivalent (`scrumia-impl-reactjs`, `scrumia-impl-solidjs`)", gained = "composition directives", others = "a project that runs none of these frameworks: a static site, a documentation tool, an HTML-only prototype")
- uses: constraint/taught-and-audited (topic = "component composition", problems = "the recurring compound problems a component library meets: tabs with controlled state, accordions with exclusive open sections, menus with keyboard navigation, listboxes with selection state, comboboxes with async data (a trade-off is, for example, flexibility against surface area)", question = "is this compound composed correctly?", learned = "the principle", slip = "a leaked internal")
- uses: constraint/contributions-name-no-consumer
- uses: constraint/own-emoji-and-prose
- implemented: plugins/scrumia-compound-design
- impact: 2
- usage: 2

## Why

- `value`: For whoever ships a component library: reusable parts that compose at the call site without leaking their internal state. A component that takes six props and returns one element is a leaky abstraction, the consumer naming every internal the parent could have hidden; the compound pattern hides the parts and exposes the parent.
- `measure`: Not instrumented today: nothing counts how many components a library exposes as a unit versus as scattered imports.

## Scope

- `nothing-in-review` (out): Reviewing a compound is not the module's: it contributes nothing to the `review` register. A compound passes the review any component passes (props shape, accessibility, performance), which the rules of the implementation modules cover.
- `no-exception-to-composing` (out): How a module composes is `feature/modular-composition`'s. Being framework-agnostic is the shape of a contribution, and exempts this module from none of those rules.
- `no-surface-of-its-own` (out): The pattern carries no interface, no personal data and no privileged surface of its own.

## Rules

### composing: How a compound is built

- `the-pattern`: A parent exposes its parts through a single API, children reach the parent through context or the framework's equivalent, and sub-components are co-located rather than scattered.
- `anchored-in-the-public-surface` [BR-5] answers `maintainability`: Compound composition is anchored in the library's public surface, not in a separate audit pass: what the library exposes as a unit is what its consumers import. Sub-components travel with the parent (`Tabs.Tab`, not `Tab` imported separately) and exports expose the parent as the unit; a consumer who reaches for `<Tab items>` is reading the wrong shape, and the audit skill catches it.
- `solid-composition` [BR-4]: The module helps component-library authors carry solid notions of composition: the parent owns the parts, not the consumer. Solid means grounded in the pattern's documented principle, not in a community convention.
- `same-principle-other-mechanism` [BR-1]: The pattern applies across React, Vue, Solid and Angular: the principle is the same, the mechanism differs. The pattern is the deliverable.

### source: Where the principle comes from

- `single-reference`: The only source is `https://www.patterns.dev/react/compound-pattern/`. It uses React; the plugin's documentation states the principle in the idioms of React, Vue, Solid and Angular side by side rather than translating the React example alone. A principle not stated in the reference is not in the plugin.
- `rotted-citation` [BR-3] answers `maintainability`: A rule whose citation has rotted is rewritten against the patterns.dev page that still resolves.

## Data

### composing

- `compound-component`: A parent that exposes its parts through a single API: `<Tabs>` with `<Tabs.Tab>`, not `<Tabs>` with a `<Tab>` taking `items`.
- `context-equivalent`: Whatever a framework offers to make a value available to descendants without props: `provide`/`inject` in Vue, signals in Solid, services or `inject()` in Angular.

## Contract

### shipping: What the module ships

- `one-register`: The plugin `scrumia-compound-design` contributes three refusals to the `implement` register only, which `scrumia-github-pull-requests` opens through `scrumia-ticket`.
- `contribution-fields`: The three contributions are the refusals written in `rules/children-reach-parent-through-context.md`, `rules/sub-components-co-located.md` and `rules/compound-consumed-as-unit.md`. Each is `required`.

## Technical

### source

- `no-version-pin`: The README cites the source without a version pin, since the principle has been stable since it was first documented and only the URL needs to resolve. A 404 on it is a finding the audit catches, and the fix is to reword the principle against the page that resolves.

### shipping

- `layout`: `plugins/scrumia-compound-design/` holds `rules/` (one file per contribution name), `docs/` (`principle.md`, `react.md`, `vue.md`, `solid.md`, `angular.md`), `skills/compound-audit/SKILL.md`, `extends.json`, `studio.json`, `README.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`.

### auditing: What the audit flags

- `context-detector`: A detector traces a value from its definition to its use. If the path crosses a `Provider` boundary (React), a `provide()` call (Vue) or an equivalent, the chain is justified and there is no finding; otherwise three levels or more is a finding.
- `detector-is-heuristic`: The detector is heuristic and the audit reports it as such; a compound that legitimately crosses three prop levels for reasons it misses is reviewed manually.
- `audit-follows-the-framework`: The four framework docs state the same principle in each idiom (React's `createContext`, Vue's `provide`/`inject`, Solid's context, Angular's service or `inject()`). The audit skill reads the framework of the file under review and applies the matching phrasing.

## Criteria

- `context-over-prop-chains` (nominal) [AC-1, BR-1] proves `context-detector`, `the-pattern`: Given a compound component whose children receive parent state through a prop chain of three or more levels, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`children-reach-parent-through-context`) and one line of what was not met: context, or its framework equivalent, is the medium for parent-child state in a compound. Test: none automated. The audit is run on such a component.
- `two-levels-pass` (limit) [AC-1] proves `context-detector`: Given a prop chain of two levels, when the same contribution runs, then there is no finding: the threshold is the third. Test: none automated. The audit is run on such a component.
- `parts-travel-with-the-parent` (nominal) [AC-2, BR-2] proves `the-pattern`, `anchored-in-the-public-surface`: Given a compound `<Tabs>` whose `<Tab>` child is exported from a separate module path (another file, another directory or a separate `index.ts`), when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`sub-components-co-located`) and one line of what was not met: the public API is the parent, and its parts travel with it. Test: none automated. The audit is run on such a component.
- `three-frameworks-documented` (limit) [AC-3] proves `same-principle-other-mechanism`, `single-reference`: Given the plugin's documentation directory, when it is read for framework coverage, then at least three of React, Vue, Solid and Angular are covered, each with an example in its own idiom and the same principle stated; fewer than three is refused, and one framework under four names does not satisfy it. Test: none automated. The directory is read.
- `reference-cited` (nominal) [AC-4] proves `single-reference`, `no-version-pin`: Given the plugin's README, when it is read for the pattern citation, then `https://www.patterns.dev/react/compound-pattern/` is present; a citation missing the URL is a finding. Test: none automated. The README is read.
- `passes-the-gate` (nominal) [AC-5] proves `one-register`, `nothing-in-review`: Given the plugin's tree, with an `extends.json` contributing to `implement` only, when the marketplace gate runs from the repository root, then it passes and names the plugin once in its listing, and the table `scrumia-extends` prints for `review` shows the plugin nowhere. Test: `tools/validate.py` for the gate; the `review` table is read.

## Assessment

- `security` (irrelevant): It only guides how parts of a component fit together, with no privileged surface, as `no-surface-of-its-own` says.
- `personal-data` (irrelevant): It keeps no personal data, as `no-surface-of-its-own` says.
- `accessibility` (irrelevant): It only rules how parts fit together: `nothing-in-review` leaves accessibility to the other modules.
- `reliability` (irrelevant): It gives rules and reads code, so a run that stops loses nothing.
- `performance` (irrelevant): It is a few rules read while writing code, so nobody waits for it.
- `observability` (irrelevant): The person who runs the audit reads its answer at once, and nothing runs behind it.
