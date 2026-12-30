# Changelog — scrumia-kotlin

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.3.1] - 2026-12-30
### Fixed
- Claude Code 2.1.358 and later finds this module, installed and enabled, instead of reporting it absent.

## [0.3.0] - 2026-12-28
### Added
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `studio.json` — ScrumIA Studio lists the official documentation this module relies on, in
  its links and its quick search.
- `studio.json` — ScrumIA Studio says what this module is for and its commands, in English and in
  French (#490).

### Fixed
- `scrumia-kotlin-audit` names a broken rule by its file, no longer by a number of this module's
  spec that the reader does not have.
- The `find-spec` entry names no path of the home repository, which an installed module lacks.
### Changed
- Wording: an app lists the module in its `modules`.

## [0.2.0] - 2026-08-22
### Added
- Named as the **JVM/Android implementation slot** for a pure-Kotlin codebase — the same role `scrumia-impl-rust` plays for Rust and `scrumia-impl-solidjs` / `scrumia-impl-reactjs` play for their frontends. An app names `scrumia-kotlin` in its own `modules` and a companion module refines a named point of that contract, exactly as beside any other implementation module. Nothing about the lane or its dissociation changes; this only states which slot the lane answers.

## [0.1.0] - 2026-08-22
### Added
- The module, carrying the **idiomatic Kotlin language rules** capability: six refusal rule families contributed to the `implement`, `review` and `find-spec` registers.
- `01-data-modelling` — `val` / `var`, scope functions (`let`, `run`, `with`, `apply`, `also`), extension functions — what shape a value takes, and how it gets read.
- `02-null-safety` — `?` / `!!`, platform types (`T!` from Java interop), `require` / `check` / `error` — when the type is nullable, and when the runtime believes it is not.
- `03-coroutines` — structured concurrency, scopes, dispatchers, cancellation, `Flow` — how concurrency is written.
- `04-classification` — `data class`, `sealed class` / `sealed interface`, `value class` — when to use each.
- `05-top-level` — object expressions vs companion objects vs top-level functions — what lives where.
- `06-visibility` — `private`, `internal`, `public` — the module boundary, and why a test crossing the wrong one is a finding on the production code.
- `scrumia-kotlin-audit` — a skill auditing an existing Kotlin codebase against the six rules, which establishes the target's Kotlin version first and reports the drift instead of the findings when the version is below 1.5.
- Rules are written against **the Kotlin language** as documented on `kotlinlang.org/docs/` and cite `https://kotlinlang.org/docs/`, the coroutines guide, the Java interop reference, and the coding conventions. The pin is the contract: the rules are grounded on the Kotlin compiler's documented semantics and on the official guide, so a reading of the rule and a reading of the docs agree on what `!!` does, what `coroutineScope { }` guarantees, and what `value class` constrains.
- The module is **compose-only**: no `bin/`, no `dependencies.jsonl`. It contributes to the composition through `extends.json` and nothing else. A pure-JVM project (Spring, Android) activates `scrumia-kotlin` alone and gets the same rules; `scrumia-functional-programming`, `scrumia-kotlin-multiplatform-mobile` and `scrumia-gradle` are not assumed.
