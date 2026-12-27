# Idiomatic Kotlin

- icon: braces
- impact: 2
- usage: 2

## Why

- `protects`: Kotlin teams pay later for habits that compile today: a crash on a value that was absent after all, background work that outlives its screen. A team that writes only Kotlin would also have to install and learn tools it does not use.
- `origin`: The official Kotlin documentation, the only source its rules cite, so that a rule and the language's own guide say the same thing (`plugins/scrumia-kotlin/README.md`).

## Scope

- `multiplatform-elsewhere` (out): Source sets, `expect` and `actual`, and platform-specific type choices are not the lane's. A Kotlin Multiplatform Mobile project fills the implementation slot with `scrumia-kotlin-multiplatform-mobile`.
- `build-elsewhere` (out): The lane is about the language, not the build: convention plugins and build scripts are `scrumia-gradle`'s.

## Rules

### writing: Writing the Kotlin code

- `val-by-default` [BR-17]: Refused: `var` carrying the invariant; a scope function (`let`, `run`, `with`, `apply`, `also`) chosen by reflex rather than by what the call site reads; an extension function declared only to reach a sibling private field. `val` by default; a `var` is justified only when reassignment is the behaviour.
- `proof-before-the-double-bang` [BR-18]: Refused: `!!` without a stated local proof; a Java-interop platform type (`String!`) read as a Kotlin type; a precondition function used as the wrong category (`require` for state, `check` for arguments, `error` for the unreachable branch). `?` on every type that can be absent; the proof precedes the `!!`.
- `structured-concurrency` [BR-19]: Refused: unstructured concurrency (`GlobalScope.launch` outside the bootstrap); a swallowed `CancellationException`; a `Flow.collect` outside a scope; a `Dispatcher` hard-coded at the call site. Structured concurrency by default; cancellation cooperative and never swallowed; `Dispatchers` injected.
- `class-chosen-by-shape` [BR-20]: Refused: a `class` with a single property pretending to be a domain value; a closed hierarchy written as a `class` with a string discriminator; a single-field wrapper built as a `data class` instead of a `value class`. `data class` for records; `sealed class` or `sealed interface` for closed hierarchies; `value class` for type-safe wrappers around a single underlying value.
- `top-level-by-default` [BR-21]: Refused: a `companion object` whose every member is stateless; an `object` expression used as a singleton; a top-level function existing only to reach a private field. Top-level functions when no state is shared; `companion object` only when state or a stateful factory belongs on the class; named `object` declarations for true singletons.
- `private-by-default` [BR-22]: Refused: `public` on a member meant to stay inside the module; `internal` read as "package-private" (it is the module boundary); a member promoted to `public` to silence a test that crossed the wrong boundary. `private` by default; `internal` as the module boundary; `public` only on a surface meant to cross a published one.

### coverage: What the lane covers

- `the-lane`: `scrumia-kotlin` fills the language lane for a Kotlin codebase: six rule families a project receives through the `implement` and `review` registers, with a `find-spec` entry that points at them. Each family carries at least one scenario that can fail.
- `fills-the-implementation-slot`: The lane is also the JVM and Android implementation slot for a pure-Kotlin codebase: an app declares it in its own `modules`. A companion module (`scrumia-tdd`, `scrumia-solid-principles`) refines a named point of that contract, as beside any other implementation module, and changes nothing about the lane or what it does not assume.
- `grounded-on-the-documentation`: Each rule is grounded on the Kotlin language documentation (`https://kotlinlang.org/docs/`), the coroutines guide, the Java interop reference and the coding conventions: no blog post, no tutorial, no community pattern.

### standalone: Working on its own

- `no-paradigm-dependency`: The lane does not assume `scrumia-functional-programming`: every rule is stated in pure Kotlin syntax and semantics. A one-line pointer to the paradigm may appear under a rule whose phrasing touches it, never as a load-bearing rationale.
- `no-multiplatform-dependency`: The lane does not assume `scrumia-kotlin-multiplatform-mobile`: a pure-JVM project (Spring, Android) activates `scrumia-kotlin` alone and gets the same rules.
- `no-build-dependency`: The lane does not assume `scrumia-gradle`.
- `dependency-is-a-finding` answers `maintainability`: A rule or a scenario of the lane that needs one of those three modules to be understood is a finding on the lane, not on the consumer.

## Technical

### coverage

- `canonical-source` answers `duplication`: The rules' canonical source is `plugins/scrumia-kotlin/rules/`; this brick is the project-level statement of what the plugin refuses.

## Criteria

- `var-assigned-once` (nominal) [AC-24, BR-17] proves `val-by-default`, `grounded-on-the-documentation`: Given a Kotlin file with a `var` that is assigned exactly once in its declaring scope (the constructor sets it, or a single `=` in the function it lives in, with no later assignments), when the `scrumia-kotlin` implement register runs against the file, then a finding names the file, the rule (`01-data-modelling`) and one line of what was not met, that `val` carries the invariant and `var` is permitted only when reassignment is the behaviour, and cites the Kotlin coding conventions as its source; a `var` reassigned across iterations, inside a builder, or as a counter is not subject to this rule. Test: none automated. Checked by running the register against such a file.
- `double-bang-without-proof` (nominal) [AC-25, BR-18] proves `proof-before-the-double-bang`, `grounded-on-the-documentation`: Given a Kotlin file using `!!` on a nullable value, with no early return, no explicit null check, and no preceding `when` branch that has already excluded the null case on the same line or the line above, when the `scrumia-kotlin` implement register runs against the file, then a finding names the file, the rule (`02-null-safety`) and one line of what was not met, that `!!` papers over a nullable the surrounding code did not prove, and cites the Kotlin null-safety reference as its source; a `!!` preceded by an early return that makes the value non-null, or used in a test on a value the test constructed, is not subject to this rule. Test: none automated. Checked by running the register against such a file.
- `unstructured-concurrency-found` (nominal) [AC-26, BR-19] proves `structured-concurrency`, `grounded-on-the-documentation`: Given a Kotlin file that calls `GlobalScope.launch` outside the bootstrap, or wraps a suspending call in `runCatching`, or calls `Flow.collect` outside a `launch` block, or hard-codes a `Dispatchers.*` reference at a call site, when the `scrumia-kotlin` implement register runs against the file, then a finding names the file, the rule (`03-coroutines`) and one line of what was not met, that structured concurrency is the default and `GlobalScope` is the documented escape, and cites the Kotlin coroutines guide as its source; a `GlobalScope.launch` that is the application's bootstrap, the documented reason `GlobalScope` exists, is not subject to this rule. Test: none automated. Checked by running the register against such a file.
- `class-shape-found` (nominal) [AC-27, BR-20] proves `class-chosen-by-shape`, `grounded-on-the-documentation`: Given a Kotlin file with a hand-written `equals`, `hashCode` or `toString` on a class that `data class` would have generated, or a class with a string discriminator field naming a kind whose payload is set only for some values, or a `data class` with a single field whose wrapper identity is the value's identity, when the `scrumia-kotlin` implement register runs against the file, then a finding names the file, the rule (`04-classification`) and one line of what was not met, that `data class`, `sealed class` or `sealed interface`, and `value class` are chosen by shape, not by reflex, and cites the Kotlin classes reference as its source; a hand-written `equals` whose semantics disagree with what `data class` would have generated is also a finding. Test: none automated. Checked by running the register against such a file.
- `stateless-companion-found` (nominal) [AC-28, BR-21] proves `top-level-by-default`, `grounded-on-the-documentation`: Given a Kotlin file with a `companion object` whose every member is stateless and could be a top-level function, or an `object` expression used as a singleton, or a top-level function whose only purpose is to reach a private field of a class it does not belong to, when the `scrumia-kotlin` implement register runs against the file, then a finding names the file, the rule (`05-top-level`) and one line of what was not met, that top-level functions are the default for stateless helpers, `companion object` is for state that belongs on the class, and an `object` expression is not a singleton, and cites the Kotlin object expressions and declarations reference as its source; a `companion object` that holds state the class owns, or a named factory the convention reads as `Type.of(...)`, is not subject to this rule. Test: none automated. Checked by running the register against such a file.
- `visibility-too-wide-found` (nominal) [AC-29, BR-22] proves `private-by-default`, `grounded-on-the-documentation`: Given a Kotlin file with a `val` or `fun` declared with no visibility modifier whose surface is meant to stay inside the module but is reachable from any consumer that holds the type, or a `public` member promoted to silence a test that crossed the boundary, or an `internal` declaration the author treated as package-private, when the `scrumia-kotlin` implement register runs against the file, then a finding names the file, the rule (`06-visibility`) and one line of what was not met, that `private` is the default, `internal` is the module boundary (not the package) and `public` is for surfaces meant to cross a published boundary, and cites the Kotlin visibility modifiers reference as its source; a `val` or `fun` on a class that is a published surface (a library API, a module's outward-facing type) is not subject to this rule. Test: none automated. Checked by running the register against such a file.
