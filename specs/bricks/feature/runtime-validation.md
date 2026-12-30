# Runtime validation

- icon: shield-check
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the schema library's own documentation", excluded = "a blog post, a tutorial, a conference talk, a community pattern, community advice")
- uses: constraint/pinned-to-a-major-version (source = "`https://zod.dev/llms.txt`")
- uses: constraint/scoped-by-default (modules = "`scrumia-impl-reactjs` and `scrumia-impl-solidjs`", gained = "validation directives", others = "a project that runs neither React nor SolidJS (a Node service, a CLI, a server-rendered app), schema validation not being a UI concern")
- uses: constraint/taught-and-audited (topic = "validation", problems = "the recurring validation problems a web app meets: form input, API response shape, query-string parsing, environment variables, message-payload contracts (a trade-off is, for example, parsing cost against trust gain)", question = "is this boundary actually validated?", learned = "the patterns", slip = "a missing parse")
- uses: constraint/contributions-name-no-consumer
- uses: constraint/own-emoji-and-prose
- implemented: plugins/scrumia-zod
- impact: 3
- usage: 2

## Why

- `value`: For whoever builds a web app that touches untrusted data: the type a function expects at its boundary is the type it receives at runtime, with errors that mean something to the caller. TypeScript's guarantees stop at the trust boundary: an API response is a `User` only because the developer trusts the server, and the schema makes that trust explicit.
- `measure`: Not instrumented today: nothing counts how many trust boundaries a project actually validates.

## Scope

- `no-dependency-on-forms` (out): Forms are `feature/form-management`'s, which says how the two plugins pair. A project that adopts Zod without forms pays the cost of Zod alone.
- `no-privileged-surface` (out): A schema library carries no interface, no personal data in itself and no privileged surface, though it stands at the boundary where untrusted data enters.

## Rules

### validating: What gets validated

- `schema-is-the-source-of-truth` answers `duplication`: The type is inferred from the schema, never declared a second time beside it.
- `anchored-at-the-boundary` [BR-5] answers `security`: Validation is applied where untrusted data enters the application, not on every internal call and not as an ad-hoc defensive layer. Schemas describe trust boundaries, not internal function arguments.
- `errors-carry-a-message` answers `errors`: A schema whose failure a person reads declares a message for each field, on the field itself or in one table of messages the whole schema uses. A schema used only internally need not.
- `solid-validation` [BR-4]: The module helps web development carry solid notions of runtime validation, reasoned about in terms of the type system the schema produces. They are grounded in the library's documented API and not in a community convention. Not fashionable, not "defensive", not framework-specific.

### source: Documentation and version followed

- `documentation-is-the-single-source`: The documentation followed is Zod's (`https://zod.dev/llms.txt`): schema construction, type inference, error messages, transforms, refinements and async parsing.

## Data

### validating

- `trust-boundary`: The seam between code that produced a value and code that consumes it across a boundary the type system cannot reach: network, file, user input, message queue.
- `inferred-type`: The TypeScript type a schema produces through the library's inference API, which is what makes deriving instead of re-declaring possible.

## Contract

### shipping: What the module ships

- `two-registers`: The plugin `scrumia-zod` contributes three refusals to `implement` (opened by `scrumia-github-pull-requests` through `scrumia-ticket`) and to `review` (through `scrumia-review`): those of `rules/schema-as-source-of-truth.md`, `rules/errors-carry-a-message.md` and `rules/validation-at-boundary.md`, each `required`. `implement` also carries the audit as an `optional` method.
- `scope-lives-in-the-composition` [BR-1, BR-2]: The default scope is not written in `extends.json` and cannot be, since a contribution names no consumer. It is realised in the consuming project's composition (the app's own module list in `.scrumia/config.yaml`) and documented for a human in the plugin's README; nothing in the plugin enforces it, so nothing has to be edited to depart from it.

## Technical

### source

- `newer-major-reported`: The pin states that the rules are current as of that version. On another major, whose API moves in places the rules assume, they raise false positives. A project on a newer major than the pin sees the audit report the drift and ask that the plugin be refreshed.

### shipping

- `layout`: `plugins/scrumia-zod/` holds `rules/` (one file per rule), `scripts/detect-boundaries.sh`, `skills/zod-audit/SKILL.md`, `extends.json`, `studio.json`, `README.md`, `CHANGELOG.md` and `.claude-plugin/plugin.json`.

### auditing: How calls are sorted

- `boundary-detector`: The name `detect-boundaries.sh`, which runs `scrumia detect zod`, classifies each `.parse` or `.safeParse` call: `boundary` when a marker of a trust boundary appears within 25 lines above it in the same file, `internal-suspect` otherwise. `--window` changes that distance. Exit codes: `0` none suspect, `1` tool failure, a path that does not exist included, `2` bad usage, `3` at least one call looks internal.
- `detector-is-heuristic`: The detector's verdict is a starting point, not a proof, and the audit reports it as such ("this call appears to be internal; verify before removing it"). A project's review accepts or rejects the finding by hand.

## Criteria

- `hand-written-twin-refused` (nominal) [AC-1, BR-1] proves `schema-is-the-source-of-truth`: Given a Zod schema and a TypeScript interface declaring the same shape by hand beside it, when the plugin's `implement` contribution runs against the file, then a finding names the file, the rule (`schema-as-source-of-truth`) and one line of what was not met (the type is derived from the schema, not declared separately), and cites the schema library's docs. Test: none automated. The audit is run on such a file.
- `messages-at-a-user-boundary` (nominal) [AC-2, BR-2] proves `errors-carry-a-message`: Given a Zod schema used to parse user input (a form submission, an API response consumed by a UI) with no `error` param on the schema or its checks, and no global error map or locale, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`errors-carry-a-message`) and one line of what was not met: errors at a user-facing boundary are field-targeted, not generic. Test: none automated. The audit is run on such a schema.
- `internal-schema-needs-no-message` (limit) [AC-2, BR-2] proves `errors-carry-a-message`: Given a schema used only in internal call paths, when the same contribution runs, then the rule on messages does not apply to it. Test: none automated. The audit is run on such a schema.
- `internal-parse-refused` (nominal) [AC-3, BR-3] proves `anchored-at-the-boundary`: Given a function whose arguments were constructed by the same module two lines up and that calls `Schema.parse` on them, when the plugin's `implement` contribution runs against it, then a finding names the file, the rule (`validation-at-boundary`) and one line of what was not met: runtime validation is at trust boundaries, not on internal values the type system already proved. Test: none automated. The audit is run on such a function.
- `boundary-parse-passes` (limit) [AC-3, BR-3] proves `anchored-at-the-boundary`: Given a function that takes its argument across a boundary (network, file, user input, message queue), when the same contribution runs, then the refusal of internal validation does not apply to it. Test: none automated. The audit is run on such a function.
- `source-and-version-cited` (nominal) [AC-4] proves `constraint/pinned-to-a-major-version.pin-beside-the-citation`: Given the plugin's README, when it is read for the schema-library citation, then `https://zod.dev/llms.txt` is present with the major version the rules were written against beside it; a citation without the version is a finding. Test: none automated. The README is read.
- `passes-the-gate` (nominal) [AC-5] proves `scope-lives-in-the-composition`, `constraint/contributions-name-no-consumer.no-consumer-named`: Given the plugin's tree, with an `extends.json` contributing to `implement` and `review` and a README naming `scrumia-impl-reactjs` and `scrumia-impl-solidjs` as the default scope, when the marketplace gate runs from the repository root, then it passes and names the plugin once in its listing, and no contribution names a consuming module. Test: `tools/validate.py` for the gate; `extends.json` is read for the rest.

## Assessment

- `personal-data` (irrelevant): The module keeps no personal data of its own, as `no-privileged-surface` says.
- `accessibility` (irrelevant): It has no screen of its own, as `no-privileged-surface` says.
- `reliability` (irrelevant): It gives rules and reads code, so a run that stops loses nothing.
