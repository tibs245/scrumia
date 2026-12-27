# HTTP transport

- icon: arrow-left-right
- area: Writing code
- uses: constraint/rules-cite-their-source (source = "the Ktor documentation", excluded = "a blog post, a tutorial, a conference talk, a community pattern, community advice")
- uses: constraint/pinned-to-a-major-version (source = "`https://ktor.io/docs/welcome.html`")
- uses: constraint/contributions-name-no-consumer
- implemented: plugins/scrumia-ktor
- impact: 3
- usage: 1

## Why

- `value`: For whoever builds a Ktor codebase, a server, a client or both: the shape the library asks for, stated as refusals a reviewer can read. Ktor's defaults are permissive: a missing `expectSuccess` is a silent failure, a hand-rolled `Json.decodeFromString` bypasses the serializer's configuration, a `println` in a handler is a logging seam nothing else can read.
- `measure`: Not instrumented today: nothing counts how many Ktor codebases ship with the per-call `HttpClient` or the real-port test, because the failure is silent until load.

## Scope

- `not-the-typed-error-paradigm` (out) [BR-8]: The module does not own the typed-error paradigm. A non-2xx is a non-2xx, and the application decides how to model it, with `scrumia-effect` or whatever it uses: `scrumia-ktor` says where the conversion lives, not how to write it.
- `not-the-build-wiring` (out) [BR-7]: The module does not own the build wiring of Ktor. The dependency declaration, the version pin, the engine choice and any `expectedBy` configuration live in `scrumia-gradle`, or in the project's own build file when no ScrumIA build module is active. `scrumia-ktor` opens no `build.gradle.kts`.
- `not-the-kotlin-language` (out) [BR-9]: The module does not own the Kotlin constructs used inside handlers: a coroutine, a sealed class or an extension function on `Route` follows the rules of `scrumia-kotlin`. The Ktor rules state what the handler does to Ktor, not what the code inside it does to Kotlin.
- `the-shape-is-elsewhere` (out): The contract every module owes (the manifest's fields, the shape of `extends.json`, the README's sections) is `feature/modular-composition`'s.
- `not-multiplatform-interop` (out) [BR-10]: The module does not own Kotlin Multiplatform interop. A Ktor client on iOS or a Ktor server on watchOS follows Ktor's KMM documentation, which `scrumia-ktor` does not restate.
- `no-surface-of-its-own` (out): The module carries no interface, and its rules encode no regulatory requirement or security control beyond what Ktor's own documentation states.

## Rules

### wiring: How Ktor is wired

- `anchored-in-the-library-seams` [BR-5] answers `security`, `observability`: HTTP wiring is anchored in the library's own seams, not in ad-hoc defensive layers. Authentication is `install(Authentication)` with a named provider, not a header check in a handler. Logging is `install(CallLogging)` with a filter, not a `println`. Serialization is `install(ContentNegotiation)`, not a `Json.decodeFromString` on `call.receiveText()`. The seam is the plugin; the bypass is the failure mode.
- `every-wait-has-an-end` answers `reliability`: Every client installs `HttpTimeout` and states how long it waits, to connect and in all. A wait that ends is a failure of the network: it is converted where the others are (`status-is-not-effect-semantics`), and only a request that can be repeated safely is sent again.
- `nobody-in-the-logs` answers `personal-data`, `security`: No log, on either side, holds a name, an e-mail, a token or a body. The client hides the `Authorization` header, a path is logged by its route and not by its values, and `LogLevel.BODY` and `LogLevel.ALL` stay out of production.
- `solid-http-wiring` [BR-4]: The module helps a Ktor codebase carry solid notions of HTTP wiring: grounded in the library's documented API, applied to its surface rather than the application's domain, and reasoned about in its own abstractions (`Application`, `HttpClient`, `Route`, `Principal`, `ApplicationConfig`). Not fashionable, not "defensive", not framework-specific.
- `eight-families-and-a-ninth-rule` [BR-6]: The module states the eight rule families Ktor owns, once and in one plugin: routing (declared as a tree), content negotiation (installed once), HTTP client (built once, closed once), authentication (named providers), test client (the in-memory engine), server configuration (outside the code), WebSockets and SSE (each where it fits), observability (through `CallLogging`). `status-is-not-effect-semantics` is a ninth rule. Each family carries at least one falsifiable criterion here.
- `server-or-client-named`: Each rule names the side it concerns, the server or the client. A rule that concerns both says where each side installs it.
- `status-is-not-effect-semantics` [BR-8]: The ninth rule, `http-status-is-not-effect-semantics`, is the line the module exists to hold. A rule that conflates HTTP status with effect semantics (a `Result.failure` whose body is `r.status`, a handler that catches a domain error and responds `404` without naming which one) is named as misplaced. The conversion is named, exhaustive and on the client side.

### registers: What each register receives

- `only-home-of-the-ktor-rules` answers `duplication`: The nine rules are stated once, in the plugin's `rules/`, and no other feature restates them. `scrumia-effect`, `scrumia-gradle` and `scrumia-kotlin-multiplatform-mobile` hold only their own concerns, and this module's `extends.json` reaches into no other module's tree.

### adopting: Adopting the module

- `taken-alone` [BR-1]: A project activates `scrumia-ktor` alone: a pure-JVM service, a Ktor-on-Android client, a Kotlin/JS browser app or a CLI that talks to a Ktor server. The rules are about a library, not a stack.
- `no-settings`: The module reads no ScrumIA settings. The Ktor configuration block (`install(ContentNegotiation)`, `install(Authentication)`, `defaultRequest`) and `application.conf` are the project's; a rule that requires a configuration value names its key, it does not read ScrumIA's settings register.
- `documentation-is-the-single-source`: The documentation followed is that of Ktor 3.x: the citation is the link, the pin is the contract.

## Contract

### registers

- `three-registers` [BR-2]: The plugin `scrumia-ktor` extends `implement`, `review` and `find-spec`: a project gains the rules while writing Ktor code, again while reviewing it, and the mapping when an agent looks up a Ktor question. A project running none of these extension points pays no cost.
- `implement-entries`: `implement` carries the nine refusals, each with `type` `refusal` and `when` `required`, and one method, `ktor-audit`.
- `review-entries`: `review` carries nine refusals, each the review-side form of an `implement` refusal: the same `read` path, worded for a reviewer reading a diff.
- `find-spec-entry`: `find-spec` carries one entry, the mapping of keys in `rules/ktorspec-finding-keys.md`, which names rules by short name; each resolves to a file of this plugin.

### adopting

- `adopted-by-listing-it`: A project adopts the module by listing it under `modules:` in `.scrumia/config.yaml`, and the rules take effect on the next `scrumia-extends` call. A project that enables it in its harness but omits it from `modules`, project-wide and per app, gains no rules, as `feature/modular-composition` states.

## Technical

### adopting

- `declared-to-the-marketplace`: `.claude-plugin/plugin.json` declares name, version, description and keywords; the repository's `.claude-plugin/marketplace.json` registers the same name and version; `site/modules.json` declares the emoji and the slot; `site/i18n/{en,fr}/modules/scrumia-ktor.json` carries the texts of the module's page.

### auditing: Rule files and audit

- `a-rule-file`: Each of the nine rule files has the same shape: what is refused (a small code fragment of the failure mode), what is written instead, why (the failure mode prevented and the reader who would notice the rule's absence), and `Sources complémentaires`, the URLs the rule cites with the Ktor major version pinned.
- `the-audit`: `skills/ktor-audit/SKILL.md` asks nine questions, one per rule and in order, and reports findings without changing code. Each question is read from the rule file the entry's `read` names and ends in a `grep` command the audit can run again.
- `the-audit-description`: The skill's `description` names the audit's subject, its triggers (before adopting the module on an existing codebase, when a Ktor-shaped bug ships, to check a new route before review) and the version pin.
- `stops-on-another-major`: On a Ktor 2.x codebase the audit stops at the version check and reports the drift.
- `tried-alone`: Each criterion runs on a pure-JVM Ktor codebase that activates `scrumia-ktor` without `scrumia-effect`, `scrumia-gradle` or `scrumia-kotlin-multiplatform-mobile`: their absence proves the rule is not theirs.

## Criteria

- `activates-alone` (nominal) [AC-1, BR-1, BR-2] proves `taken-alone`, `three-registers`, `adopted-by-listing-it`: Given a project whose `.scrumia/config.yaml` lists `tibs245/scrumia:scrumia-ktor` and none of `scrumia-effect`, `scrumia-gradle` or `scrumia-kotlin-multiplatform-mobile`, when `scrumia-extends --modules` runs, then `scrumia-ktor` appears and the other three do not, and the `implement`, `review` and `find-spec` registers carry its directives. Test: none automated. The command is run in such a project.
- `server-and-client-apart` (nominal) [AC-2] proves `server-or-client-named`: Given a developer reading `routing-is-a-tree`, `content-negotiation`, `authentication-is-a-named-provider`, `tests-run-on-the-test-application` and `server-configuration-outside-the-code`, when they read each rule, then it is named in terms of either the server surface (`routing`, `install(...)`, `authenticate`) or the client surface (`HttpClient`, `expectSuccess`, `ResponseException`); a rule that applies to both (content negotiation) says so and distinguishes the two installation sites, the server's module function and the client's construction block, and the types each sees, `Application` and `HttpClient`. Test: none automated. The rule files are read.
- `route-outside-the-tree` (nominal) [AC-3, BR-6] proves `eight-families-and-a-ninth-rule`, `the-audit`: Given a Ktor project, when an `intercept(ApplicationCallPipeline.Call)` block is added that filters on `call.request.path() == "/users"` and responds directly, then `ktor-audit` reports a finding under `routing-is-a-tree`, reproducible by a single `grep` and surviving a second run. Test: none automated. The audit is run on such a project.
- `hand-rolled-parse` (nominal) [AC-4, BR-6] proves `anchored-in-the-library-seams`, `the-audit`: Given `install(ContentNegotiation)` with `json()` in the module function, when a handler is added that calls `Json.decodeFromString<CreateUser>(call.receiveText())`, then the audit reports a finding under `content-negotiation` naming the file, the line and the one-line fix, `call.receive<CreateUser>()`. Test: none automated. The audit is run on such a project.
- `per-call-client` (nominal) [AC-5, BR-6] proves `eight-families-and-a-ninth-rule`, `the-audit`: Given a Ktor project, when a function is added that builds `HttpClient(CIO)` in its body to make one request, then the audit reports a finding under `http-client-lifecycle`, and a second one if a sibling `HttpClient` is built without `expectSuccess = true` in its configuration block. Test: none automated. The audit is run on such a project.
- `check-inside-the-handler` (nominal) [AC-6, BR-6] proves `anchored-in-the-library-seams`, `the-audit`: Given `install(Authentication)` absent and a handler that reads `Authorization`, verifies a token by hand and responds `401` on failure, when the audit runs, then it reports a finding under `authentication-is-a-named-provider` naming the handler and the absent `install(Authentication)` call. Test: none automated. The audit is run on such a project.
- `real-port-test` (nominal) [AC-7, BR-6] proves `eight-families-and-a-ninth-rule`, `the-audit`: Given a test class containing `embeddedServer(Netty, port = 8080).start(); delay(500); client.get("http://localhost:8080/...")`, when the audit runs, then it reports a finding under `tests-run-on-the-test-application` naming the test class, the `embeddedServer` call, the `delay` and the localhost `HttpClient.get`, and the finding survives a second run. Test: none automated. The audit is run on such a project.
- `literal-port-or-secret` (nominal) [AC-8, BR-6] proves `eight-families-and-a-ninth-rule`, `the-audit`: Given `fun main() = embeddedServer(Netty, port = 8080)` and a `val secret = "s3cr3t-dev-key"` in module code, when the audit runs, then it reports two findings under `server-configuration-outside-the-code`, one for the `embeddedServer` call and one for the literal secret. Test: none automated. The audit is run on such a project.
- `protocol-that-does-not-fit` (nominal) [AC-9, BR-6] proves `eight-families-and-a-ninth-rule`, `the-audit`: Given a `webSocket("/events")` whose body never reads an incoming frame and only sends to the client, and a `get("/ticker")` that uses `respondTextWriter(contentType = ContentType.Text.EventStream)` with an infinite loop and no `id:` line, when the audit runs, then it reports two findings under `websockets-and-sse-each-fit-one-shape`, one for the one-way websocket and one for the SSE loop that never reconnects. Test: none automated. The audit is run on such a project.
- `println-in-a-handler` (nominal) [AC-10, BR-6] proves `anchored-in-the-library-seams`, `the-audit`: Given `println("GET /orders ...")` in a handler and a sibling handler that does `MDC.put("userId", id)` without clearing it, when the audit runs, then it reports two findings under `observability-is-the-call-logging-plugin`, one for the `println` and one for the uncleared MDC. Test: none automated. The audit is run on such a project.
- `status-turned-into-a-failure` (nominal) [AC-11, BR-6, BR-8] proves `status-is-not-effect-semantics`, `the-audit`: Given a client function returning `Result<User>` that converts on `r.status.isSuccess()` to `Result.success(r.body())`, or to `Result.failure(UserNotFound(id))` for every non-2xx, when the audit runs, then it reports a finding under `http-status-is-not-effect-semantics` stating that the conversion is unnamed, not exhaustive over the exception types of `expectSuccess = true`, and conflates HTTP status with domain semantics; the finding's `read` points at `plugins/scrumia-ktor/rules/http-status-is-not-effect-semantics.md` and nowhere in `scrumia-effect`. Test: none automated. The audit is run on such a project, and the `read` field is asserted apart.
- `passes-the-anatomy-check` (nominal) [AC-12] proves `declared-to-the-marketplace`: Given the project with `scrumia-ktor` activated, when `python3 plugins/scrumia-core/bin/scrumia-module check plugins/scrumia-ktor --json` runs, then the verdict's `state` is `clean` with an empty `findings` list, and `python3 tools/validate.py` exits `0`. Test: those two commands.
- `paths-stay-inside` (nominal) [AC-13] proves `only-home-of-the-ktor-rules`: Given an `extends.json` contributing to `implement`, `review` and `find-spec`, when each `read` value is resolved from the module's root, then every path is under `plugins/scrumia-ktor/`. Test: none automated. The paths are resolved and read.
- `stated-in-one-feature` (limit) [AC-14] proves `only-home-of-the-ktor-rules`: Given a project without the three other modules, when the specs are searched for `routing-is-a-tree`, then only this feature answers, pointing at `plugins/scrumia-ktor/rules/routing-is-a-tree.md`: no other feature restates the rule. Test: none automated. A recursive `grep` over the specs.
- `client-without-a-limit` (limit) proves `every-wait-has-an-end`: Given an `HttpClient` built without `HttpTimeout`, when the audit runs, then it reports a finding under `http-client-lifecycle`. Test: none automated. The audit is run on such a project.
- `token-in-a-log` (limit) proves `nobody-in-the-logs`: Given a client that logs its headers without hiding `Authorization`, or a server that logs an e-mail, when the audit runs, then it reports a finding under `observability-is-the-call-logging-plugin`. Test: none automated. The audit is run on such a project.

## Assessment

- `accessibility` (irrelevant): It has no screen, as `no-surface-of-its-own` says: it is about server and client code.
