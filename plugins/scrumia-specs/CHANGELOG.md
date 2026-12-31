# Changelog — scrumia-specs

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [2.0.1] - 2026-12-31
### Changed
- `scrumia-feature` no longer gives the commit types as its example of a rule an ADR owns.

## [2.0.0] - 2026-12-30
### Added
- `scrumia spec list`, `weigh`, `dependents`, `icons` and `proposal` take `--json`, as the other commands
  that read the specs. They ignored it.
### Changed
- **Breaking**: `scrumia-spec` runs the `scrumia` command, to install in the place of the
  `scrumia-spec` engine: `scrumia-spec` says how when it is missing or too old. Its commands, answers
  and exit codes are otherwise the same, and `SCRUMIA_SPEC_BIN` still points at a build of the engine.
- The skills, the rules and the specs contract say `scrumia spec`, and so do its help and its errors, under
  both names: an error starts with `scrumia spec:`. `SCRUMIA_BIN` points it at a build; `SCRUMIA_SPEC_BIN`
  only serves the former name. Update `scrumia-core` with this version: it publishes `scrumia`. Then run
  `scrumia-init` again to renew the contract in your `CLAUDE.md`.
### Deprecated
- `scrumia-spec`: use `scrumia spec`. The name still works, and is removed two releases after this one.
### Removed
- The archives `scrumia-spec-<system>` of a release: take `scrumia-<system>`, which also holds
  `scrumia-spec` until that name goes. A script that downloads the former ones has to change the address.

## [1.0.0] - 2026-12-28
### Added
- Composed specs: `scrumia-brick` writes a spec as small files that include
  each other by name, beside the per-feature format, which is unchanged. A project without
  a `specs/bricks` directory sees no difference.
- `scrumia-proposal` says what to do with something no ticket asked for, and keeps ideas as
  proposals: undecided, next version, later or declined, each with its reason.
- `scrumia-spec approve` asks for the words of the person who said yes (`--said`): an agent may
  propose and advise, never approve.
- `scrumia-spec` on PATH launches the engine that searches, assembles, checks and crosses
  those specs. The engine is compiled and installed apart; without it the command says how.
- `extends.json` contributes the unplanned-addition rule to `implement` and `review`, and
  the reading of proposals to `scope-idea`.
- `specs/deciders.md` says who decides on what, by GitHub account; `scrumia-spec deciders` reads it,
  and an open question names those it is for. A decision can be archived.
- `specs/summaries/<language>/words.md` translates the sentences of the drawings and the titles of
  decisions and ideas; `scrumia-spec languages` lists what it lacks.
- `scrumia-brick` says where a sketch names a rule, so that a card, a section and a detail are
  told apart when the studio frames them.
- `scrumia-brick` has a `Scope` section for what a brick covers and what it leaves to others,
  kept apart from its rules; `overwrite:` for the rule of one brick that takes the place of a
  shared one; and asks each constraint what it
  protects, each mechanism and kind of data what it serves, and where each comes from.
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `scrumia-brick` gives each new brick an icon nobody carries yet, so that people find it at
  a glance in the studio.
- `scrumia-brick` says how to sum a brick up in plain words, in each language the project
  lists, how to keep the translations up to date, and which rules to mark as essential.
- `scrumia-brick` says how to write where a screen leads (`leads`, `reached`) and the
  journeys people take through the screens (`specs/journeys/`), and to correct them when the
  navigation changes.
- `scrumia-brick` writes contracts between apps and the data they carry, by hand and before the
  code: each field with a strict type and its limits, each reason to refuse, and examples that
  become the tests of both sides. `scrumia-spec contracts <openapi|graphql>` writes the standard
  file from them, and the setting `contracts` says which one the project uses.
- `scrumia-brick` has each criterion name the rules it proves (`proves`), gathers rules under
  headings that have a name, and makes a large feature of smaller ones (`- part:`), read short
  or laid flat with `scrumia-spec show <feature> --flat`.
- `scrumia-spec places` says where each shared brick belongs: as near as can be to the features
  that use it. One used in several areas says why on a `- generic:` line, or the check asks (#490).
- What is already written is noticed by its meaning, in other words or another language:
  `scrumia-spec near` before writing a rule, `duplicates` to look for repetitions, `submit` for
  a decision or an idea. The settings `compare.model` and `compare.address` choose the model,
  `voyage-4-nano` on the machine unless said otherwise; without one, words are compared (#490).
- Decisions and proposals keep `other-words`, other ways to say the same thing, and
  `scrumia-spec also` adds the ones that missed a repetition.
- `extends.json` contributes “No rule is written twice” to `review`, and “What the product does
  already” to `scope-idea`.
- The specs can also be written by hand in ScrumIA Studio, sentence by sentence: the files keep the
  format `scrumia-brick` describes, and what would no longer hold is refused.
- `extends.json` contributes “Both sides keep to the contract” to `implement`, and “An exchange
  has its contract” to `review`.
- `studio.json` — ScrumIA Studio says what this module is for, its commands and its settings, in
  English and in French (#490).
- A criterion names the rules it proves, `` proves `nothing-lost` ``. `scrumia-brick` and the two
  pages on criteria and on spec and code say how, and that a line saying only what a brick does not
  cover goes under `Scope`, marked `(out)`.
- `scrumia-spec state` says how far a feature is, from a draft to implemented or obsolete, what
  each step asks, how much of it holds, and what it owes. `scrumia-brick` says when to write `implemented`, `draft`,
  `debt` and `obsolete`, and `extends.json` contributes “A feature that is built says where” (#490).
- A brick may carry an assessment of its maturity: `impact`, `usage`, the aspects a rule `answers`,
  a section `Assessment` and who confirmed it. All of it is optional, and none changes what
  `scrumia-spec check` and `scrumia-spec state` say. `scrumia-spec maturity` and
  `scrumia-spec confirm` read and confirm it for the module `scrumia-maturity` (#490).

### Fixed
- `scrumia-feature` no longer sends every project to two scripts that only ScrumIA's own
  repository has.

### Changed
- `scrumia-specs-setup` gives a new project composed specs, under `specs/`. A project whose
  features are directories keeps them as they are, and moves one at a time when it wants to:
  [the guide](https://github.com/tibs245/scrumia/blob/main/docs/migrating-to-1.0.md).
- `/feature` and the specs contract follow the format the project uses. In a project that is
  converting, a feature that still is a directory is updated where it is.
- The `write-spec` register names `scrumia-brick`, which sends a project whose features are
  directories to `scrumia-feature`.
- What this module gives `implement` and `review` about criteria and about spec and code opens
  two short pages that hold for both formats, instead of the catalog of the former one.
- `scrumia-specs-find` finds the owner of a rule, the context of a ticket and what depends on a
  brick in composed specs, not only in directories.
- `scrumia-brick` says how a criterion is cited and tested, and where each file of a directory
  goes when a feature is converted.

## [0.5.0] - 2026-08-17
### Added
- The catalog splits into **angles**: one directory per angle under
  `scrumia-feature/references/angles/<angle>/`, each shipping `context.md` (what it
  answers, what activates it, the questions that explore it, its boundary),
  `template.md` and `checklist.md` — the review guard-rails naming the defects that
  angle actually produces. `references/catalog.md` becomes the index of the eleven.
- Activation is answered rather than felt: each content-tested angle carries a table of
  closed questions with the answer to take when unsure. A project overrides any of them
  through `params.angles` — `always`, `context` (default) or `never`.
- `scrumia-feature` gains a numbered creation procedure whose order is what prevents the
  format's most common defect, and a mandatory report of which angles were declined and
  on which answer — an absence nobody can see was considered asserts nothing.
- The disposition on disk is stated: when a feature sits inside another, the test that
  decides it, and the three constraints that come with nesting.
- `index.md`'s `Links` vocabulary is a closed set of nine keys — four structural,
  declared on both sides; five referential.
- `tools/validate.py` gains `check_angle_directories`, `check_feature_links` and
  `check_feature_nesting`.
- `registers.json`, `extends.json` and `dependencies.jsonl` — this module opens the
  `write-spec` and `find-spec` registers, contributes the spec-before-code rule to
  `implement` and the spec/code gap to `review`, and declares the names it runs.
- `scrumia-specs-find` asks the `find-spec` register what else this project loads with a
  spec — the register it opens was, until now, promised and never consulted.
- The catalog states where a feature-format rule is restated — the six sites a sweep
  has to reach, ordered by damage — and distinguishes a criterion's own falsifiability
  (`qa.md`, "must be able to fail") from ADR-0004's feature-splitting *verifiable*, which
  is a different property under a shared word.
- `format-feature.md`, the format's rationale, moves from this repository's own `docs/`
  to ship inside `scrumia-feature` itself, alongside the catalog it explains: a project
  reads the version of the rationale that matches its installed skill, not whatever this
  repository's `main` branch carries.
### Changed
- The changelog entry drops its `PR:` field and gains a `Category:` — an entry names
  only what exists when it is written. The catalog and the template state the new shape.
- `scrumia-feature/SKILL.md`'s history rule is now an explicit must/must-not checklist
  instead of prose alone, and states `business.md`'s sourcing boundary against ADRs and
  acceptance criteria explicitly — an executor following only `scrumia-ticket` had no
  reason to open this file's rule before writing.
- `README.md` — addressed to whoever is deciding whether to run this module, not to the
  agent that already does: what it answers, what it refuses, what it ships.

## [0.4.0] - 2026-08-10
### Added
- The `specs` slot: per-feature specs as a contextual file catalogue under `features/`, not a monolithic PRD.
- `scrumia-feature` — creates, updates and audits a feature, applying the catalogue rather than a fixed template; `/feature` invokes it.
- `scrumia-specs-find` — finds the feature that owns a rule, so a ticket loads its context instead of the whole tree.
- `scrumia-specs-setup` — installs the tree.

Earlier versions shipped without a changelog; `0.4.0` is the first version this file
describes, and it states what the module carries rather than reconstructing how it got
there. That history is in the repository's git log and its issues.
