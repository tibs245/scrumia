# The modules

Twenty-nine modules exist, and each can be replaced. The first ones below run a project; [the others](#the-other-modules) say how to write a kind of code, or add something to a session. `scrumia-core` and `scrumia-rules` describe the composition instead of being part of it.

## `scrumia-core` — the kernel

Fills no slot and does nothing on its own. It describes the composition and makes it readable by agents.

| Skill | Role |
|---|---|
| `scrumia-init` | Installs or verifies the composition, generates the `CLAUDE.md` section |
| `scrumia-compose` | Inspects, modifies or diagnoses the composition |

It is the only non-optional module — without it there is no composition, just plugins side by side.

## `scrumia-rules` — no slot either

The rules-hierarchy format itself, not a topic: an **index** an agent reads first and always, **guides** it loads only on demand — one concern each — and **decisions** it loads only when a rule is being challenged. Sits beside `scrumia-core`: any module's knowledge skill, or a project's own conventions, can take this shape once it outgrows a single file — none has to.

| Skill | Role |
|---|---|
| `scrumia-rules` | The format reference: anatomy, navigation, precedence between sections — read first |
| `scrumia-rules-setup` | Scaffolds a project-local section: interview, harvest from code and lint configs, write, register in `CLAUDE.md` |
| `scrumia-rules-update` | Evolves a rule: challenges its decision, refines or supersedes it, updates the guide, logs the change |

**What it assumes**: nothing beyond `scrumia-core`.
**What it costs**: more files per rule — a guide and a decision instead of one paragraph — accepted so loading a rule for one task doesn't reload a whole corpus. Precedence itself is unchanged: **specific beats generic** still means project-local section over implementation module over the module it situates, per [ADR-0019](adr/0019-extends-replaces-composition-and-practices.md). See [ADR-0011](adr/0011-rules-hierarchy.md).

## `scrumia-specs` — `specs` slot

Specs as small files that include each other, or one directory per feature for the projects that began that way.

| Skill | Role |
|---|---|
| `scrumia-specs-setup` | Creates the specs tree |
| `scrumia-brick` | Writes, changes or converts a spec made of bricks |
| `scrumia-feature` | The same for the former format, one directory per feature |
| `scrumia-specs-find` | Navigates: finds the rule, walks the dependencies, loads minimal context |
| `scrumia-proposal` | Keeps what was thought of and not approved, and decides on what no ticket asked for |
| `scrumia-decision` | Records a question, its answer and why, and finds what was already settled |

**What it assumes**: specs live in the repo, next to the code.
**What it costs**: a command to install, [`scrumia`](studio.md#installing-it), and care when a shared brick changes: it changes everywhere.

## `scrumia-github-project` — `tracker` slot

Issues, sub-issues, GitHub Projects columns, branches and PRs.

| Skill | Role |
|---|---|
| `scrumia-project-setup` | Columns, labels, issue templates |
| `scrumia-refine` | Moves a ticket from Backlog to Ready for dev |
| `scrumia-ticket` | Executes a ticket: worktree, spec, code, tests, review, PR |
| `scrumia-review` | Routes a PR review and synthesizes |
| `scrumia-status` | On-demand progress view |

A `PreToolUse` hook blocks the creation of state files in the repo. It only sees `Write`/`Edit` — a Bash redirect is not covered. It narrows the main door, it is not a sandbox.

`scrumia-board` is the only thing here that talks to GitHub Projects — the skills call it rather than composing `gh project` themselves, because reading a board correctly means filtering it (`docs/adr/0013`, and the skill's own `references/projects-v2.md`).

**What it assumes**: `gh` authenticated, the [`scrumia`](studio.md#installing-it) command installed, and state outside the repo.
**What it costs**: GitHub dependency, nothing offline. This slot also owns the **code cycle** — branches, worktrees, PRs, merge — not just tracking. A module tracking elsewhere (Jira, Linear) would have to reimplement that, so **issues in Jira with PRs on GitHub is not composable today**: see `docs/adr/0013-tracker-stays-one-slot.md`, which defers the split and names what reopens it.

## `scrumia-teams` — `team` slot

Standing roles and sprint execution.

| Component | Role |
|---|---|
| `agents/scrumia-manager.md` | Board, splitting, routing, cadence — Opus |
| `agents/scrumia-business.md` | Business rules, vocabulary, compliance — Opus |
| `agents/scrumia-tech.md` | Architecture, contracts, debt, quality — Opus |
| `scrumia-team-setup` | Configures active roles, their models, escalation |
| `scrumia-sprint` | Prepares a sprint and consumes it as dynamic workflows |

Roles are enabled, disabled and added through configuration. Disabling a role is a documented trade-off, not a degradation.

## `scrumia-discovery` — `discovery` slot

Scoping an idea.

| Skill | Role |
|---|---|
| `scrumia-brainstorm` | Challenges an idea until it can be split |
| `scrumia-split` | Splits into features, creates the issues, ships the specs on a branch |

## `scrumia-impl-rust` — `implementation` slot

How we code in Rust: invalid states made unrepresentable, `Result` at the boundaries, typed errors per layer, one test per invariant.

| Skill | Role |
|---|---|
| `scrumia-rust` | The reference, loaded before writing Rust code in a covered app |
| `scrumia-rust-audit` | Measures the gap between an existing app and the rules |

**What it assumes**: nothing beyond Cargo.
**What it costs**: opinionated — `unwrap` refused, single-implementer traits refused; it says so and says why.

## `scrumia-impl-solidjs` — `implementation` slot

How we code in SolidJS: fine-grained reactivity without React reflexes, behaviour-first component tests, structure by feature.

| Skill | Role |
|---|---|
| `scrumia-solidjs` | The reference, loaded before writing SolidJS code in a covered app |
| `scrumia-solidjs-audit` | Measures the gap between an existing app and the rules |

**What it assumes**: Vitest available; Playwright if journeys are wanted.
**What it costs**: refuses habits imported from React, even comfortable ones.

## `scrumia-tdd` — no slot

Test-driven development, situated for an agent. Refines one point of the implementation contract: **how we test**.

| Skill | Role |
|---|---|
| `scrumia-tdd` | The reference: the cycle, the mock boundary, AC-to-test mapping |
| `scrumia-tdd-audit` | The state of an app's test safety net |
| `scrumia-tdd-refactor` | Puts a zone under test before touching it |

## `scrumia-solid-principles` — no slot

The SOLID principles, each with its application limit. Refines one point of the implementation contract: **which design principles**.

| Skill | Role |
|---|---|
| `scrumia-solid-principles` | The reference: the five principles and their limits, in OO and functional alike |
| `scrumia-solid-audit` | Violations **and** over-applications, on equal footing |
| `scrumia-solid-refactor` | Resolves one finding, in safe steps |

## `scrumia-tanstack-query` — no slot

TanStack Query as the answer to server state. Refines one point of the implementation contract: **how server state is fetched, cached and mutated**. One rule underneath it all: every query goes through a `queryOptions()` factory built on a key from a centralized `queryKeys.ts` — never an inline `queryKey`/`queryFn` pair.

| Skill | Role |
|---|---|
| `scrumia-tanstack-query` | The reference: query keys, `queryOptions()`, `useQuery` through testing, as guides loaded on demand |

**What it assumes**: a stack TanStack Query ships an adapter for (React, Solid, Vue, Svelte, Angular).
**What it costs**: a caching model to learn — this is not "just fetch"; the audit and refactor skills that would measure and close the gap on an existing codebase are not built yet, see [the roadmap](roadmap.md).

## `scrumia-design` — `design` slot

Identity, tokens and components as files in the repo; a `claude.ai/design` project as a review surface rather than the source of truth. The rule underneath it all: a value the tokens do not carry is a finding, never an inlined exception.

| Component | Role |
|---|---|
| `agents/scrumia-designer.md` | Visual identity, system consistency, legibility, visual a11y — Opus |
| `scrumia-design-setup` | Creates the tree, writes the identity, registers the role |
| `scrumia-design-system` | The reference: what lives where, the four questions before writing a component |
| `scrumia-design-sync` | Pushes and pulls components through `DesignSync`, one at a time |
| `scrumia-design-audit` | Measures an existing interface: drift and mutedness, two columns |

This is the one module that ships a standing role from outside the `team` slot — a role with no design system to guard would judge on taste, so it exists only where the slot is filled ([ADR-0014](adr/0014-roles-ship-with-their-capability.md)).

**What it assumes**: an identity someone can state. Setup stops rather than inventing one.
**What it costs**: the remote mirror can go stale, and syncing is deliberately component by component — a wholesale replace is a sync that skipped the review.

## The other modules

| Module | Slot | What it is about |
|---|---|---|
| `scrumia-impl-reactjs` | `implementation` | React 19: Server Components by default, Actions for mutations, state derived during render |
| `scrumia-kotlin` | `implementation` | Idiomatic Kotlin: null-safety, coroutines and Flow, value and sealed classes |
| `scrumia-kotlin-multiplatform-mobile` | `implementation` | Kotlin on Android and iOS. Brings the six modules it needs |
| `scrumia-ktor` | none | A Ktor server or client: routes as a tree, one long-lived client, tests in memory |
| `scrumia-gradle` | none | Gradle builds: version catalogs, convention plugins, caches |
| `scrumia-material3` | none | Material 3 screens on Android and Kotlin Multiplatform |
| `scrumia-html-css` | none | The right HTML element, accessibility, tests that ask what the person meets |
| `scrumia-compound-design` | none | Components made of parts, in React, Vue, Solid and Angular |
| `scrumia-rhf` | none | Forms with React Hook Form |
| `scrumia-zod` | none | Checking data where it enters, with Zod 4 |
| `scrumia-effect` | none | Failure as a value rather than an exception |
| `scrumia-functional-programming` | none | Functional programming, whatever the language |
| `scrumia-web-audience` | none | Audience measurement that needs no consent banner |
| `scrumia-maturity` | none | Optional evaluations of the specs: aspects looked at, spec risk, stability. Holds back nothing |
| `scrumia-questions` | none, experimental | An inbox for the questions that can wait |
| `scrumia-issues` | none, experimental | The tickets a session touched, and where each stands |
| `scrumia-roadmap` | none, experimental | The sprints planned, and what each lets you test |

Each has its page on [the site](https://tibs245.github.io/scrumia/), and its rules in its own `README.md`.

## How an app's modules compose

An app lists every module it draws on, and the list is per app. The implementation module owns the stack-specific "how"; the ones beside it own one cross-cutting answer each (how we test, which design principles) shared across stacks. The implementation module **situates** each for its stack — `scrumia-rust` explains what red-green looks like when the compiler is part of the safety net; `scrumia-solidjs` explains what SOLID means for components.

One precedence rule: **specific beats generic**. Implementation module over the module it situates, project override (`.scrumia/overrides/`) over both. See [ADR-0019](adr/0019-extends-replaces-composition-and-practices.md).

Consumption doesn't mean loading every module's full reference. Following the rules-hierarchy format ([ADR-0011](adr/0011-rules-hierarchy.md)), a knowledge skill's `SKILL.md` stops carrying content directly and becomes an **index**: a routing table (task phrasing → guide) plus a decisions table, with the actual content split into `guides/` (loaded on demand, one concern each) and `decisions/` (loaded only when a rule is challenged). An agent reads the index first, then opens only the guide its task routes it to — not the whole corpus. `scrumia-rules` (see above) is that format itself, plus the tooling to scaffold and evolve a project-local section in the same shape.

## Possible compositions

| Situation | Composition |
|---|---|
| Personal script, one app | `core` + `specs` |
| Project in exploration | `core` + `specs` + `discovery` |
| Framed backlog, in production | all, plus one implementation module per app |
| Team already on Jira | `core` + `specs` + a tracker module to write |
| Stable code conventions | everything except `implementation` |
| Legacy code to bring under test | add `scrumia-tdd`, start with its audit |

## Adding a module

A new module is justified when **a real project would want to fill that slot differently**. Otherwise, it's one more skill in an existing module.

**Which existing module is decided by placement, not by prose: a skill sits in the module that owns the knowledge its finding needs, never in the module that owns its output.** Every shipped audit skill is the proof — `scrumia-tdd-audit`, `scrumia-solid-audit`, `scrumia-rust-audit`, `scrumia-solidjs-audit`, `scrumia-design-audit` sit in the modules that own testing, the stacks and design, none in `tracker`, even though every one of them ends in issues filed there. "The module that already owns the output" would put a debt audit in `tracker` and force it to carry Rust, SOLID and design signal all at once, or reduce to a wrapper over skills that already exist — check a proposed placement against `ls plugins/*/skills/` before accepting it, since the capability it describes is often already shipped.

1. Create `plugins/scrumia-<name>/` with its `.claude-plugin/plugin.json`
2. Fill a slot — existing, or new and documented
3. Document the settings read under its own `params:`
4. Provide its `CLAUDE.md` line
5. Add the marketplace entry, then `claude plugin validate`

And the prohibition that matters: **never assume another module is present**. If a capability is missing, say so and propose the next step, rather than failing.

## Modules under consideration

- **`scrumia-tracker-local`** — a file-based tracker for projects without a remote. Would fill the same slot as `scrumia-github-project`, with the opposite trade-off — and writing it is the real test that the `tracker` slot is replaceable.
- **`scrumia-hexagonal`** — ports-and-adapters, refining "how the code is structured". A candidate once `scrumia-tdd` and `scrumia-solid-principles` have survived a pilot.

## Considered and not built

- **`scrumia-ceremonies`** — the retrospective and the debt audit survived their specification; the module did not, and the refactor session was dropped outright. The decision and the three reasons behind it are stated once, in `specs/bricks/feature/ceremonies.md`; this entry records the verdict rather than defining it.
