# Runtime validation

- icon: shield-check
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the schema library's own documentation", excluded = "a blog post, a tutorial, a conference talk, a community pattern, community advice")
- uses: constraint/pinned-to-a-major-version (source = "`https://zod.dev/llms.txt`")
- uses: constraint/scoped-by-default (modules = "`scrumia-impl-reactjs` and `scrumia-impl-solidjs`", gained = "validation directives", others = "a project that runs neither React nor SolidJS (a Node service, a CLI, a server-rendered app), schema validation not being a UI concern")
- uses: constraint/taught-and-audited (topic = "validation", problems = "the recurring validation problems a web app meets: form input, API response shape, query-string parsing, environment variables, message-payload contracts (a trade-off is, for example, parsing cost against trust gain)", question = "is this boundary actually validated?", learned = "the patterns", slip = "a missing parse")
- uses: constraint/contributions-name-no-consumer
- uses: constraint/own-emoji-and-prose

## Why

- `value`: For whoever builds a web app that touches untrusted data: the type a function expects at its boundary is the type it receives at runtime, with errors that mean something to the caller. TypeScript's guarantees stop at the trust boundary: an API response is a `User` only because the developer trusts the server, and the schema makes that trust explicit.
- `measure`: Not instrumented today: nothing counts how many trust boundaries a project actually validates.

## Rules

- `schema-is-the-source-of-truth`: The inferred type flows from the schema, error messages are part of it, and validation is applied where untrusted data enters the application, not on every internal call.
- `documentation-is-the-single-source`: A rule not stated in the Zod documentation (`https://zod.dev/llms.txt`: schema construction, type inference, error messages, transforms, refinements, async parsing) is not in the plugin.
- `solid-validation` [BR-4]: The module helps web development carry solid notions of runtime validation: grounded in the library's documented API and not in a community convention, applied at the seam between trusted and untrusted code, and reasoned about in terms of the type system the schema produces. Not fashionable, not "defensive", not framework-specific.
- `anchored-at-the-boundary` [BR-5]: Validation is anchored in the application itself, not in an ad-hoc defensive layer. Schemas describe trust boundaries, not internal function arguments; the type a function receives is the type the schema produces, derived once, not re-declared.
- `no-dependency-on-forms`: The plugin does not depend on `scrumia-rhf`: a project that adopts Zod without forms pays the cost of Zod alone, and one that adopts both reaches the resolver pattern of `feature/form-management`. It is also independent of `feature/html-css-and-accessibility`, which a project may take separately.
- `no-privileged-surface`: A schema library carries no interface, no personal data in itself and no privileged surface, though it stands at the boundary where untrusted data enters.

## Data

- `trust-boundary`: The seam between code that produced a value and code that consumes it across a boundary the type system cannot reach: network, file, user input, message queue.
- `inferred-type`: The TypeScript type a schema produces through the library's inference API, which is what makes deriving instead of re-declaring possible.

## Contract

- `two-registers`: The plugin `scrumia-zod` contributes refusals to `implement` (opened by `scrumia-github-project` through `scrumia-ticket`) and `review` (through `scrumia-review`): `schema-as-source-of-truth`, `errors-carry-a-message` and `validation-at-boundary`. Their `when` is `required` or `optional`.
- `scope-lives-in-the-composition` [BR-1, BR-2]: The default scope is not written in `extends.json` and cannot be, since a contribution names no consumer. It is realised in the consuming project's composition (the app's own module list in `.scrumia/config.yaml`) and documented for a human in the plugin's README; nothing in the plugin enforces it, so nothing has to be edited to depart from it.

## Technical

- `layout`: `plugins/scrumia-zod/` holds `rules/` (one file per rule), `scripts/detect-boundaries.sh`, `skills/zod-audit/SKILL.md`, `extends.json`, `README.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`.
- `boundary-detector`: A small detector (a shell script or a tree-sitter query, depending on the project's languages) classifies a call. Boundary: an HTTP client call (`fetch`, `axios`, `http.get`), a file read (`fs.readFile`, `readFileSync`), a message queue subscriber, a user-input parser (`JSON.parse` on a request body). Internal: any function whose argument was constructed in the same file or module without crossing a boundary on the way.
- `detector-is-heuristic`: The detector's verdict is a starting point, not a proof, and the audit reports it as such ("this function appears to be internal; verify before suppressing"). A project's review accepts or rejects the finding by hand.
- `newer-major-reported`: The pin states that the rules are current as of that version, and is the contract; the citation is the link. A rule written for Zod v3 raises false positives on a v4 codebase, whose API moves in places the rules assume. A project on a newer major than the pin sees the audit report the drift and ask that the plugin be refreshed.

## Criteria

- `hand-written-twin-refused` (nominal) [AC-1, BR-1]: Given a Zod schema and a TypeScript interface declaring the same shape by hand beside it, when the plugin's `implement` contribution runs against the file, then a finding names the file, the rule (`runtime-validation/BR-1`) and one line of what was not met (the type is derived from the schema, not declared separately), and cites the schema library's docs. Test: none automated. The audit is run on such a file.
- `messages-at-a-user-boundary` (nominal) [AC-2, BR-2]: Given a Zod schema used to parse user input (a form submission, an API response consumed by a UI) with no `errorMap` and no per-field `.message()` call, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`runtime-validation/BR-2`) and one line of what was not met: errors at a user-facing boundary are field-targeted, not generic. Test: none automated. The audit is run on such a schema.
- `internal-schema-needs-no-message` (limit) [AC-2, BR-2]: Given a schema used only in internal call paths, when the same contribution runs, then the rule on messages does not apply to it. Test: none automated. The audit is run on such a schema.
- `internal-parse-refused` (nominal) [AC-3, BR-3]: Given a function whose arguments were constructed by the same module two lines up and that calls `Schema.parse` on them, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`runtime-validation/BR-3`) and one line of what was not met: runtime validation is at trust boundaries, not on internal values the type system already proved. Test: none automated. The audit is run on such a function.
- `boundary-parse-passes` (limit) [AC-3, BR-3]: Given a function that takes its argument across a boundary (network, file, user input, message queue), when the same contribution runs, then the refusal of internal validation does not apply to it. Test: none automated. The audit is run on such a function.
- `source-and-version-cited` (nominal) [AC-4]: Given the plugin's README, when it is read for the schema-library citation, then `https://zod.dev/llms.txt` is present with the major version the rules were written against beside it; a citation without the version is a finding. Test: none automated. The README is read.
- `passes-the-gate` (nominal) [AC-5]: Given the plugin's tree, with an `extends.json` contributing to `implement` and `review` and a README naming `scrumia-impl-reactjs` and `scrumia-impl-solidjs` as the default scope, when the marketplace gate runs from the repository root, then it passes and names the plugin once in its listing, and no contribution names a consuming module. Test: `tools/validate.py` for the gate; `extends.json` is read for the rest.
