# Form management

- icon: text-cursor
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the form library's own documentation", excluded = "a blog post, a tutorial, a conference talk, a community pattern, community advice")
- uses: constraint/pinned-to-a-major-version (source = "`https://react-hook-form.com`")
- uses: constraint/scoped-by-default (modules = "`scrumia-impl-reactjs`", gained = "form directives", others = "a React project that does not run the broader ScrumIA composition, the form library's API standing on its own")
- uses: constraint/taught-and-audited (topic = "forms", problems = "the recurring form problems a web app meets: dynamic field arrays, conditional fields, multi-step wizards, async validation, server-side errors surfaced into the form, focus management between fields, submission state (a trade-off is, for example, controlled against uncontrolled cost)", question = "is this form using the library's API end-to-end?", learned = "the patterns", slip = "a mixed paradigm")
- uses: constraint/own-emoji-and-prose

## Why

- `value`: For whoever ships a web app with user input: forms that describe themselves through a schema, register their inputs declaratively and read their state through one library. A form that mixes library calls with DOM queries silently drops state on re-render and double-submits on fast clicks.
- `measure`: Not instrumented today: nothing counts how many forms a project ships through the library's API.

## Rules

- `react-only` [BR-1]: The module targets React alone. The framework scope is a constraint, not a preference: form libraries are not interchangeable across frameworks, and rules pretending otherwise do not transfer. SolidJS forms follow another paradigm and live elsewhere.
- `documentation-is-the-single-source`: A rule not stated in the documentation of React Hook Form (`https://react-hook-form.com`: hook signatures, resolver contract, field registration, validation modes, error state, performance model) is not in the plugin.
- `solid-forms` [BR-4]: The module helps web development carry solid notions of form design: schema-driven (validation is one source), declarative (inputs are registered, not managed) and library-aligned (state is read through the library's API, not the DOM). Not fashionable, not minimal, not framework-agnostic: the answers are React-shaped because React Hook Form is. Solid means grounded in the library's documented API, not in a community convention.
- `anchored-in-every-form` [BR-5]: Forms are anchored in the application's own code, not in a separate audit pass: every form declares a resolver, every input is registered through the library, every state read goes through its API. A form that mixes paradigms is the regression the test catches, not a thing a documentation page warns about.
- `controlled-is-a-regression`: A controlled input is considered a regression unless it is genuinely necessary.
- `no-dependency-on-zod`: The plugin does not depend on `scrumia-zod` and neither requires the other: a project may use Yup, Joi or any adapter `@hookform/resolvers` ships. The pairing of `feature/runtime-validation`'s schemas through `@hookform/resolvers/zod` is documented, and is the one a project adopting both reaches for first.
- `no-surface-of-its-own`: The library carries no interface of its own (a form's UX is the consuming app's), no personal data in itself, and no privileged surface beyond what validation covers.

## Data

- `resolver`: The adapter that connects a schema to the form library; `@hookform/resolvers/zod` is one.
- `registered-input`: An input the library owns. A controlled input is one the developer owns.

## Contract

- `two-registers`: The plugin `scrumia-rhf` contributes refusals to `implement` (opened by `scrumia-github-project` through `scrumia-ticket`) and `review` (through `scrumia-review`), scoped to `scrumia-impl-reactjs` only. In a project without it, the composition's per-module scope filters the contributions out and the table of `scrumia-extends` omits the rows.
- `contribution-fields`: Each contribution carries a `name` (`form-has-resolver`, `inputs-are-registered` or `state-through-library`), the `type` `refusal`, `required: false`, a `one_liner`, and a `fragment` pointing at the rule's prose inside the plugin. It lives in `extends.json#implements` or `extends.json#reviews`.

## Technical

- `layout`: `plugins/scrumia-rhf/` holds `rules/` (one file per contribution name), `skills/rhf-audit/SKILL.md`, `extends.json`, `README.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`.
- `registration-detector`: A detector classifies an `<input>` or `<select>` JSX element. Managed by the library: it spreads the result of `register()` or sits inside a `<Controller>`. Managed by the developer: `useState` and `onChange` on the same field with no library call. Genuinely controlled: its `value` comes from a non-form source, such as a value computed elsewhere or an editor with rich internal state.
- `third-case-by-hand`: The genuinely controlled case is reported as "review manually", not as a refusal: the rule applies to the developer-managed case, and a false positive on the third costs more than a manual review.
- `why-the-pin`: The pin states that the rules are current as of that version. React Hook Form's API moves between majors (`useForm` signature, `Controller` props, `formState` keys): a rule written for v6 raises false positives on a v7 codebase.

## Criteria

- `resolver-required` (nominal) [AC-1, BR-1]: Given a React component that calls `useForm` with no second argument, and no `Resolver` import in the file, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`form-management/BR-1`) and one line of what was not met (a form declares a resolver, so validation is one schema and not per-field logic), and cites `https://react-hook-form.com`. Test: none automated. The audit is run on such a component.
- `registered-not-controlled` (nominal) [AC-2, BR-2]: Given a form input managed with `useState` paired with `onChange` that could have been a `register("name")` call, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`form-management/BR-2`) and one line of what was not met: the library owns registered inputs, and `useState` reimplements what it already provides. Test: none automated. The audit is run on such an input.
- `genuine-control-passes` (limit) [AC-2, BR-2]: Given an input that genuinely needs control (a value the library does not manage), when the same contribution runs, then the rule does not apply to it, and the rejection names that case. Test: none automated. The audit is run on such an input.
- `state-through-the-library` (nominal) [AC-3, BR-3]: Given a form whose state is read through `document.querySelector("form")` or direct DOM access rather than `watch`, `getValues`, `formState` or `handleSubmit`, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`form-management/BR-3`) and one line of what was not met: the library's API is the source of truth for form state. Test: none automated. The audit is run on such a form.
- `source-and-version-cited` (nominal) [AC-4]: Given the plugin's README, when it is read for the form-library citation, then `https://react-hook-form.com` is present with the major version the rules were written against beside it; a citation without the version is a finding. Test: none automated. The README is read.
- `passes-the-gate` (nominal) [AC-5]: Given the plugin's tree, with an `extends.json` contributing to `implement` and `review` scoped to `scrumia-impl-reactjs` only, when the marketplace gate runs from the repository root, then it passes and names the plugin once in its listing. Test: `tools/validate.py`.
- `nothing-without-react` (limit) [AC-5, BR-1]: Given a project running `scrumia-impl-solidjs` without `scrumia-impl-reactjs`, when the directive table is printed, then no directive of this plugin appears in it. Test: none automated. The table is read.
