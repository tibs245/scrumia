# Form management

- icon: text-cursor
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the form library's own documentation", excluded = "a blog post, a tutorial, a conference talk, a community pattern, community advice")
- uses: constraint/pinned-to-a-major-version (source = "`https://react-hook-form.com`")
- uses: constraint/scoped-by-default (modules = "`scrumia-impl-reactjs`", gained = "form directives", others = "a React project that does not run the broader ScrumIA composition, the form library's API standing on its own")
- uses: constraint/taught-and-audited (topic = "forms", problems = "the recurring form problems a web app meets: dynamic field arrays, conditional fields, multi-step wizards, async validation, server-side errors surfaced into the form, focus management between fields, submission state (a trade-off is, for example, controlled against uncontrolled cost)", question = "is this form using the library's API end-to-end?", learned = "the patterns", slip = "a mixed paradigm")
- uses: constraint/contributions-name-no-consumer
- uses: constraint/own-emoji-and-prose
- implemented: plugins/scrumia-rhf
- impact: 2
- usage: 2

## Why

- `value`: For whoever ships a web app with user input: forms that describe themselves through a schema, register their inputs declaratively and read their state through one library. A form that mixes library calls with DOM queries silently drops state on re-render and double-submits on fast clicks.
- `measure`: Not instrumented today: nothing counts how many forms a project ships through the library's API.

## Scope

- `react-only` (out) [BR-1]: The module targets React alone. Form libraries are not interchangeable across frameworks, and its rules do not transfer to another one.
- `no-surface-of-its-own` (out): The module carries no interface: a form's UX is the consuming app's. It holds no personal data, and no privileged surface beyond what validation covers.

## Rules

### writing: How a form is written

- `anchored-in-every-form` [BR-5]: Forms are anchored in the application's own code, not in a separate audit pass. Every form declares a resolver, so validation is one schema. Every input is registered through the library rather than managed by hand. Every state read goes through the library's API, not the DOM.
- `controlled-is-a-regression`: A controlled input is considered a regression unless it is genuinely necessary.
- `sent-once` answers `reliability`: While a form is being sent, its button is disabled, read from `isSubmitting`, and the handler returns its promise, without which the library believes it is over. The server still refuses what it already received.
- `solid-forms` [BR-4]: The module helps web development carry solid notions of form design, grounded in the library's documented API and not in a community convention. The answers are React-shaped because React Hook Form is.

### source: Documentation and version followed

- `documentation-is-the-single-source`: The documentation followed is React Hook Form's (`https://react-hook-form.com`): hook signatures, resolver contract, field registration, validation modes, error state and performance model.

### shipping: What the module ships

- `no-dependency-on-zod`: The plugin does not require `scrumia-zod`, nor the reverse: Yup, Joi or any adapter `@hookform/resolvers` ships works. A project adopting both reaches first for `@hookform/resolvers/zod`, which pairs the schemas of `feature/runtime-validation` with the form.

## Data

### writing

- `resolver`: The adapter that connects a schema to the form library; `@hookform/resolvers/zod` is one.
- `registered-input`: An input the library owns. A controlled input is one the developer owns.

## Contract

### shipping

- `two-registers`: The plugin `scrumia-rhf` contributes three refusals to `implement` (opened by `scrumia-github-pull-requests` through `scrumia-ticket`) and, to `review` (through `scrumia-review`), one refusal that points at the audit skill. The rules apply where the project's composition lists the module, the default being beside `scrumia-impl-reactjs`.
- `contribution-fields`: The three `implement` contributions are `form-has-resolver`, `inputs-are-registered` and `state-through-library`, each `required`.

## Technical

### source

- `why-the-pin`: The pin states that the rules are current as of that version. React Hook Form's API moves between majors (`useForm` signature, `Controller` props, `formState` keys): a rule written for v6 raises false positives on a v7 codebase.

### shipping

- `layout`: `plugins/scrumia-rhf/` holds `rules/` (one file per contribution name), `skills/rhf-audit/SKILL.md`, `extends.json`, `studio.json`, `README.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`.

### auditing: How fields are sorted

- `registration-detector`: A detector classifies an `<input>` or `<select>` JSX element. Managed by the library: it spreads the result of `register()` or sits inside a `<Controller>`. Managed by the developer: `useState` and `onChange` on the same field with no library call. Genuinely controlled: its `value` comes from a non-form source, such as a value computed elsewhere or an editor with rich internal state.
- `third-case-by-hand`: The genuinely controlled case is reported as "review manually", not as a refusal: the rule applies to the developer-managed case, and a false positive on the third costs more than a manual review.

## Criteria

- `resolver-required` (nominal) [AC-1, BR-1] proves `anchored-in-every-form`: Given a React component that calls `useForm` with no second argument, and no `Resolver` import in the file, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`form-has-resolver`) and one line of what was not met (a form declares a resolver, so validation is one schema and not per-field logic), and cites `https://react-hook-form.com`. Test: none automated. The audit is run on such a component.
- `registered-not-controlled` (nominal) [AC-2, BR-2] proves `anchored-in-every-form`, `controlled-is-a-regression`, `registration-detector`: Given a form input managed with `useState` paired with `onChange` that could have been a `register("name")` call, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`inputs-are-registered`) and one line of what was not met: the library owns registered inputs, and `useState` reimplements what it already provides. Test: none automated. The audit is run on such an input.
- `genuine-control-passes` (limit) [AC-2, BR-2] proves `third-case-by-hand`, `registration-detector`: Given an input that genuinely needs control (a value the library does not manage), when the same contribution runs, then it is not refused: the audit reports it as "review manually". Test: none automated. The audit is run on such an input.
- `state-through-the-library` (nominal) [AC-3, BR-3] proves `anchored-in-every-form`: Given a form whose state is read through `document.querySelector("form")` or direct DOM access rather than `watch`, `getValues`, `formState` or `handleSubmit`, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`state-through-library`) and one line of what was not met: the library's API is the source of truth for form state. Test: none automated. The audit is run on such a form.
- `source-and-version-cited` (nominal) [AC-4] proves `constraint/pinned-to-a-major-version.pin-beside-the-citation`: Given the plugin's README, when it is read for the form-library citation, then `https://react-hook-form.com` is present with the major version the rules were written against beside it; a citation without the version is a finding. Test: none automated. The README is read.
- `passes-the-gate` (nominal) [AC-5] proves `two-registers`: Given the plugin's tree, with an `extends.json` contributing to `implement` and `review` scoped to `scrumia-impl-reactjs` only, when the marketplace gate runs from the repository root, then it passes and names the plugin once in its listing. Test: `tools/validate.py`.
- `nothing-where-not-listed` (limit) [AC-5, BR-1] proves `two-registers`: Given an app whose module list does not include `scrumia-rhf`, such as a SolidJS app, when its directive table is printed, then no directive of this plugin appears in it. Test: none automated. The table is read.
- `pressed-twice` (limit) proves `sent-once`: Given a form that sends something and whose button stays active meanwhile, when the audit runs, then it reports a finding under `state-through-library`. Test: none automated. The audit is run on such a form.

## Assessment

- `security` (irrelevant): It opens no right and has no privileged surface beyond input checks, as `no-surface-of-its-own` says.
- `personal-data` (irrelevant): The module keeps no personal data, as `no-surface-of-its-own` says.
- `accessibility` (irrelevant): The module has no screen: how a form looks and behaves is the app's, as `no-surface-of-its-own` says.
- `observability` (irrelevant): The person who runs the audit reads its answer at once, and nothing runs behind it.
