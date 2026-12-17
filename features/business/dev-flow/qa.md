# Acceptance criteria — dev-flow

Given/When/Then, one scenario per case. These are process-level criteria: verified
by reading the ticket, its labels, `.scrumia/config.yaml` and the specs — not by
application code.

## Brainstorming content validation (Gate 0)

### AC-1 — An agent proposes verdict on five criteria; the human decides

```gherkin
Given an idea an agent assesses against five criteria: the problem is real, the
  solution solves it, it belongs to a named feature, it contradicts no existing rule,
  it carries at least one verifiable acceptance criterion
When the agent proposes a verdict (refused, routed, pending, or ready)
Then the human decides — no agent closes or routes an idea without the human's decision
```

### AC-2 — Refused ideas state their reason; the reason survives the refusal

```gherkin
Given an idea an agent judges non-pertinent or contradicted by an existing rule
When the agent reports the refusal
Then it cites the rule or principle it contradicts, and this reason is recorded so it
  can be revisited if the idea is re-proposed
```

### AC-3 — An idea that lacks a verifiable criterion or a feature name is not refused; it is pending

```gherkin
Given an idea that carries no verifiable acceptance criterion, or is not assigned to
  a named feature
When it is checked against the ticket boundary
Then it is marked pending rather than refused — the agent names what is missing, and
  the idea remains available for the human to address
```

### AC-4 — An idea that is well-formed but belongs to another feature is routed, not refused

```gherkin
Given an idea that is sound and verifiable, but the replacement test says it belongs
  to a different feature than where it was proposed
When the agent makes this assessment
Then it proposes re-routing with the target feature named, and the human decides
  whether to move it or close it
```

### AC-5 — A ready idea becomes one or more tickets

```gherkin
Given an idea that passes all five criteria and carries at least one verifiable
  acceptance criterion and a feature name
When it is marked ready
Then it becomes a ticket (or multiple tickets, if the idea spans more than one) that
  names the feature and carries its acceptance criteria
```

## Nominal execution

### AC-6 — No verifiable acceptance criterion, no execution

```gherkin
Given a ticket with no acceptance criterion that can fail
When execution starts (`scrumia-ticket` Step 0)
Then it is refused, a comment on the issue names precisely what's missing, and
  nothing is executed on a guessed intent
```

### AC-18 — A ticket that names the feature it produces is not refused at Step 0

```gherkin
Given a ticket whose deliverable is the parent feature it names — the bootstrap case,
  an empty `specs_root` on the project's first ticket being the canonical instance
When execution starts (`scrumia-ticket` Step 0)
Then it runs and produces the feature, rather than being refused for the feature's
  absence — the refusal fires on a ticket that names no feature, not on one that
  names a feature that does not yet exist
```

## Edge cases

### AC-7 — A business rule found missing mid-execution is escalated, not invented

```gherkin
Given an execution run that finds a business rule missing, or contradicted by
  another feature
When the contradiction surfaces
Then the run stops, comments on the issue, and calls on the business role instead
  of deciding the rule itself
```

### AC-8 — Discovery absent: the human scopes directly, and says so

```gherkin
Given the discovery slot is empty in `.scrumia/config.yaml`
When an idea needs scoping
Then the human scopes it by hand into a ticket, and the absence of a scoping pass
  is stated rather than silently improvised
```

### AC-9 — Guided autonomy adds a human check before execution starts

```gherkin
Given `settings.autonomy.level` is `guided`
When a ticket finishes scoping
Then the human validates the transition to execution before an agent starts it
```

### AC-10 — Gate 3 opens only on four cumulative conditions

```gherkin
Given `settings.autonomy.level` is `autonomous`, every path in the change's
  full file set is matched by an active category of `settings.autonomy.auto_merge`,
  CI is green, and a clean attributable verdict is on the record
When gate 3 is evaluated
Then the change merges unattended — all four conditions hold simultaneously
```

```gherkin
Given exactly one of the four conditions holds — `level` is `autonomous`, or
  every path matches an active category, or CI is green, or a clean verdict is
  on the record — and the other three do not
When gate 3 is evaluated
Then the change does not merge unattended; any one condition is necessary but
  none is sufficient alone
```

```gherkin
Given `settings.autonomy.level` is `guided` or `assisted`
When gate 3 is evaluated
Then the human merges, whatever the other three conditions say — a level below
  `autonomous` does not open gate 3, on its own
```

```gherkin
Given `settings.autonomy.auto_merge` is `[]` — its current default in this
  repository
When gate 3 is evaluated
Then nothing merges unattended, whatever the other three conditions say — the
  default has no named category to match the file set against
```

### AC-11 — A label that under-states the diff does not shrink the review, and the gap is signalled durably

```gherkin
Given a ticket labelled `scope/S` whose diff touches `features/business/**` and
  changes no rule — so `scope/S` is the correct label
When gate 2 runs
Then the business role reviews it, alongside tech, because the diff routes the
  review and the label does not
```

```gherkin
Given a ticket labelled `scope/S` whose diff changes a rule another feature or
  another app consumes — so the axis's own second question answers yes and the
  label should have been `scope/L`
When gate 2 runs
Then the gap between the label and the diff is reported as a scoping signal per
  ADR-0015, addressed to the manager, and recorded against the work item so the
  retrospective's trigger can read it afterwards
```

```gherkin
Given the same ticket, and a run that reports the signal only inside itself — spoken
  to no one and written down nowhere that outlives the run
When the run ends, whether or not it got as far as proposing its change
Then this criterion fails: the signal is owed to a named recipient and owed durably,
  and a gap nobody can read afterwards is the gap that was never reported
```

```gherkin
Given a ticket labelled `scope/M` whose diff touches `features/business/**`, and the
  rule it changes is consumed by nothing beyond its own feature — so the axis's own
  second question answers no
When gate 2 runs
Then the extra review still happens and the gap is not reported as a scoping
  signal — `scope/M` was the correct label, a rule having changed, and the axis's
  spec clause keeps it below `scope/L` (`features/business/execution-policy/` AC-3);
  the two grids disagreeing here is them measuring different things, not the manager
  having mislabelled
```

### AC-12 — Where a tracker feature and this one disagree on the process, this one governs

```gherkin
Given a tracker feature's spec states a code-cycle process rule that contradicts
  this feature's
When the contradiction surfaces, in refinement or in a spec review
Then this feature's rule stands and the tracker feature's is the one corrected,
  without the reader having to infer which of the two governs
```

### AC-13 — A code-cycle rule is filed on exactly one side, by the replacement test

```gherkin
Given a new rule about how code ships, being filed to a parent feature
When it is checked against the replacement test in `business.md` — restate it for a
  tracker with no PR and no board
Then it is filed here if it stays true word for word, to the tracker feature if it
  becomes meaningless, and to exactly one of the two — never to both
```

### AC-14 — A review reads a commit, never a dirty working tree

```gherkin
Given an execution that has written its implementation
When it spawns a role agent for review
Then the work is already committed on the ticket's branch, and the reviewer reads a
  commit rather than a dirty tree
```

### AC-15 — A yield that is not a review commits too

```gherkin
Given an execution that stops mid-run and hands the next move to someone else — an
  escalation, a blocked run, a wait on a human verdict
When it yields control
Then its in-flight work is already committed on the ticket's branch, so the branch it
  leaves behind carries that work rather than resolving to its base commit
```

### AC-16 — A commit carries a type, a scope, and a reference to its work item

```gherkin
Given a commit written as `feat: <subject>`, with no scope
When it is checked against this feature's commit rule
Then it is non-conforming — the scope is mandatory here even though the standard makes it
  optional, because which modules a change touches must be readable from history alone
```

```gherkin
Given a branch delivering one work item, where some of its commits reference that item
  and some do not
When the item's commits are looked up from history
Then the lookup is incomplete and the branch is non-conforming — a partial answer that
  reads as a complete one is the failure the per-commit reference exists to remove, and
  referencing every commit is redundant rather than wrong
```

### AC-17 — Rewriting history stops at the branch boundary

```gherkin
Given a correction squashed into an earlier commit with a force push
When the target is the ticket's own branch, and the executor that owns it runs the rewrite
Then it is allowed; and when the target is the default branch, or a branch another run is
  reading, it is refused — the force push would destroy work a sibling worktree already
  fetched
```

### AC-18 — A ticket at gate 2 reads as complete only with a role-signed verdict, or a stated `not_run` cause

```gherkin
Given a ticket at gate 2 whose role review ran as the role and posted its verdict on
  the ticket's issue
When the gather reads the verdict
Then the ticket is reported complete, citing the role and the verdict it signed
```

```gherkin
Given a ticket at gate 2 whose role review did not run — the role's agent type did
  not resolve, the role disclaimed, or the executor fell back to a self-applied
  review
When the gather reads the ticket
Then it reports `not_run` with the cause, never an absence that reads as approval —
  the report is incomplete without the outcome, and the outcome is not an approval
  by default
```

```gherkin
Given a ticket at gate 2 whose scope is `scope/S` and which therefore requires no
  review
When the gather reads the ticket
Then it reports `not_required` — derived from the scope label, not asserted by the
  executor
```

```gherkin
Given a ticket at gate 2 whose scope is `scope/M` or `scope/L` and whose executor
  asserts `not_required` on the record
When the gather reads the ticket
Then the record is non-compliant: `not_required` is derived from the scope label,
  never declared, and an executor cannot substitute its own judgement for the gate
```

```gherkin
Given a verdict posted on the ticket's issue that does not name the role that
  produced it — a comment whose body matches the verdict format but lacks the
  `by scrumia-*` token
When the gather reads the verdict
Then the verdict is treated as absent and the state is `not_run` — an unattributed
  verdict is not a role verdict, and the substitution path the attribution clause
  closes is the one a structured field written by the executor's return would reopen
```

```gherkin
Given a PR whose gate 2 returns a **Blocked** verdict, and the orchestrator's net
  ran on the absence of the verdict rather than on the executor's "I did not run it"
  declaration
When the verdict lands on the open PR
Then the PR stays open, the card returns to `in_progress`, and the gather flags the
  ticket; gate 3 keeps the merge regardless of where the net ran
```

The state vocabulary is `run`, `not_required`, `not_run`; `not_run` carries a cause
and is the only failure state. "Skipped" and "unreachable" are causes of `not_run`,
not states. These are cited here rather than restated; the verdict format and the
carrier are `features/business/agent-team/`'s and `features/business/github-tracking/`'s
to materialise.

### AC-19 — The orchestrator decides the execution mode; the executor does not isolate itself

```gherkin
Given a sprint assembling N tickets, and the orchestrator has chosen `isolation: worktree`
  in `scrumia-sprint` Step 3 for that batch
When `scrumia-ticket` is invoked on one of those tickets, in the worktree the orchestrator
  already created on the ticket's branch
Then the executor does not call `git worktree add` — the working tree it was given is the
  one it works in, and a second isolation would nest the ticket inside itself
```

```gherkin
Given `scrumia-ticket` invoked directly by a human, outside any sprint — the human is
  the orchestrator for that call
When the execution starts
Then the skill states its precondition (a working tree on the ticket's branch) and stops
  rather than silently isolating; whether to isolate, and how, is the human's call, not the
  skill's
```

```gherkin
Given an executor on a worktree the harness may later tear down — a relative path under
  `.worktrees/` resolved against the agent's cwd
When the executor writes the implementation
Then what carries the run's output is the branch, not the directory; a commit taken before
  a pause survives even if the directory is later deleted, and uncommitted work in a
  torn-down tree is work the run may not assume it still has — per the commit-before-yield
  rule above
```

```gherkin
Given both `scrumia-sprint` Step 3 and `scrumia-ticket` Step 2 read by a reader following
  the path of a ticket through the system
When the reader checks who created the worktree
Then exactly one layer states it does, and the other cites it rather than restating the
  command — two layers issuing `git worktree add` is the drift this rule refuses
```

### AC-13 — A commit's multi-scope form generalizes past modules, and `*` covers what isn't worth naming

```gherkin
Given a commit atomic across a `repo`-scoped file and an app-scoped file — `design/tokens.css`
  mirrored into `site/assets/tokens.css` by one commit, the change not sensibly splittable
When the commit is written
Then the scope carries both tokens comma-separated (`design(repo,site): …`) rather than being
  refused for naming two tokens outside two modules — ADR-0017 §2's comma form generalizes to
  any of the four namespaces, not modules only
```

```gherkin
Given a commit whose comma-separated scope names a module alongside an app, a feature or `repo`
When the version bump is derived
Then only the module token named bumps, at ADR-0017 §2's level and no other — the non-module
  tokens change nothing about what bumps
```

```gherkin
Given a commit that changes a module, scoped `refactor(*): …` with the module named nowhere
When it is checked against this feature's commit rule
Then it is non-conforming — `*` never stands in for a module, so a per-module bump stays
  derivable from history; the conforming form names the module alongside `*`
  (`refactor(<module>,*): …`)
```

```gherkin
Given a commit spanning more scopes than are worth naming individually — more than three
When the scope is written
Then it may use the `*` escape hatch (`refactor(*): …`), which derives no bump on its own; a
  commit that also needs a module to bump still names that module's real token alongside it
  (`refactor(specs,*): …`)
```

## The sprint branch

### AC-29 — A sprint runs on its own integration branch, cut from the default branch and pushed before the first worktree

```gherkin
Given `scrumia-sprint` Step 4 is about to cut the first ticket worktree of a sprint
  whose milestone is `<name>`
When the sprint orchestrator runs
Then a branch `sprint/<milestone-slug>` exists locally with the default branch's
  tip as its only commit and is pushed to `origin` before any `git worktree add`
  runs; the first ticket worktree is cut from this branch, not from the default
  branch
```

```gherkin
Given a sprint whose first worktree was created with no sprint branch on the
  remote — the orchestrator skipped or failed the push
When the gather looks for the sprint branch
Then no `sprint/<slug>` resolves and the first ticket branch's merge base with the
  default branch is the default branch's tip, not a sprint tip; the criterion fails
  before any ticket PR is opened
```

### AC-30 — Every ticket branch of the sprint has the sprint branch's tip as its merge base at the moment of the cut

```gherkin
Given a sprint with `sprint/<slug>` at tip `T`, and a ticket branch `<type>/<n>-<slug>`
  cut by the orchestrator
When `git merge-base sprint/<slug> <type>/<n>-<slug>` runs
Then it returns `T` — the ticket branch was cut from the sprint branch, not from
  the default branch
```

```gherkin
Given a `git worktree add` that omits the start point
When the same `git merge-base` runs on its result
Then it returns the default branch's tip, not the sprint branch's tip; the
  criterion fails the moment the command's start-point argument is missing
```

### AC-31 — A ticket branch's prefix is the type of what the ticket delivers at merge, not the phase it starts in

```gherkin
Given a ticket whose deliverable is a feature under the specs root together with
  the implementation of that feature, and whose first commit is a spec edit
When the orchestrator names the branch
Then the branch is `<feat-type>/<n>-<slug>` from the start, with the spec edit
  and the implementation under the same prefix; a `specs/<n>-<slug>` branch that
  later gets renamed or whose work is continued under a second branch is
  non-conforming
```

```gherkin
Given a skill, doc or example that names a ticket branch after its first phase —
  `specs/<n>-<slug>` for a ticket that continues into implementation
When a reader follows the example
Then the ticket ends up with a `specs/` prefix and the implementation phase lands
  on a second branch, or on a renamed branch — both are the defect the rule exists
  to remove
```

### AC-32 — Spec edits and implementation of one ticket share one branch, closed by one PR

```gherkin
Given a ticket whose first phase is spec edits and whose second phase is
  implementation, on the same ticket number
When the reader counts the branches and the PRs
Then there is exactly one ticket branch and exactly one PR; a second branch for
  the implementation phase, or a PR per phase, is non-conforming
```

```gherkin
Given a skill that instructs the executor to cut a second branch for the
  implementation phase of a ticket whose first phase was spec edits
When the executor follows the skill
Then the criterion fails: a single ticket branch carries both phases, and the
  skill's instruction is the drift this rule refuses
```

### AC-33 — A ticket's PR targets the sprint branch and carries no closing keyword

```gherkin
Given a sprint with `sprint/<slug>` in flight, and a ticket whose PR is ready to
  open
When `gh pr create` runs
Then it is called with `--base sprint/<milestone-slug>`, and the PR body carries
  `Refs: #<n>` without any of GitHub's closing keywords (`Closes`, `Fixes`,
  `Resolves`, …); the close is carried exactly once per ticket, by the sprint's
  own PR into the default branch
```

```gherkin
Given a ticket PR whose body carries `Closes #<n>` while the sprint branch exists
When the same PR's closing status is read
Then GitHub has already closed the issue (or is about to, on merge into the
  sprint branch), earlier than the ticket's own merge into the default branch;
  the criterion fails on a closing keyword in a ticket PR
```

### AC-34 — The review diff of a ticket reads `git diff sprint/<slug>...HEAD`

```gherkin
Given a ticket branch cut from `sprint/<slug>`, and a fix landed on `sprint/<slug>`
  earlier in the sprint
When gate 2 reads the diff
Then it reads `git diff sprint/<slug>...HEAD`, and the early fix is not inside
  the ticket's diff; the change visible to the reviewer is the ticket's own work
  plus any commits the orchestrator has since added to the ticket branch itself
```

```gherkin
Given the same ticket, and a review diff that reads `git diff origin/main...HEAD`
  or `git diff origin/<default>...HEAD`
When gate 2 routes the review
Then every ticket's diff includes every prior fix landed on the sprint branch,
  and gate 2 routes on another ticket's changes; the criterion fails the moment
  the base is the default branch
```

### AC-35 — The sprint's PR merges as a merge commit and deletes the sprint branch

```gherkin
Given `sprint/<slug>` carrying N ticket PRs, all merged
When the sprint's PR is merged into the default branch
Then the merge is a merge commit (not a squash or fast-forward), the sprint
  branch is deleted locally and on the remote, and `git rev-parse --verify
  sprint/<slug>` fails on the deleted branch
```

```gherkin
Given the same sprint merged by squash — N ticket commits collapsed into one
When the merged history is read for `Refs: #<n>`
Then only one commit (or zero) carries the trailer, and the other tickets' commits
  have vanished; the criterion fails on a squash because the per-commit reference
  rule *What a commit carries* requires
```

### AC-36 — A ticket's card stays in `in_review` while its PR is merged into the sprint branch, and reaches `done` only when the sprint's PR lands

```gherkin
Given a ticket whose PR has merged into `sprint/<slug>` and the sprint's own PR is
  not yet merged
When the card's status is read
Then the card is still `in_review`; a move to `done` at this point is
  non-conforming because the ticket's change has not yet reached the default
  branch
```

```gherkin
Given the same state, then the sprint's PR merges into the default branch
When the card's status is read
Then the card is `done`, by the same transition any merged PR triggers; the
  intermediate "merged into sprint branch" state was read off the PR, not off
  the board
```

### AC-37 — A ticket invoked directly outside any sprint keeps working unchanged

```gherkin
Given `scrumia-ticket` invoked by a human outside any sprint — no `sprint/<slug>`
  exists or the ticket's milestone carries no sprint branch
When the ticket skill runs
Then the diff's base falls back to the default branch, the PR targets the
  default branch, and the close keyword is carried on the ticket PR as before;
  the criterion fails if the standalone path now refuses to run or insists on a
  sprint branch
```

```gherkin
Given the same invocation, and a milestone whose `sprint/<slug>` does not resolve
  — the orchestrator has not created it, or a direct call from outside any
  sprint has reached the executor
When the executor computes its base
Then it reads the default branch's tip; the standalone path is unchanged
```

### AC-38 — The sprint branch rule is stated once and both skills cite it

```gherkin
Given the sprint branch rule — integration branch, ticket branches cut from it,
  ticket PR target, merge-commit close, branch deletion, the no-rewrite rule,
  the card's dwell, the standalone fallback
When a reader — human or skill — looks the rule up
Then it is stated once, in `features/business/dev-flow/business.md` § *The
  sprint branch*; `plugins/scrumia-teams/skills/scrumia-sprint/SKILL.md` and
  `plugins/scrumia-github-project/skills/scrumia-ticket/SKILL.md` cite it rather
  than restating a trigger or an obligation beside the citation
```

```gherkin
Given the same rule, and a copy of it (a trigger or an obligation) written into
  either skill, or into another spec
When the two copies are diffed
Then they must command the same behaviour: the same start point for ticket
  branches, the same PR base, the same merge form, the same deletion rule; any
  divergence between the two is a finding the criterion catches — a restated
  rule is the second list "one list, three uses" exists to prevent, applied to
  spec-to-skill references rather than to the type vocabulary
```

## sprint-fast

### AC-39 — A sprint-fast ticket merges on green CI with no per-ticket role verdict

```gherkin
Given a ticket of a `sprint-fast` sprint whose CI is green and whose issue carries
  no role-signed verdict comment
When the merge into `sprint/<slug>` runs
Then it merges on gate 1 alone, and no executor waits for a per-ticket verdict — the
  per-ticket role review is the normal sprint's path, not this one's
```

```gherkin
Given the same ticket, and CI is red
When the merge into the sprint branch runs
Then it is refused — green CI is the only release valve, and a sprint-fast ticket
  that fails CI does not merge
```

### AC-40 — The absence of a verdict between the merge and the global review is readable as pending global review

```gherkin
Given a ticket of a `sprint-fast` sprint whose PR has merged into `sprint/<slug>`
  and no global review has run yet
When the sprint's state is read
Then the ticket is reported as `pending global review`, not as approved — an
  absence of a verdict is not an approval, and the gather reports the state in
  those words
```

### AC-41 — The global review routes on the union of each ticket's file set

```gherkin
Given a `sprint-fast` sprint whose tickets, merged, touch union of file sets F
When the global review runs
Then it applies the routing table to each ticket and takes the union of the
  answers — a single ticket touching a business feature draws the business role
  for the whole review, and a `scope/S` ticket does not add or subtract from
  the union
```

```gherkin
Given a single ticket touching only `scope/S`-shaped paths
When the union is computed
Then it adds no reviewer — `scope/S` is `not_required`, and absent-required stays
  absent
```

### AC-42 — The global review also reads the aggregate diff for what no per-ticket review could see

```gherkin
Given a `sprint-fast` sprint whose tickets each pass the per-ticket routing
  review but two of them contradict each other on the aggregate
When the global review runs
Then it surfaces the contradiction as a finding, because a sum that passes per
  item is not the same as a whole that passes — the union of per-ticket verdicts
  is necessary but not sufficient
```

### AC-43 — The sprint-level verdict is a valid gate-2 record for every ticket of a sprint-fast sprint

```gherkin
Given a `sprint-fast` sprint whose sprint PR carries a role-signed verdict in
  the format `features/business/agent-team/` defines
When the gather reads each ticket of the sprint
Then every ticket is reported `run` at gate 2, citing the sprint PR as the
  carrier — the venue moves for sprint-fast, the verdict does not
```

```gherkin
Given the same sprint, and the sprint PR carries no role-signed verdict
When the gather reads any ticket of the sprint
Then every ticket is reported `not_run` with the cause "no role-signed comment
  on the sprint PR" — the absence reads as a refusal to author condition (4)
  for every ticket, the same way a missing per-ticket verdict does
```

### AC-44 — A `fixup!` carries the scope of the commit it corrects

```gherkin
Given a sprint-fast sprint where the global review produces a finding that fixes
  a defect in scope `X`
When a fix agent authors the fixup
Then the `fixup!` commit is `fix(<X>): …` — the same scope as its target —
  because autosquash keeps the target's subject and drops the fixup's, so the
  only place the scope can live is on the fixup, and a scope that widened would
  land under a target whose scope is narrower
```

```gherkin
Given a finding whose fix widens the scope past the target's scope — a defect
  fix that also moves a token, a rule change beside a bug fix
When the fix is authored
Then it is a commit of its own, not a fixup — the scope it carries belongs to
  it, not to the commit it would otherwise be squashed into
```

### AC-45 — Gate 1 and the global review both re-run on the post-squash state before the sprint PR opens

```gherkin
Given a `sprint-fast` sprint whose fix agents have produced `fixup!` commits and
  the orchestrator has autosquashed the sprint branch
When the sprint PR is about to open
Then gate 1 (CI) and the global review both run again on the post-squash state
  — a green CI taken before the squash is not a certification of the state after
  it, and the sprint PR is opened only on a clean re-run
```

### AC-46 — Gate 3 stays human on the sprint's PR whatever the autonomy level

```gherkin
Given a `sprint-fast` sprint whose sprint PR has cleared the re-run of gate 1
  and the global review, with a role-signed verdict on the sprint PR
When gate 3 is evaluated
Then the human merges, regardless of `settings.autonomy.level` and regardless of
  `settings.autonomy.auto_merge` — `sprint-fast` is not a category that opens gate
  3 unattended, and the sprint's PR waits for the human at gate 3 like any other
```

### AC-47 — `scrumia-sprint` is unchanged in its review policy

```gherkin
Given the existing `scrumia-sprint` skill, with its per-ticket role review and
  its per-issue verdict rule
When the diff for `sprint-fast` is read
Then the existing skill is untouched in its review policy — it keeps the
  per-ticket path, the per-issue verdict, and the gate-2 completeness check
  exactly as they were; a weakened normal sprint is the defect this ticket
  refuses by construction, and the new skill owns only what differs
```

### AC-48 — Both verdict-reading scenarios in dev-flow/qa.md state what they read for a sprint-fast sprint

```gherkin
Given the scenario headed *A ticket at gate 2 reads as complete only with a
  role-signed verdict, or a stated `not_run` cause* above
When it is read for a `sprint-fast` sprint whose sprint-level verdict is absent
Then the ticket is reported as `not_run` with the cause "no role-signed comment
  on the sprint PR" — the gather reads the sprint PR for the carrier, and the
  absence is the same refusal a missing per-ticket verdict is, at the same gate
```

```gherkin
Given the scenario headed *A `not_run` or absent verdict blocks an unattended
  merge* in the `auto_merge` section below
When it is read for a `sprint-fast` sprint whose sprint-level verdict is absent
Then gate 3 does not open unattended for the same reason it does not open on
  any absent verdict — the sprint-level verdict is a gate-2 record for every
  ticket, and its absence fails condition (4) of § *Gate 3 opens only on four
  cumulative conditions* in `business.md`, in the same way a missing per-ticket
  verdict does
```

```gherkin
Given the same sprint, and the sprint PR carries a role-signed verdict
When gate 3 is evaluated
Then condition (4) holds for every ticket — the sprint-level record is the
  record, and the verdict reads on the sprint PR
```

### AC-49 — Every ticket of a sprint-fast sprint carries the `process/sprint-fast` label

```gherkin
Given a `sprint-fast` sprint's tickets, before any of them starts
When the labels are read
Then each carries `process/sprint-fast`, so a reader two months later can tell
  that this ticket's gate 2 was a sprint-level verdict — without the label, a
  ticket reviewed globally is indistinguishable from one whose review never ran
```

### AC-50 — The autosquash does not start while any ticket worktree is open or any ticket branch cut from the sprint branch is live

```gherkin
Given a `sprint-fast` sprint whose ticket worktrees are still open, or whose
  ticket branches cut from `sprint/<slug>` are still live
When the orchestrator considers the autosquash
Then it does not run — the precondition is verified, not assumed; the gather is
  what answers it, and a force push on the sprint branch while a sibling holds
  it is the work-loss failure `docs/adr/0017` §9 names
```

### AC-51 — A sprint is designed once, between its batch and its validation, seams first then per app

```gherkin
Given `scrumia-sprint` has built a batch (Step 1) and loaded what the project batches
  against (Step 2)
When the orchestrator prepares Step 3
Then a sprint design exists: one page opening with the seams — what crosses apps — then
  one section per app touched by the batch, written by the roles the batch's surfaces
  draw; the human is shown the batch and the design together
And a batch launched with no design, or with per-app sections and no seams, is the
  failure case
```

### AC-52 — The design's durable decisions are on the sprint branch before the first worktree is cut

```gherkin
Given a sprint design that names a shared port, a changed contract or a reserved
  migration
When Step 4b is about to cut the first ticket worktree
Then those decisions are spec edits committed and pushed on `sprint/<milestone-slug>`,
  with a changelog entry naming the sprint, and `git merge-base` of every ticket branch
  is at or after that commit
And a decision present in the design page and absent from every spec file is the
  failure case: the page is a copy, the spec is the record
```

### AC-53 — The ephemeral part of the design is the body of the sprint's PR, opened as a draft on the design commit

```gherkin
Given the design commit is pushed on the sprint branch
When the orchestrator proceeds to Step 4b
Then a draft pull request from `sprint/<milestone-slug>` to the default branch exists,
  whose body carries the order, the merged lots and the conditions of the sprint
And `scrumia-ticket` reads that body before the ticket's own context; the sprint's
  global review reads the aggregate against it
```

### AC-54 — The crossing is computed from the tickets' footprints against the tree of the day

```gherkin
Given a milestone whose open tickets carry footprints, one of which names a surface that
  no longer exists in the tree and one of which retires a symbol another reuses
When `scrumia-board overlap --milestone "<sprint>"` runs from the repository root
Then it reports the stale surface against its ticket and the retirement against the two
  tickets, with the pair and the surface named, and decides nothing
And a ticket of the milestone with no footprint is reported as such, never silently
  skipped
```

### AC-55 — The design is bounded to what changes a file, an order or a lot

```gherkin
Given a sprint design under review by the human at Step 3
When a line of it designs the inside of a ticket — an algorithm, a class layout, a test
  list — without naming a surface, an order or a lot it changes
Then that line is out of the design and back to the ticket
```

### AC-18 — `auto_merge` eligibility rules (value-space, not-run verdict, partial-credit, self-widening, single-definition)

**Spec note.** Each scenario below states the rule unambiguously, on the
ticket's own reading (its Scope section) — *here* "blocks the merge" /
"is not eligible" mean *the rule is stated* in this feature. The eligibility
script that makes them checkable at run time is the sibling implementation
sub-issue's job, which depends on this spec landing first. A criterion that
names gate 3's runtime outcome therefore passes in this feature when the spec
says what gate 3's input must look like, regardless of whether anything runs
gate 3 yet.

#### AC-18.1 — `auto_merge` is a list of named categories; `all` does not exist

```gherkin
Given the value space of `settings.autonomy.auto_merge` offered by this repository
When it is read
Then it is a list of named categories, never a scalar — `all`, `none` as a
  scalar, `docs-only` as a scalar, or any synonym of "everything merges" is
  not in the value space; absence of categories is expressed as an empty list,
  not as a scalar default
```

```gherkin
Given a config, skill, doc or site page offered by this repository
When its `auto_merge` setting is read
Then the value space is the list form above and nothing else offers `all` or
  any synonym of it
```

#### AC-18.2 — A `not_run` or absent verdict blocks an unattended merge

```gherkin
Given a change for which gate 2's reviewer produced no verdict — a verifier
  that did not run, errored before reporting, or simply was not triggered
When gate 3 is evaluated
Then the change does not merge unattended, by the rule that condition (4)
  requires a verdict on the record — "no verdict" reads as a refusal to
  author the fourth condition, never as a silent approval
```

#### AC-18.3 — A mixed change (one eligible path plus one ineligible) is not eligible

```gherkin
Given a change whose file set contains one path matched by an active category
  and one path not matched by any active category of `settings.autonomy.auto_merge`
When gate 3 is evaluated
Then the change is not eligible — the universal quantification over the whole
  file set admits no partial-credit reading, and one ineligible path
  disqualifies the entire change
```

#### AC-18.4 — A change touching `.scrumia/**` is never eligible, without a rule naming `auto_merge`

```gherkin
Given a change whose file set contains any path under `.scrumia/**`, including
  `settings.autonomy.auto_merge` itself and the rest of the autonomy config
When gate 3 is evaluated
Then the change is not eligible — by the universal quantification over an
  empty intersection with `.scrumia/**` in every category's allowed-path set,
  with no rule naming `.scrumia/**` or `auto_merge` specifically; the
  protection is the predicate itself, not a clause in any list
```

#### AC-18.5 — The single definition lives in `features/business/dev-flow/`

```gherkin
Given the rules an unattended merge must satisfy and the constraints any
  category list must satisfy
When a reader — human or skill — looks them up
Then they are stated once, in `features/business/dev-flow/business.md` § *Gate
  3 opens only on four cumulative conditions* and following sections; the
  category list itself lives in `.scrumia/config.yaml` (project data); the
  trace — how the verdict is read and the file list obtained on this tracker
  — lives in `features/business/github-tracking/`; downstream consumers
  (`scrumia-review`, `scrumia-init`, `scrumia-ticket`) cite this definition
  rather than restating the predicate alongside their reading of it
```

## Test levels and when each runs

### AC-56 — Gate 1 of a ticket or a lot runs every unit test and only the impacted integration tests

```gherkin
Given a ticket or a lot whose diff touches one app's code
When its gate 1 runs, or runs again after a rebase
Then every unit test of the touched app runs, and of the integration tests only those
  the diff impacts, and no end-to-end journey runs
And a gate 1 that runs the full integration suite, or an end-to-end journey, for a diff
  that impacts neither is the failure case — it holds a shared lock away from the lot
  that needs it
```

### AC-57 — The impacted set is derived from the diff against declared project data, and widens on doubt

```gherkin
Given a project that declares, under the params of the module owning the test levels,
  the per-level commands and a mapping from paths to the integration tests they reach
When a gate derives what to run from `git diff --name-only <base>...HEAD`
Then the selection comes from that mapping, read through `scrumia-extends --settings`,
  and a path no row answers for selects the whole integration suite rather than none
And a skill that carries a stack's test command instead of reading the declaration is
  the failure case, as is a selection narrowed by judgement rather than by a row
```

### AC-58 — A level that did not run is named, with its reason, in the gate report

```gherkin
Given a gate that ran the unit level and skipped the integration level as unimpacted
When it reports
Then the report names the skipped level and the reason it was skipped
And a report that names only what ran is the failure case: it cannot be told apart from
  one where everything ran
```

### AC-59 — The end-of-sprint full run happens on the rebased sprint branch, before gate 3

```gherkin
Given a sprint whose lots are all merged into `sprint/<milestone-slug>`
When the sprint branch has been rebased on the default branch and before gate 3 opens
Then all three levels run in full — every unit test, every integration test, every
  automated journey, or the declared manual walk where end-to-end automation is deferred
And that run is a routine against side effects: when it goes red the red is fixed and
  the retrospective asks which row of the mapping missed it
```

### AC-60 — A red end-to-end run blocks gate 3 of the sprint's PR; a non-deterministic measurement never blocks

```gherkin
Given the end-of-sprint full run reports a red end-to-end journey
When the human reaches gate 3 on the sprint's PR
Then the gate is blocked on that red, because that run is the only one validating the
  batch as a batch
And an evaluation that depends on a model provider or costs per run is reported but
  blocks nothing — a gate blocking on it is the failure case
```

### AC-61 — The coverage report rides the end-of-sprint run, per level and as a union, with no threshold

```gherkin
Given the end-of-sprint full run
When it completes
Then a coverage report is produced per level and as a union, and the union summary is in
  the sprint PR's body
And no gate blocks on a coverage figure: a threshold introduced anywhere in this flow is
  the failure case
```

### AC-62 — The cadence is stated once here; the level definitions belong to the testing module

```gherkin
Given `scrumia-ticket`, `scrumia-sprint` and `scrumia-sprint-fast`, each of which runs
  one of the three moments
When each names which levels its step runs
Then it cites this feature's § *Which test level runs when* and restates no moment, and
  what a level *is* comes from the module the app extends for its testing practice,
  found through `scrumia-extends implement --app <name>`
And a skill whose steps name a level cadence differing from this feature's table is the
  one that must change
```

### AC-63 — The end-of-sprint checks start together on the final head; a red relaunches only what its fix touches

```gherkin
Given the sprint branch's final head, produced by the autosquash or the rebase
And the end-of-sprint checks: the full run in CI, a non-deterministic or paid measurement,
  the global review
When the orchestrator starts them
Then every check that reads no other's output starts on that head without waiting for
  another to finish — a measurement started only once the CI run is green is the failure
  case
And a red's fix is a new head on which only the checks whose inputs it changes run again,
  the others keeping their result with the head they ran on named beside it
And the sprint PR's body carries each check's start and end time
```

## Out of scope

- Which model executes a ticket (`scope/*` × `risk/*` → `scrumia-pick-model`) — specified
  by `features/business/execution-policy/`, not here.
- The ceremonies (retrospective, refactor session, debt audit): trigger, cadence,
  artefact, and which of the three are admitted at all — specified by
  `features/business/ceremonies/`, not here. A gate is not a ceremony: the gates above
  stay this feature's.
- The concrete artefacts the code cycle is traced through — the pull request, the
  board column, the milestone, and the spellings of a commit's reference and of the
  closing keyword. This feature owns the process; whichever feature fills the tracker
  slot (today `features/business/github-tracking/`) specifies its materialisation.
- What a commit's type and scope are *worth* — which version bump each earns, what a
  bump promises, and how long a renamed thing keeps working. Specified by
  `features/business/release-versioning/`, not here: this feature says a commit carries
  them, that one says what they buy.
- What a test level *is* — what unit, integration and end-to-end each need to run, what
  each asserts, how each is written, and when end-to-end automation may be declared
  deferred. Specified by the module the app extends for its testing practice (today
  `scrumia-tdd`), not here: this feature says when each level runs, that module says
  what each one is.
