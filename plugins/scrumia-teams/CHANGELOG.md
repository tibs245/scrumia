# Changelog — scrumia-teams

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.8.1] - 2026-12-31
### Changed
- `scrumia-sprint` and `scrumia-sprint-fast` name a ticket branch with the commit types of the
  release-versioning spec, which now also admits `test`, `ci`, `style` and `revert`.
- The manager role knows that the tracker module says what a scoping signal's record looks like and how
  to find it across the project.

### Fixed
- `scrumia-sprint`, `scrumia-standup` and `scrumia-team-setup` no longer say that two sessions stay
  consistent without coordinating. Nothing locks or claims a ticket beyond its column: when both write to the
  same card, the last write stands, with no error. Do not give two sessions the same ticket.

## [0.8.0] - 2026-12-30
### Changed
- **Breaking. The verdicts already written on tickets open no merge any more**, and the gather of a sprint no
  longer reads them. It reads those of each ticket's pull request, where the roles now write them, with the
  commit they read. A ticket under way whose verdict is on the ticket comes out as `not_run`, and its review
  runs again. Take this version together with that of `scrumia-github-project` that says the same.
- **Breaking.** `scrumia-pick-model` asks the project's tracker for the ticket, and never GitHub itself. A
  project without a tracker module gets no model for a ticket, and is told so: add the tracker, or give
  `--scope` and `--risk`. A ticket need not be a number any more: the tracker says whether it knows it.
- **Breaking.** `scrumia-pick-model` needs the `scrumia` command: install it before taking this
  version. Missing, it exits 127 and [says how to get it](https://github.com/tibs245/scrumia/blob/main/docs/studio.md#installing-it);
  too old, it exits 1 and says how to update. Its arguments, answers and exit codes are the same, but
  for what is said here and for two ticket numbers at once, now refused. `jq`, `yq`, PyYAML and
  `scrumia-extends` are no longer needed for it.
- `scrumia-sprint-fast` merges a ticket's pull request on the commit whose checks were green, and no other.
- `scrumia-sprint` says which commits came after the verdict of a role, makes a blocked pull request a draft
  again, and marks ready the draft whose review it had to run itself.
- `scrumia-sprint` and `scrumia-sprint-fast` leave out a ticket that gets no model, and say why.
- `scrumia-sprint` no longer needs `jq`.
### Added
- `scrumia ticket model` answers what `scrumia-pick-model` answers.
- `scrumia-pick-model` also gives the `id` of the ticket and how it is written, `shown`. `issue` is still there.
### Removed
- **Breaking.** `scripts/pick-model.sh`, deprecated in 0.5.0: run `scrumia-pick-model`.
### Fixed
- **Breaking.** A ticket that cannot be read gets no model: `scrumia-pick-model` answers `ok: false` and
  exits 1. It answered the `unlabeled` model, as if the ticket carried no label, when the ticket did not
  exist, the network was down or nobody was signed in.
- On macOS, a grid out of capability order is reported with its faulty cells: the list was empty.

## [0.7.1] - 2026-12-28
### Changed
- `scrumia-sprint-fast` Step 10 and `scrumia-sprint` Step 5 start the end-of-sprint checks
  together on the rebased head, instead of one after another. A red's fix runs again only the
  checks it touches, and the sprint PR's body gives each check's start and end time (#496).

## [0.7.0] - 2026-12-28
### Added
- `extends.json` — Manager, Business and Tech are listed by `scrumia-extends convene`, which listed only the roles other modules ship.
- `scrumia-pick-model` warns on a grid that descends `execution.order` or declares none, and gives no model for a cell that descends it or passes the new `execution.ceiling`.
- `studio.json` — ScrumIA Studio shows this module's own guides in its documentation, and
  searches them.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `studio.json` — ScrumIA Studio says what this module is for, its commands and its settings, in
  English and in French (#490).

### Changed
- When a person stops a sprint, its unfinished tickets go back to the ready column, with a comment
  saying where the started work is (#490).
- A missing business rule goes to the business role first, and to the person when it cannot answer.
- `scrumia-sprint-fast` reports a ticket merged without review as `pending global review`.
- The business and tech roles find the specs through the contract alone, whatever their format,
  read the shared specs a feature includes, and cite a rule by the identifier the project uses.
- `scrumia-sprint` asks for a changelog entry in the specs only where the contract names one.
- `scrumia-sprint` and `scrumia-sprint-fast` — once the human has launched, each ticket of the
  batch moves to the `selected` step (`To dev`), and the board shows what is in the sprint.
- `scrumia-sprint` and `scrumia-sprint-fast` — a ticket's gate 1 runs the unit tests of the features
  and code it touches and of what relies on them, not all those of the app.
- `scrumia-sprint` and `scrumia-sprint-fast` — once the sprint has merged, every ticket is checked. No
  step moves a card to `done` at the merge.
- Gate 2 — a small and obvious change (`scope/S`, low or medium risk, its answer already given
  by a rule or common practice, no business impact) draws no role review, even when it edits a
  spec; a business impact always draws one, and so does a doubt.
- The skills read `execution`, `escalation` and `sprint` from this module's own `params:` through
  `scrumia-extends`; `settings.team.roles` stays where it was (#490).

### Fixed
- The configuration is read where the `yq` installed is the one that does not know `-o=json`, as
  Ubuntu's: it was said to be empty or invalid.
- `scrumia-sprint-fast` says in words that the role review waits for the sprint's PR. It called
  `scrumia-ticket` with an option that does not exist.
- `scrumia-pick-model` — a `yaml.py` or a `json.py` at the root of a project is no longer run
  in place of Python's own when a tool reads the configuration.

## [0.6.1] - 2026-09-14
### Changed
- `scrumia-sprint` — its execution outline names the level each step runs (the touched
  app's unit suite inside the cycle; all unit tests plus only the impacted integration
  tests at gate 1 and after every rebase), and Step 5 runs the end-of-sprint full run on
  the rebased sprint branch before marking the sprint PR ready, with the union coverage
  summary in its body. The cadence is cited from `features/business/dev-flow/`
  § *Which test level runs when*, never restated (#480).
- `scrumia-sprint-fast` — Step 6 says what "green CI alone" runs, Step 9 names the
  autosquash as the rebase that triggers the re-run, and Step 10's re-check is the
  end-of-sprint full run: all three levels, or the project's declared manual walk, with a
  red end-to-end run blocking gate 3 on the sprint PR (#480).

## [0.6.0] - 2026-09-10
### Added
- `scrumia-sprint` Step 2b — the sprint is designed once between the batch and its
  validation, seams first then per app; Step 4a commits the design's durable decisions as
  spec edits on the sprint branch and opens the sprint PR as a draft on them before any
  worktree is cut; Step 1 crosses the tickets' footprints with `scrumia-board overlap`
  instead of reading a free-text scope (#476, ADR-0025).
- `sprint.design.model` — the exact model that writes a sprint's design, resolved through
  the cascade; `opus` stands in and the sprint's presentation says so. `scrumia-team-setup`
  Step 4b seeds and documents it (#476).
- `scrumia-sprint-fast` inherits Step 2b; its global review reads the aggregate against
  the design and greps every retired symbol; Step 11 marks the draft ready instead of
  opening a second PR (#476).

## [0.5.0] - 2026-08-27
### Added
- `registers.json` and `dependencies.jsonl` — this module opens the `convene`, `sprint`
  and `sprint-fast` registers, and declares the names it runs, qualified by their source. `scrumia-standup` picks up a role another module ships from the `convene`
  register rather than from a list it maintained about modules it does not own.
- `scrumia-sprint` creates and pushes `sprint/<milestone-slug>` from the default
  branch before the first ticket worktree is cut, then cuts every ticket worktree
  from that branch. A ticket branch is named after its final intent — what it
  delivers at merge — not after the phase it starts in. Step 5's gather reports
  the sprint branch's state alongside the per-ticket verdict. The rule is stated
  once in `features/business/dev-flow/` § *The sprint branch*; this skill cites
  it.
- `scrumia-sprint-fast` — a `sprint-fast` mode for a small batch of ready tickets,
  opened by `/sprint-fast`. Each ticket runs `scrumia-ticket` without its
  per-ticket role review and merges into the sprint branch on gate 1 alone; one
  global review runs on the sprint branch against the default branch; findings
  land as `fixup!` commits on fix branches cut from the sprint branch's tip;
  the orchestrator is the only executor that autosquashes the sprint branch,
  after the gather has verified every ticket worktree is closed and no ticket
  branch cut from the sprint branch is live; gate 1 and the global review
  re-run on the post-squash state before the sprint PR opens; gate 3 stays
  human. Steps 1–3 are the normal sprint's and are cited, not restated — the
  normal sprint is unchanged in its review policy, and the new skill owns only
  what differs. The rule is stated once in `features/business/dev-flow/`
  § *sprint-fast*; this skill cites it.
### Changed
- The manager role now says that gate 2's scoping signal reaches it recorded against the
  ticket rather than mentioned in passing, and on what condition it is owed at all: only
  where the scope axis's own questions would have answered higher. Which venue holds the
  record is left to the `tracker` slot, as the rule itself leaves it. It also states that
  nothing is written about what the manager owes on receipt, so the role stops short of
  inventing one (`features/business/dev-flow/`, #222).
- `scrumia-pick-model` resolves the execution policy through `scrumia-extends --settings`,
  the composition's three-layer cascade, instead of reading `settings.team.execution` out of
  `.scrumia/config.yaml`. A matrix cell overridden in `.scrumia/config.local.yaml` now
  actually changes the answer, and a project that has moved the block into this module's
  `params:` keeps working — both shapes are read and merged key by key while the migration
  is in flight, the migrated key winning **within a layer**; across layers the cascade's
  order decides, so a machine still writing `settings.team.execution` outranks a repository
  that has migrated. This module names that nest when it asks rather than leaving
  `scrumia-core` to guess it — through `scrumia-extends --legacy`, so **this release
  requires the `scrumia-core` that ships it**; against an older one it stops and names what
  it could not resolve rather than answering a model. The key its `params:` sit under comes from the
  project's own declaration, so a `local:` or `shared:` source resolves like a marketplace
  one.
- `scrumia-pick-model` answers **no model at all** when no layer carries a grid — including
  when `scrumia-core` is absent from the session — instead of falling back to `unlabeled`
  and returning a plausible model name nobody configured. A grid with a hole in one cell is
  unchanged: that is data, and it still answers. The values around the grid (`unlabeled`,
  `unrated_risk`, the label prefixes) keep their built-in defaults, and each one that stands
  in is now named on stderr.
- `scrumia-core` is now load-bearing for this module: `scrumia-extends` was already declared
  in `dependencies.jsonl`, but a project that ran this module without it used to get answers
  anyway. It now stops. Nothing that composes correctly is affected; a composition that was
  quietly incomplete finds out.
- The execution-policy tool is published as the name `scrumia-pick-model`, which the harness
  puts on the session's PATH, and every skill and role runs that name instead of a path.
  Reaching it by path only ever worked in this module's own repository: installed, the module
  sits one version segment deeper and the path resolved to nothing at all.
- `scrumia-sprint` reads the board by the tracker module's published name rather than by a
  path into it, and says what to do when the name is not found — never read the board by hand.
- Every link into this repository's ADRs and specs is an absolute URL: a relative one assumed
  a consuming project had files it has never had.
- `README.md` — addressed to whoever is deciding whether to run this module, not to the
  agent that already does: what it answers, what it refuses, what it ships.

### Deprecated
- `settings.team.execution` in `.scrumia/config.yaml` — this module's policy moves into its
  own `params:` under the `modules:` mapping (ADR-0021). Both shapes are read and merged key
  by key, so a project migrates one key at a time; the retired nest is removed at the second
  release after the one shipping this, and this module stops naming it before `scrumia-core`
  stops accepting the name. `settings.team.roles` is unaffected — it declares the team, not
  this module's configuration.
- `scripts/pick-model.sh` — kept as a shim that warns and delegates. It is removed at the
  second release after the one shipping this; run `scrumia-pick-model`.

## [0.4.0] - 2026-08-10
### Added
- The `team` slot: standing roles and sprint execution.
- The `manager`, `business` and `tech` standing roles.
- `scrumia-standup` — convenes the roles without starting anything; `scrumia-sprint` — runs a batch of ready tickets, one isolated worktree each; `scrumia-team-setup` — configures which roles run on which models.
- `pick-model.sh` — answers which model a ticket runs on, so a skill acts on its instruction instead of re-reading the matrix.

Earlier versions shipped without a changelog; `0.4.0` is the first version this file
describes, and it states what the module carries rather than reconstructing how it got
there. That history is in the repository's git log and its issues.
