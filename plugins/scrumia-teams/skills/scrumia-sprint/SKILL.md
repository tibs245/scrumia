---
name: scrumia-sprint
description: Prepares a sprint with the team then consumes it as dynamic workflows, one isolated worktree per ticket. Use it to launch a batch of tickets ready for development.
---

# Preparing and consuming a sprint

A sprint is a batch of tickets that can move forward **in parallel without stepping on each other**. Selection matters more than launching.

**When the person stops the sprint, at any step**, every unfinished ticket goes back to the ready column. A started one first gets a comment saying where its work is: its branch, pushed, and its pull request if there is one. Delete nothing.

## Step 1 — Build the batch

Take the tickets ready for development from the tracker module: acceptance criteria written, scope set, dependencies resolved. When the tracker is `scrumia-github-project`:

```bash
scrumia-board ready --milestone "<sprint>"
```

A milestone is the sprint's boundary. Without it you are reading the whole ready column and calling it a sprint. Check `filter_suspect` in the answer before concluding a milestone is empty — an unknown milestone name and an empty one look identical.

A ticket already picked by an earlier launch has left that column. Look for it with `scrumia-board read --query 'milestone:"<sprint>"'`: an open ticket still in the selected column was picked and never started. Name it in Step 3 and let the human say whether it goes in this batch.

`scrumia-board` is the name that module publishes on the session's PATH; this skill holds no path to it and must not construct one, because where that module is installed is not knowable from here. Another tracker module fills the slot differently, and the name will not be found at all: ask it for what's ready in its own terms rather than assuming this one's layout. A name that is not found is a slot answered differently, never a cue to read the board by hand — an unfiltered `gh project` read is silently truncated at 30 items.

Then cross the footprints. Every ready ticket carries one under *Additional information* — what it reuses, what it creates, what it retires, which surfaces it touches — and the tracker module crosses them against the tree as it is today:

```bash
scrumia-board overlap --milestone "<sprint>"
```

It reports what only the tickets' meeting shows: a non-spec surface two tickets share, a retirement another ticket reuses, two identical creations, a surface that no longer exists, a ticket with no footprint. **It computes; Step 2b decides.** A shared surface is serialized or merged, never sent out twice; a stale footprint sends its ticket back to refinement; a missing one is not a ready ticket, whatever the column says. `truncated: true` means that the sprint has more tickets than were crossed: say so, and conclude nothing about the others. Pass a second `--milestone` for a sprint still in flight: a collision with running work is a collision.

The same name is the tracker's published one; a tracker module that answers the slot differently is asked in its own terms, and a name not found is never a cue to cross by hand.

Then ask the execution policy about each surviving ticket:

```bash
scrumia-pick-model <n>
```

A ticket answering `split_or_model` doesn't enter the sprint as-is: try to split it first, and only carry it in on its fallback model if the work proves indivisible. A refusal decided here is a **deviation**: keep the reason the work could not be divided, and pass it to the execution in Step 4 so it lands on the ticket's own record. A ticket answering `split` goes back to refinement. Any answer that is not `ok: true` chooses no model — `ok: false`, or a message that the `scrumia` command is missing or too old: the ticket doesn't enter the sprint, and you report what was said. Keep each ticket's returned model — Step 4 needs it.

`sprint.max_tickets`, under this module's own `params:` in `.scrumia/config.yaml` and read with `scrumia-extends --settings <this module's key> --legacy team.sprint=sprint`, caps the batch — 5 by default. It's not a technical limit: beyond that, human review saturates and parallelism stops paying off.

## Step 2 — Load what this project batches against

```bash
scrumia-extends sprint
```

A module the project runs may constrain what may share a sprint — a migration that must
run alone, a contract change that blocks everything consuming it. It arrives here from the
module that owns the rule, rather than being remembered. An empty table means the conflict
matrix above is the whole constraint.

## Step 2b — Design the sprint

One analysis of the batch, made once, before any worktree — so that executors implement, test and debug along stated lines instead of each redoing it and colliding at merge.

Convene the roles the batch's surfaces draw — tech always, business when a rule moves, design when a screen does — through `scrumia-standup`, with the batch, the crossing's report and the specs the footprints cite. **The model that writes the design is the project's, not the role's frontmatter**: resolve it through the cascade and pass it as the agent's model override —

```bash
scrumia-extends --settings "<this module's key>" --legacy team.sprint=sprint
```

It is `sprint.design.model` in the answer. When that is not there, no layer carries it: `opus` stands in, and the presentation of Step 3 says so — a model nobody configured must never read like a policy. The tech role's agent type writes the page on that model; the other roles drawn are convened on the same model, each on the seams its domain owns. Above `opus` (`fable`, at twice the price) is a value a project writes deliberately into its own configuration, never a default — `scrumia-team-setup` Step 4b.

One page comes out, in this order:

1. **The seams** — what crosses apps: a shared contract that changes, a migration and its order, a port two tickets need, a spec two tickets write or a shared rule two features include, a retirement another ticket reads. Each seam ends in a decision: merge these two into one lot, order those two, name this surface, write that rule here.
2. **Per app** — what the sprint does in each app, on which files, consuming the seams.

**Bounded.** A line that changes neither a file, nor an order, nor a lot has no place in it; the inside of a ticket stays the ticket's. **Durable decisions become spec edits** — a named port, a changed contract, a reserved migration, written into the specs under the specs module's authoring rules, with an entry naming the sprint where the specs contract names a changelog — committed in Step 4a. The page is their copy; the spec is the record, and a decision that exists only on the page has not been made. What is true only for this sprint (order, merged lots, "this ticket leaves the batch if that PR is not merged") stays on the page and becomes the draft sprint PR's body in Step 4a.

## Step 3 — Get the batch validated

Present the batch **and the sprint design** before launching: number, title, scope, risk, the model each will run on, apps touched, the reason for excluding the discarded tickets — then the seams and their decisions, and the per-app sections. The two are validated together, in one presentation; a design the human amends is amended before Step 4a commits it. Showing the model matters — it is where an unrated risk becomes visible as a cost, and where the human can object before anything runs.

**A human objecting to a model is an override**, and this is the only moment its reason exists. Keep it in the batch, in the human's own words, against the ticket it applies to — Step 4 hands it to the execution, which is what records it. Don't record it yourself here: a deviation is a property of a run, and the batch you are presenting may not launch. Reconstructed a day later the reason is a guess, and a deviation whose reason is a guess is worth nothing to the reader it was recorded for.

**Launching is a human decision.** Don't infer it from an agreement given to something else.

## Step 4 — Consume the sprint

One dynamic workflow per ticket, in parallel, each with `isolation: worktree`. This
skill — the sprint orchestrator — is the one and only layer that creates the worktree
for that ticket. The execution skill (`scrumia-github-project:scrumia-ticket`) cites
the rule from [`specs/bricks/mechanism/run-isolation.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/run-isolation.md) and
neither calls `git worktree add` nor cleans up afterwards: a second layer doing so is
the drift the rule exists to refuse.

Each worktree path is `.worktrees/<branch>` — **resolved against the orchestrator's own
cwd**, never as an absolute path. Claude Code's project-scoped permissions and
harness-owned working trees mean that cwd is a directory the harness may tear down on
session end or on a sibling's return; what carries an execution's output is the branch,
not the directory, so an executor that commits before any yield is durable across that.
The convention that puts `.worktrees/` inside the project directory (not `../<repo>-<n>`)
is a permission-scope choice: a worktree outside the project triggers extra prompts or
fails outright in restricted modes. Both rules apply to whatever cwd this skill runs in.

### First, show the selection on the board

The human has launched: every ticket of the batch leaves the ready column, so anyone reading the board tells what is in the sprint from what is only ready. For each one:

```bash
scrumia-board move <n> selected
```

Not before the launch: a batch presented may be refused. A ticket taken out of the batch before its execution starts goes back with `scrumia-board move <n> ready`. If the board has no such column, or the name is not found, go on and say in one line that the selection does not show: a card that did not move is not a blocked ticket.

### Step 4a — Create and push the sprint branch, once

The trigger, the obligation, the close form, and the deletion rule are stated once
in [`specs/bricks/mechanism/sprint-branch.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/sprint-branch.md) —
this step performs them.

```bash
git fetch origin <default-branch>
git checkout -b sprint/<milestone-slug> origin/<default-branch>
git push -u origin sprint/<milestone-slug>
```

If `sprint/<slug>` already exists locally or on the remote, do not recreate it — a
sprint branch left in place from a prior sprint is the drift the rule refuses by
construction. The human at gate 3 decides what to do with one (typically: delete it
and start fresh, or amend it deliberately).

The default branch is read off the orchestrator's own checkout — `origin/HEAD` if it
resolves, otherwise the project's `apps[].default_branch` in `.scrumia/config.yaml`,
otherwise `main`. The first ticket worktree below runs only after the push returns,
because the ticket skill resolves its base off the remote and the worktree is cut off
the local branch.

**Then, still before any worktree: the design commit and the draft sprint PR.** The
design's durable decisions (Step 2b) are spec edits on the sprint branch — one commit,
`specs(<features>): <milestone>: sprint design`, pushed — and the sprint's own PR is
opened as a **draft** on it, its body the design's ephemeral part (order, merged lots,
conditions), no closing keyword yet:

```bash
git commit -m "specs(<features>): <milestone>: sprint design" -- <spec files>
git push origin sprint/<milestone-slug>
gh pr create --draft --base <default-branch> --head sprint/<milestone-slug> \
  --title "<type>(teams,*): <milestone>: sprint batch" --body-file <design-page>
```

Every ticket branch cut in Step 4b starts at or after this commit, which is what puts the same decision in front of every executor; the ticket skill reads the draft PR before the ticket. The draft carries no `Closes` line yet — those are added at the gather, on this same PR. A sprint with no durable decision still opens the draft PR: an empty seams section is a statement, a missing carrier is not.

### Step 4b — Cut one worktree per ticket, from the sprint branch

```bash
git worktree add .worktrees/<branch> -b <branch> sprint/<milestone-slug>
```

The branch name follows the project's commit-type vocabulary from
[`docs/adr/0017-version-bump-and-commit-signal.md`](https://github.com/tibs245/scrumia/blob/main/docs/adr/0017-version-bump-and-commit-signal.md) § *The type vocabulary*
— `<type>/<n>-<slug>`.

If the command fails with a `.lock: File exists` error, a sibling holds it briefly:
retry, up to three times, a few seconds apart. If it still fails after that, the lock is
stale — its owner died holding it. Report the lock file's path and stop; never delete a
lock file in a shared `.git` yourself: four siblings may be live inside it.

The number of siblings is `sprint.max_tickets`, a human-review cap — git is not the
limiting factor. Raising it is a review-bandwidth decision, never a git one.

When the worktree is in place, dispatch the execution in it. Give each execution the
ticket number and the model it runs on — nothing else. It loads its own context via the
plugged-in modules; passing it your summary of the ticket would add a distortion.

The one exception is a **deviation**: where the model you pass is not the one `scrumia-pick-model` answered — a human overrode it in Step 3, or Step 1 refused a split — say so, and pass the reason with it. It cannot reconstruct a reason it was never told, and a model handed over with no explanation reads exactly like a policy answer. Tell it not to re-derive the choice either: the decision was made here.

Recording it is the tracker module's business, not this one's: `scrumia-github-project` writes it on the issue at its ticket flow's Step 0. Another module fills the slot differently — pass it the deviation all the same, and if it turns out to record nothing, that is a gap to report rather than a reason to keep the reason to yourself.

The model is per ticket, not per sprint. A batch of five routinely runs on three different models, and that is the point: a `scope/S risk/critical` ticket gets the strong model while a `scope/M risk/low` one next to it does not.

Each execution follows the same outline:

1. Load the context via the specs module
2. Update the spec if the behavior changes — before the code
3. Implement per the implementation module of the app concerned
4. Cover each acceptance criterion with a test, at the level that can fail on it
5. Self-review, then open the PR, a draft while a role has to read it
6. Review by the roles on that PR, according to scope, then mark it ready

**Which test level each of those steps runs is stated once** in [`specs/bricks/constraint/test-levels-by-moment.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/test-levels-by-moment.md) — inside the cycle, the touched app's unit suite; at the
ticket's gate 1 and after every rebase, the unit tests of the features and code the diff touches and of
what relies on them, in whichever app they are, and only the integration tests it impacts. This skill cites it and names no cadence of its own; a level a gate did not
run is named with its reason in that gate's report. What a level *is*, and the per-level
commands and path mapping, come from the module the app extends for its testing practice
— `scrumia-extends implement --app <name>` says which module that is.

The modules carrying these steps are the ones the project's `extends` names. Where nothing covers a step, it is simplified, not silently skipped: say so in the PR.

Step 6's role review spawns the role by its agent type — the execution is itself a subagent spawned by the orchestrator, so the orchestrator (the session that runs the sprint) is the agent that may spawn subagents. If the type does not resolve, the module was installed or updated without a restart since ([`rules/agent-restart-after-install.md`](../../rules/agent-restart-after-install.md)); fall back to a subprocess, prompt on stdin:

```bash
claude -p --agent scrumia-teams:scrumia-business \
  --allowedTools "Read,Glob,Grep,Bash" < review-prompt.txt
```

If a role cannot be reached either way, the PR says the review did not run as that role. It never substitutes a general agent for it in silence.

## Step 5 — Gather

For each ticket, in this order, the gather reads the ticket's pull request and the rules
named by `specs/bricks/feature/dev-flow.md`:

1. **The verdict.** Read the comments of the ticket's pull request (`gh pr view <pr> --json
   comments`) for a `Verdict: … — #<pr> — by scrumia-*` line, attributable to a role and
   posted by an account that may write to the repository, and the `Commit:` it names. Of several from one role, the last one counts. One that names another
   number is absent, and so is one written on the ticket: that was the former place. The role's verdict is the record; the executor's
   report is not. The verdict is one of three states:
   - `run` — the role review ran as the role, with a verdict attached (`Approved`,
     `Reservations`, `Blocked`).
   - `not_required` — the change is small and obvious: `scope/S`, `risk/low` or
     `risk/medium`, its answer already given by a rule or common practice, and no
     business impact ([the test](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/role-review.md)).
     Derive it yourself from the labels and the diff, and say what makes it obvious;
     in doubt, the review is required. An executor that declares it where a review is
     called for produces a non-compliant record.
   - `not_run` — a required review did not run as its role. **Cause is mandatory**:
     `skipped`, `unreachable`, `agent type did not resolve`, `self-applied`,
     whatever the case is. A `not_run` without a cause is non-compliant.

   Where the pull request has commits after the one the verdict names, say so: nobody read them.
2. **The PR opened, blocked, or sent back to refinement.** The PR exists, or it does
   not — and the verdict is the role's, not the executor's word for it. A **Blocked**
   verdict lands on an open PR: the PR stays open, as a draft again if it was ready
   (`gh pr ready <pr> --undo`) with `Review awaited: scrumia-<role>` as the first line of its
   description, the card returns to `in_progress` if it had left it,
   and the gather flags the ticket. Gate 3 keeps the merge regardless.
   The gather also reads the PR's base and body against the rule in
   [`specs/bricks/mechanism/sprint-branch.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/sprint-branch.md) and its
   materialisation in [`specs/bricks/mechanism/github-reference-and-close.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/github-reference-and-close.md), and reports the drift.
3. **The net.** If the ticket's pull request carries no role-signed verdict at gate 3, the
   orchestrator runs the role review on that absence — a checkable fact, not a
   declaration by the executor. The role posts its verdict there. Once each review the
   ticket needs is done, or said in the description not to have run, with the role and the
   cause, and none is Blocked: the line `Review awaited` leaves the description, a draft is
   marked ready (`gh pr ready <pr>`), and the card moves to `in_review`. The net is the immune system to the executor's
   report failing twice.

The sprint branch's state is read alongside the per-ticket verdict under the same
rule in [`specs/bricks/mechanism/sprint-branch.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/sprint-branch.md);
the gather is the surface that names it when the rule is broken.

The gather's report carries, per ticket: the verdict state, the role (or `not_required`),
and the cause for `not_run` — never silence. A ticket whose verdict is absent is
reported as `not_run` with cause "no role-signed comment on the pull request", so the
absence is named and the substitution path is closed.

Flag what needs human attention: any `not_run` outcome, review reservations, business
contradictions raised, tickets sent back, and any ticket that deviated from the
policy's answer.

A deviation reported here is a **second copy for the human in front of you**, not the record — the record is on the ticket, written when the deviation was decided, and it is the copy that survives this session.

**Before the sprint's PR is marked ready, the end-of-sprint full run.** The sprint branch
is rebased on the default branch, then all three levels run in full — every unit test,
every integration test, every automated journey, or the project's declared manual walk
where end-to-end automation is deferred. It is a routine against side effects and should
never fire; when it does, the red is fixed and the retrospective asks which row of the
impact mapping missed it. A red end-to-end run blocks gate 3 on this PR. The full run and
the paid or non-deterministic measurements start together on the rebased head; a red's
fix runs again only the checks it touches; each check's start and end time goes in this
PR's body. The trigger, the scope, the blocking and that common start are [`specs/bricks/constraint/test-levels-by-moment.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/test-levels-by-moment.md); this step performs them.

The sprint's PR is the draft opened in Step 4a: the gather adds one `Closes #<n>` line per ticket to its body and marks it ready for review — never a second PR. Its body also carries the full run's coverage summary, per level and as a union — a map of what no level reaches, never a threshold: nothing here blocks on a coverage figure.

Merge nothing. Don't automatically relaunch a ticket that failed — a failure has a cause, and relaunching it unchanged reproduces it.

## Step 6 — Once it has merged, check every ticket

Merging is the human's, and may happen after this session. As soon as you learn that the sprint's PR is merged, from them or from the tracker, have every ticket of the sprint checked. The merge closes them and the platform moves their cards to `done`: no step of this skill does, and an automation that is off says nothing.

With `scrumia-github-project`, load `scrumia-status` and follow *The check after a sprint*. Another tracker module moves a ticket to done in its own way: ask it. Report what had to be corrected.

If the session ends first, say in your last message that the check is still to be made: `/scrumia-github-project:status` once the sprint is merged.

## Preparing the next sprint during execution

This can't be automated within one session: a subagent can't spawn others, and agent teams are experimental with a single team per session.

In practice, two Claude Code sessions on the same repo give the same result — one consumes the current sprint, the other refines the next one with the manager. The living state is in the tracker module and not in session memory, so each reads it fresh where it decides. That does not keep the two from colliding: a ticket's column is all that says it is taken, nothing locks or claims it, and when both write to the same card no error comes back and the last write stands ([`last-writer-wins`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/feature/agent-team.md)).

It's a constraint of the current tooling, not a design choice. See `docs/adr/0002-standing-roles.md`.
