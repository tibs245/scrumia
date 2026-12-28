# Which module owns which subject

- icon: signpost
- impact: 2
- usage: 3

## Why

- `protects`: With no clear owner, the same advice ends up in two modules that slowly disagree, and a team gets advice made for another language or another kind of screen. One owner per subject tells an author where to write, and a project what to switch on.
- `origin`: Good practices written into each language's module were bound to diverge, so they got modules of their own. These were first a category apart, until that category turned out to describe nothing. `docs/adr/0010`, `docs/adr/0024`

## Rules

### refining: Adding good practice

- `refining-module-is-ordinary`: A module that refines another is a module like any other: declared in an app's own `modules`, alongside the implementation module. No key, category or vocabulary sets apart one that only carries good practice for extending a stack, since both answer the same question, how an app is built, at two granularities.
- `refining-module-owes`: A refining module refines a named point of the implementation contract, works on its own even without an implementation module present, and ships rules an agent reads while writing code. It may add skills to audit or refactor. It documents the settings it reads, and never ranks itself.

### paradigm: Rules for every language

- `paradigm-in-every-language` [BR-17] answers `duplication`: A paradigm module owns a discipline that holds with the same wording in every language that supports it. A rule that can only be stated in one language's terms is misplaced: it belongs to the language module, and the paradigm module names it and proposes the move before its own pull request merges.
- `paradigm-stands-alone` [BR-17] answers `maintainability`: A paradigm module activates alone, no companion module being required for its rules to land, and lands and merges independently of every other satellite.
- `paradigm-names-no-language` [BR-17]: A cross-dependency with a language module is itself a misplaced-rule finding: a paradigm module that names a type, a syntax keyword or a library from one language has already drifted, and the drift is what the finding names.

### typed-effects: Describing side effects

- `typed-effects`: `scrumia-effect` refines a named point of the implementation contract the others leave implicit: how a function returns a description of a side effect rather than performing it. The discipline (typed effects, describe before executing, the effect boundary, service locator avoided) applies whichever approach the project uses; four canonical approaches (`Result`, `Either`, `IO` or suspend, effect.website) are layered on top of it, not substitutes for it.
- `typed-effects-boundary`: `scrumia-effect` ships in the app's own `modules` as `scrumia-tdd` and `scrumia-solid-principles` do, and names its dissociation in its README rather than implying it: the paradigm (purity, total functions, immutability, typeclasses) belongs to `scrumia-functional-programming`; the behaviour of `suspend`, `Flow`, dispatchers and structured concurrency to `scrumia-kotlin`; HTTP status as effect (`StatusCode`, `expectSuccess`, response-shape failures) to `scrumia-ktor`.
- `typed-effects-approaches`: Listing `scrumia-effect` brings the discipline and the rules of all four approaches: the module chooses none. The rules of an approach bear on the code that uses it.
- `typed-effects-library-agnostic`: The reference implementation of typed effects is cited by URL (`https://effect.website`) and never imported: the module is library-agnostic on the pattern.

### screens: Web and Android design

- `web-design-lane`: `scrumia-design` is the web design slot: identity, tokens and components an HTML, CSS, React or SolidJS interface reads from, shipped under `design/`. It owns `tokens.css`, `identity.md` and a `components/<name>/` tree per component; its tokens are CSS custom properties and its decisions are about web surfaces.
- `material-design-lane`: `scrumia-material3` is the Android and Kotlin Multiplatform Mobile slot, shipped as rules for a Compose (default) or Views codebase. It owns Material 3 tokens (`MaterialTheme.colorScheme`, `typography`, `shapes`, `elevation`, state layers), Material 3 components (`Button`, `Card`, `TopAppBar`, `NavigationBar`, `ListItem`, `Dialog`, `Snackbar` and the rest), theming (dynamic colour and custom colour schemes, light and dark), and accessibility thresholds: touch target at least 48dp, contrast 4.5:1 for body and 3:1 for large text, `contentDescription` on icon-only controls.
- `design-lanes-never-mix`: The two design lanes never share a vocabulary. A Material 3 token (a Compose `MaterialTheme.colorScheme.primary`, a `dp` size, a typography scale step) is owned by `scrumia-material3` and has no equivalent in `scrumia-design`; a CSS custom property under `design/tokens.css` is owned by `scrumia-design` and has no equivalent in `scrumia-material3`. Reaching for one in the other's lane is a refusal on both sides. The two systems look similar enough that an agent reaches for whichever it knows first, so the boundary is restated inline where an agent applies it.
- `which-design-lane`: A pure-Android project activates `scrumia-material3` alone; a Kotlin Multiplatform Mobile project activates it alongside `scrumia-kotlin-multiplatform-mobile`; a web project activates `scrumia-design` instead. A project adopting both runs two independent design lanes, each with its own tokens, components and refusals, and nothing in either module's `extends.json` overlaps with the other's registers.

## Technical

### paradigm

- `vocabulary-check`: The paradigm module ships its own check, `bin/<paradigm>-check-vocabulary`, the textual enforcement of the paradigm rule, run as a CI gate so the drift is visible before a review spends time on it. It skips `README.md` and any line whose first non-blank characters are `Verified in:`, the footer naming the two cited languages a contributor verified the rule against.

## Criteria

- `language-token-refused` (limit) [AC-24, BR-17] proves `paradigm-in-every-language`, `paradigm-names-no-language`, `vocabulary-check`: Given a paradigm module whose rule fragments live under its own `rules/` directory, and a contributor whose edit adds a language-specific token (a syntax keyword, a type name, an effect-system identifier) drawn from one language (Kotlin, JavaScript or Rust in this composition; the principle is paradigm-wide), when the module's vocabulary check runs over its own rule fragments, then it exits non-zero with a one-line message naming each occurrence, the contributing rule is named as misplaced, and the rule is removed or rewritten in language-neutral terms before the pull request merges. Test: in part, `tools/test_functional_programming.py` > `test_misplaced_rule_is_named` (one Kotlin-shaped token: the check exits 1 and names the file and the line), `test_skip_readme`, `test_skip_verified_in_footer`; none automated for the rule being moved or rewritten before the merge, checked in review.
