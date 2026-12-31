# Changelog — scrumia-github-project

All notable changes to this module, on [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [0.9.0] - 2026-12-31
### Added
- A label per feature on tickets, `f/checkout` for `feature/checkout`, to filter the board. `scrumia-refine`
  creates and puts it, then tells you when an open ticket of the same feature asks for the same thing.
  The name written in the ticket still counts first, and a project without specs gets no such label.
- `scrumia-project-setup` proposes these labels for the tickets you already have, and puts none of them without your yes.
  Refining or splitting still labels its own tickets. It also says what to do when a feature is renamed.

### Changed
- `scrumia-ticket` reads the commit types from the release-versioning spec, which now also admits
  `test`, `ci`, `style` and `revert`.
- **Breaking.** The scoping signal that `scrumia-ticket` and `scrumia-review` comment on a ticket has a
  fixed first line, ending in `for scrumia-manager`, so a retrospective can find every one across the
  project; it is written once per gap. Signals written before are not found by that search: read them on
  their tickets.
- `scrumia-ticket` says that a file of no app follows the neighbouring code, and reads what
  `CLAUDE.md` states for the paths that are no app.

### Fixed
- `scrumia-board bugs` no longer takes a feature label such as `f/bug-report` for a bug, with `scrumia` 1.2.0
  or later.
- `scrumia-refine` asks you before touching a ticket whose card is past `ready`, and no longer sends
  that card back on its own. With nobody to ask, it changes nothing.
- `scrumia-refine` stops when the ticket does not exist or GitHub cannot be reached, instead of going
  on to refine it.

## [0.8.0] - 2026-12-30
### Fixed
- A merge inside a branch that undid a change of its base, to a protected path too, is now seen by
  `scrumia-review` before it merges without a person.

### Changed
- **Breaking. The verdicts already written on tickets open no merge any more.** A role now writes its
  verdict on the pull request it judges, with the commit it read. For a change under way that was to merge
  without you, have the roles read its pull request again, or merge it yourself. The former verdicts stay
  where they are.
- **Breaking.** A change merges without a person only when each role it needs, and one at least, approved
  the very commit that would merge. A commit added since, another target branch, an edited verdict, or a
  last verdict that is not an approval: a person merges. `scrumia-review` says why it waits.
- `scrumia-review` merges with `--match-head-commit`: a commit pushed meanwhile is refused by GitHub.
- **Breaking.** The lists of tickets in `scrumia-board bugs` (`by_feature[].tickets`, `unnamed`) and in
  `overlap` (`tickets`, `findings[].tickets`) hold ids, such as `"42"` in the place of `42`. What
  `overlap` said of each ticket under `tickets` is under `details`.
- **Breaking.** `scrumia-board read` and `epic` are refused, with the reason, when no state of
  the tickets, or none of the tickets of the epic, can be read. They answered a state of null, or an epic
  without tickets. When only some states are missing, `read` answers, and says how many.
- `scrumia-board find`, `move` and `epic` take a number, `42` or `#42`, and refuse anything else before asking GitHub.
- **Breaking.** The `state` of a merged pull request is `CLOSED` in `scrumia-board read`, where it was
  `MERGED`: read `state_reason`, which is `COMPLETED`.
- In `scrumia-board read`, a ticket opened again has no `state_reason`, and a sprint without a date a `due` of null.
- **Breaking.** `scrumia-board` needs the `scrumia` command: install it before taking this version.
  But for what is said here, its arguments, output and exit codes are the same, and `jq`, `yq`, Python and `scrumia-extends` are
  no longer needed for it. When the settings cannot be read, it names `scrumia settings` as what to run.
- **Breaking.** On a machine that read the configuration with PyYAML, `yes`, `no`, `on` and `off` were
  true or false: they are now words, as they already were with `yq`. Write `true` or `false`. A date, or
  an hour such as `12:30`, is a word too, and `010` is ten: quote what is not a number.
- **Breaking.** A column id under `board.options` that looks like a number, such as `12e00005` or
  `00123456`, is in quotes, as `scrumia-project-setup` writes it: without them it may be read as
  another number.
- `scrumia-ticket` stops when `scrumia-pick-model` chooses no model, or says the `scrumia` command is
  not installed or too old, and reports why.
- **Breaking.** The hook against state files runs the `scrumia` command, and no longer needs `jq`:
  without `jq` it refused nothing. Without the command every file goes through, and you are told so at
  each Markdown file written.
- `scrumia-review` no longer needs `jq`.
### Added
- `scrumia-ticket` opens the pull request before the reviews, as a draft while a role has to read it. It is
  marked ready, and its card moves to `in_review`, once each review is done and none blocks. A role that
  cannot be reached is named in the description, and a person merges. The first
  line of the description says which review is awaited, which is all there is where GitHub refuses drafts.
- After a block, the correction goes to the same pull request, and the role reads it again there.
- `scrumia-status` tells a draft whose review never ran.
- `scrumia ticket` answers what `scrumia-board` answers, with a help for each command. Without this
  module in the project, it says that there is no tracker.
- `scrumia-board find` says where a ticket stands: `status`, null for a card nobody placed, and `found`,
  false for a ticket without a card. It also gives its `state`, `labels`, `milestone` and `body`, even to
  an account that cannot read the board: `found` is then null.
- Every answer names a ticket by `id`, a text, and says how to write it, `shown`: `42` and `#42`.
  `number` and `issue` are still there.
- `scrumia-board read --milestone` reads one sprint, and each column says its `step`.
- `scrumia-board move` takes the step `backlog`: the column `Backlog`, or the one `board.flow` names.
- `scrumia-board overlap` says `truncated` when a sprint has more tickets than it read.
### Removed
- **Breaking.** `scripts/board.sh`, deprecated in 0.5.0: run `scrumia-board`.
### Fixed
- `scrumia-refine` can tell a card without a status, which it had to and no command said.
- `scrumia-board read` leaves out what is done on a board whose last column is not called `Done`.
- `scrumia-board move` answers the column as the board spells it.
- `scrumia-board find` no longer answers a card of any board when the settings name none.
- `scrumia-board read --query`, `read --limit` and `ready --milestone` with nothing after them are
  refused, where they never ended.
- The hook against state files leaves alone a file under `docs/` or `.scrumia/` whose folder does not
  exist yet, also when the project is reached through a link.

## [0.7.0] - 2026-12-28
### Added
- `scrumia-ticket`, `scrumia-refine` and `scrumia-review` hide a secret or a customer's details in
  what they write, then tell you where it was. One in a diff blocks the merge.
- `scrumia-board move <n> selected` — the step of a ticket picked for a sprint. It goes to the
  column `board.flow.selected` names, else to `To dev` where the board has it.
- `studio.json` — ScrumIA Studio shows the project's tickets, by column or by sprint, read
  only, and this module's own guides in its documentation and its search.
- `studio.json` gives this module its `look`: the icon and the colour that tell its rules and
  its guides apart in the studio.
- `scrumia-board read` — `order` gives the columns in the board's order, and each item carries
  its `url`, its `milestone` and that milestone's `due` date; `--bodies` adds its text and
  `label_colours`, the colour GitHub gives each label.
- `studio.json` — ScrumIA Studio says what this module is for, its commands and its settings, in
  English and in French (#490).
- `scrumia-board doctor` says whether GitHub moves the card of a merged ticket on its own, and
  where to turn that on. `scrumia-project-setup` asks for it.
- `scrumia-board read` gives `state_reason`, what a ticket was closed for.
- `scrumia-status` checks every ticket of a sprint once it has merged, and corrects what GitHub's
  automation missed.
- `scrumia-board bugs [<feature>]` counts the open bugs by the feature they name, and lists those
  that name none. `scrumia-refine` gives the label, `scrumia-status` reports the count, and
  `scrumia-project-setup` creates `bug` where it is missing (#490).
- `scrumia-board bugs --recent [<feature>]` gives the bugs created in the last 120 hours, open or
  closed, with their `Impact:` and `Probability:` lines. `scrumia-refine` proposes those two lines
  where the project composes `scrumia-maturity`.
- A page of advice on what to let merge without a person, shown in the documentation of ScrumIA
  Studio.
- `autonomy.verdict_from` says whose GitHub account may sign the verdict that lets a change merge
  without a person: `another_account` than the pull request's, the default, or `any_account`. An
  account that cannot write to the repository never counts.

### Changed
- A search for role verdicts that reaches GitHub's limit is reported as possibly incomplete.
- A ticket closed as duplicate counts as not planned: it is not delivered.
- The ticket and epic templates carry the five sections of the work item standard.
- `scrumia-project-setup` creates the `process/sprint-fast` label.
- An idea found while working on a ticket becomes an undecided proposal, or a ticket for technical debt.
- `scrumia-ticket` follows the writing rules of the format the project uses, and asks for no
  changelog entry where the specs contract names none.
- `scrumia-ticket`, `scrumia-refine`, `scrumia-review` and `scrumia-status` read the specs the
  same way whether a contract key names a file, a section or a command. The specs a feature
  includes count: their criteria are to be tested, and changing one reaches every feature that
  includes it.
- The ticket template cites `feature/checkout.vat-by-country`, no longer `AC-1`.
- **Breaking** — `autonomy.merge_without_person`, two lists of paths, `allow` and `never`, replaces
  `auto_merge`, which is no longer read and allows nothing. By default nothing merges without a
  person.
- No skill moves a card to `done` at the merge: GitHub's own automation does, once turned on.
- `scrumia-board read` — a ticket closed as not planned is under `closed_without_pr` even when its
  card is in `Done`.
- `scrumia-ticket` — gate 1 runs the unit tests of what the change touches and of what relies on
  it, no longer all those of the app.
- `scrumia-review` — asks for `Closes` in a pull request into the default branch only.
- Gate 2 — a small and obvious change (`scope/S`, low or medium risk, its answer already given
  by a rule or common practice, no business impact) draws no role review, even when it edits a
  spec; a business impact always draws one, and so does a doubt.
- The skills read this module's settings from its own `params:` through `scrumia-extends`;
  `settings.tracker` and `settings.autonomy` are still read (#490).

### Fixed
- The configuration is read where the `yq` installed is the one that does not know `-o=json`, as
  Ubuntu's: it was said to be empty or invalid.
- Reading role verdicts back across the project also searches pull requests, where a
  `sprint-fast` sprint's verdict is, and no longer stops at the first 30 results.
- `scrumia-review` no longer asks every project for two checks that only concern ScrumIA's own
  repository. They are now in that repository's `CLAUDE.md`.
- `scrumia-board` — a `yaml.py` or a `json.py` at the root of a project is no longer run
  in place of Python's own when a tool reads the configuration.
- The hook against state files lets a spec be called `feature/backlog.md` or `feature/board.md`,
  where the project names a spec file after its feature.
- `scrumia-board overlap` recognises a surface written as the name of a composed spec, instead
  of reporting it as missing from the tree.

## [0.6.1] - 2026-09-14
### Changed
- `scrumia-ticket` Step 4 — which tests a ticket runs, and when: the touched app's unit
  suite inside the cycle, all unit tests plus only the impacted integration tests at
  gate 1 and after every rebase, and no full integration suite or end-to-end journey at a
  ticket's gate. Cited from `features/business/dev-flow/` § *Which test level runs when*;
  the per-level commands and the path-to-test mapping are read from the project's own
  declaration, never carried by this skill (#480).

## [0.6.0] - 2026-09-10
### Added
- `scrumia-board overlap --milestone M [--milestone M2]` — crosses the footprints of a
  milestone's open tickets against the tree of the day: shared non-spec surfaces, a
  retirement another ticket reuses, two identical creations, stale surfaces, missing
  footprints. Computes, decides nothing (#476, `dev-flow` AC-54).
- `scrumia-refine` Step 6b writes the footprint (reuses / creates / retires / surfaces)
  and refuses "ready" while a citation under *reuses* does not resolve (#476).
- `scrumia-ticket` Step 1 reads the sprint design — the draft sprint PR's body and the
  design commit — before the ticket's own context (#476).

## [0.5.0] - 2026-08-27
### Added
- `registers.json` and `dependencies.jsonl` — this module opens the `refine`,
  `implement`, `review` and `audit` registers, and declares the published names it runs,
  qualified by their source. Its four main skills now ask `scrumia-extends` what governs
  the work instead of restating another module's rules.
- `scrumia-ticket` resolves its base to `sprint/<milestone-slug>` when the
  ticket's milestone points to a sprint branch, and to the default branch
  otherwise. The base is read once in Step 2 and reused by Step 6's diff and
  Step 7's `--base`; the ticket PR carries `Refs: #<n>` without a closing
  keyword during a sprint, and the close is carried by the sprint's own PR. The
  rule is stated once in `features/business/dev-flow/` § *The sprint branch*;
  this skill cites it.
- `scrumia-board issues --search <terms>` — searches issues in every state and never the
  board, for finding out whether something has been raised before. A board read is scoped
  to live work, so it answers "never raised" for anything settled; this command takes no
  `--state` flag and reports the surface it read, so the two cannot be confused. It needs
  `project.repo` only, and still answers on a project whose board ids are unresolved.
- The `discussion` label, seeded by `scrumia-project-setup` and subtracted by
  `scrumia-board read`, which lifts labelled items out of `columns` into a `discussions`
  group of their own — counted and returned, never dropped. An issue holding something
  unresolved stops being counted as work waiting to be started, in the status reading and
  the next-step reading alike, because the subtraction happens once in the read rather
  than in each reading's prose. The three groups the read returns are disjoint and account
  for every item, and the label is applied before the closed-without-a-PR split, so a
  settled discussion is not reported as an abandoned ticket. Seed the label on upgrade
  even if you have never filed one: it is what stops the spelling being invented at
  filing time.
- `scrumia-review` checks the worktree's `HEAD` against `origin/<branch>` and any SHA a
  review brief names before judging, runs a negative control against any `gh search`
  command a diff writes into a spec, skill or script, flags a restated rule beside a
  `features/` citation that duplicates a trigger or obligation rather than a reason,
  flags a cross-cutting rule newly nested under a SKILL.md step past an earlier yield
  point, greps for stale cross-skill behavior claims on a `plugins/` change, and checks
  that a reservation's issue carries a board card before calling it handled.
- `scrumia-review` recognises a sprint-level review when the PR's head is
  `sprint/<slug>` and the merged tickets carry `process/sprint-fast` — a
  `sprint-fast` sprint reads the union of per-ticket file sets for its routing
  and adds an aggregate read for cross-ticket findings; the verdict is written
  once, on the sprint PR, in the role-signed format `features/business/agent-team/`
  defines, and serves as the gate-2 record for every ticket of the sprint.
  The rule is stated once in `features/business/dev-flow/` § *sprint-fast* and
  in `features/business/github-tracking/` § *A sprint-fast sprint carries its
  verdict on the sprint's PR*; this skill cites them.
### Changed
- `scrumia-ticket` and `scrumia-review` — the module's two implementations of gate 2 — record
  the scoping signal as a comment on the ticket's issue when they find the gap, and carry only
  an echo of it in the PR. The signal previously lived in a PR body alone, so a run that died
  before `gh pr create` lost it — and the retrospective's trigger counts these gaps. Same
  record/echo split the deviation record already uses, one artefact over. `scrumia-review` also
  gains the condition it lacked: a label and a diff disagreeing is not a signal unless the scope
  axis's own questions would have answered higher (`features/business/github-tracking/`, #222).
- `scrumia-board` resolves its settings through `scrumia-extends --settings`, the
  composition's three-layer cascade, instead of reading `settings.tracker` out of
  `.scrumia/config.yaml`. A value set in `.scrumia/config.local.yaml` now actually reaches
  it, and a project that has moved those keys into this module's `params:` keeps working —
  both shapes are read and merged key by key while the migration is in flight, the migrated
  key winning **within a layer**; across layers the cascade's order decides, so a machine
  still writing `settings.tracker` outranks a repository that has migrated. This module
  names that nest when it asks rather than leaving `scrumia-core` to guess it — through
  `scrumia-extends --legacy`, so **this release requires the `scrumia-core` that ships it**;
  against an older one every command but `doctor` stops, naming what it could not resolve.
  The key its `params:` sit under comes from the project's own declaration, so
  a `local:` or `shared:` source resolves like a marketplace one.
- `scrumia-board` stops with a named error when its settings cannot be resolved at all —
  `scrumia-core` absent from the session, or no layer carrying the board's ids — rather
  than continuing on defaults. `scrumia-board doctor` is the exception and reports it as a
  fourth check, `settings_resolved`: the command you run to find out what is broken has to
  survive the breakage. `scrumia-board move` also re-emits the error its card lookup
  produced instead of exiting 1 with nothing on stdout.
- `scrumia-core` is now load-bearing for this module: `scrumia-extends` was already declared
  in `dependencies.jsonl`, but a project that ran the tracker without it used to reach the
  board anyway. It now stops. Nothing that composes correctly is affected; a composition
  that was quietly incomplete finds out.
- The board tool is published as the name `scrumia-board`, which the harness puts on the
  session's PATH, and every skill and command runs that name instead of a path. Reaching it
  by path only ever worked in this module's own repository: installed, the module sits one
  version segment deeper and the path resolved to nothing at all.
- `scrumia-sprint`'s call into this module — and any other module's — is now a name, so this
  module can be installed anywhere without its callers knowing where.
- Every link into this repository's ADRs and specs is an absolute URL: a relative one assumed
  a consuming project had files it has never had.

- `scrumia-ticket` step 3 now asks for a line under a shipped module's `[Unreleased]`
  when the ticket changes that module, not only for the spec changelog entry.
- `scrumia-ticket` Step 3 now routes an executor to the specs module's own authoring
  checklist before writing a spec, not only to which file to open — naming
  `scrumia-feature`'s must/must-not checklist when that module fills the `specs` slot.
- `scrumia-ticket` no longer carries its own list of branch/commit types: it cites the
  project's one vocabulary. A project whose composition decides no vocabulary falls back
  to the prefixes its own history already uses.
- `scrumia-ticket` writes commits as `<type>(<scope>): …` with a `Refs: #<n>` trailer on
  every commit, and `Closes #<n>` exactly once in the PR body. Adopting this changes what
  a project's history looks like from the first ticket run after the update; nothing
  rewrites the commits already written. The scope's four namespaces are stated in the
  skill itself, so a project reaches no repository-relative file to write one.
- `scrumia-ticket`'s commit-scope paragraph now matches the generalized comma form: a
  commit atomic across several scopes names them all regardless of namespace, not modules
  only, and `<type>(*):` covers a commit spanning more scopes than are worth naming
  individually.
- `scrumia-project-setup`'s label table now names `scrumia-manager` as a reader of
  `scope/*`, alongside `pick-model.sh`, so the row no longer implies a single reader.
- `README.md` — addressed to whoever is deciding whether to run this module, not to the
  agent that already does: what it answers, what it refuses, what it ships.

### Fixed
- `scrumia-project-setup`'s note that a ticket run must reach a clean `git status` before
  spawning a role now cites *Commit before you yield* in `scrumia-ticket`, where that rule
  is actually stated, instead of reading as a second source for it.

### Deprecated
- `settings.tracker` in `.scrumia/config.yaml` — this module's keys move into its own
  `params:` under the `modules:` mapping (ADR-0021). Both shapes are read and merged key by
  key, so a project migrates one key at a time; the retired nest is removed at the second
  release after the one shipping this, and this module stops naming it before `scrumia-core`
  stops accepting the name. `settings.autonomy` descends under the same decision
  and is **not** deprecated yet: its readers are this module's skills, which are not ported,
  and it carries its own entry — and its own window — when they are.
- `scripts/board.sh` — kept as a shim that warns and delegates. It is removed at the second
  release after the one shipping this; run `scrumia-board`.

## [0.4.0] - 2026-08-10
### Added
- The `tracker` slot on GitHub Projects: issues, native sub-issues, columns, branches and PRs — no project state in the repository.
- `scrumia-refine`, `scrumia-ticket`, `scrumia-review`, `scrumia-status` — and their `/refine`, `/ticket`, `/review`, `/status` commands.
- `scrumia-project-setup` — seeds columns, labels and issue templates.
- `board.sh` — the only supported way to talk to the board: a `gh project` read without a filter is silently truncated at 30 items.

Earlier versions shipped without a changelog; `0.4.0` is the first version this file
describes, and it states what the module carries rather than reconstructing how it got
there. That history is in the repository's git log and its issues.
