---
name: scrumia-ticket
description: Executes a GitHub ticket end to end — isolated branch, spec updates, implementation, tests, review, PR. Use it to handle a specific issue autonomously.
---

# Execute a ticket

A ticket goes in, a PR comes out. The human validates at the end of the chain, not in the middle.

Usage: `/scrumia-github-project:scrumia-ticket 42`

## Preconditions — this skill does not isolate

**This skill does not create a worktree.** It assumes the calling agent already sits
on a working tree checked out to the ticket's branch. Whoever invoked it — the
sprint orchestrator, a sub-agent it dispatched, or a human invoking the skill
directly outside any sprint — is the orchestrator for that call and is the one that
decides whether to isolate and how.

The rule is stated once in [`specs/bricks/mechanism/run-isolation.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/run-isolation.md). A second `git worktree add` here would nest the ticket inside
itself; this skill refuses to be that second layer and cites the rule instead.

A relative worktree path the orchestrator used (`.worktrees/<type>/<n>-<slug>`)
resolved against its own cwd — a directory Claude Code may own and tear down at the
end of the session or on a sibling's return. **What carries the run's output is the
branch, not the directory:** commit to the ticket's branch before yielding control
to anyone — a role review, a sub-agent, a human verdict, a wait on a check —
because a branch survives a torn-down tree and uncommitted work in one does not.
That is the commit-before-yield rule applied here; it is not isolation, it is the
durability of whatever isolation the orchestrator chose.

**Invoked directly, outside any sprint.** The skill does not fail obscurely and does
not isolate on its own. If the calling agent is a human invoking the skill directly,
the human is the orchestrator: the working tree they hand the executor is whatever
they chose (the main tree, a manually-created worktree, a fresh clone on a feature
branch — all equivalent here). If the executor finds itself on the wrong branch or
on no branch at all, it stops and comments on the issue rather than silently
creating one.

**No secret in what you commit, comment or open.** Before writing, replace a password, a key, a token or a customer's details by what it is, such as `<payment key>`, never by a part of it. Go on with the rest. In your report, say what you hid, where it was and that it has to be changed if others could read it, without its value ([the rule](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/no-secret-in-what-is-shared.md)).

## Step 0 — Refuse what isn't executable

Read the issue (`gh issue view <n> --json title,body,labels`). Stop immediately if:

- No verifiable acceptance criterion
- The ticket names no feature at all — absent a name, the intent cannot be checked

A ticket whose deliverable is the parent feature itself — the bootstrap case, an
empty `specs_root` on the project's first ticket being the canonical instance — is
not refused: it names the feature, and the acceptance criteria carry the intent. The
refusal fires on a ticket that never said which feature it belongs to, not on one
that names a feature that does not yet exist.

In those cases (no acceptance criterion, or no named feature), comment on the issue
stating precisely what's missing, and point back to the Manager or to
`scrumia-brainstorm`. **Do not guess the intent.** A ticket executed on an assumed
intent produces a PR to throw away, and that costs more than asking for clarification.

Then, if a team module is plugged in, ask what this ticket's size and risk imply. `scrumia-teams` publishes the policy as a name on the session's PATH:

```bash
scrumia-pick-model <n>
```

Run the name. This skill holds no path to that module and must not construct one: where it is installed is not knowable from here, which is the whole point of it publishing a name ([ADR-0018](https://github.com/tibs245/scrumia/blob/main/docs/adr/0018-modules-reach-by-name.md)).

**If the name is not found** — a different team module fills the slot, or that module is not enabled — don't hunt for the file and don't reimplement the policy from the labels: execute on the current model and say so in the PR. This skill must not depend on another module's layout. A name that is found and says the `scrumia` command is not installed, or too old, is another case, though a missing one exits 127 too: stop, and give the person that message.

Do what `instruction` says; don't re-derive it from the labels. Three answers are possible, and `ok: false` is none of them: it chooses no model, so stop and report its `error`.

- `decision: "model"` — execute here, on the model named.
- `decision: "split_or_model"` — the ticket is oversized. **Try to split it first** (`scrumia-refine` Step 4, or the discovery module). Splitting is the preferred outcome, not a formality. If the work is genuinely indivisible — one migration, one contract that cannot be delivered by halves — execute it on the fallback model and record the refused split as a deviation, below. An oversized ticket is a reason to think again, not a wall.
- `decision: "split"` — return it to refinement; this cell allows no fallback.

If no team module is plugged in, there is no policy to read: execute on the current model and say so in the PR.

### Record a deviation before the work starts

Two things make this run deviate from the policy: **a human overrode the model** — you were told to run on something other than what `scrumia-pick-model` answered — or **you refused the split** a `split_or_<model>` cell preferred. Either one gets one comment on the issue, posted **now**, before Step 2:

```bash
gh issue comment <n> --body-file - <<'EOF'
Deviation: override — cell L/low — policy opus — ran sonnet — by human @<handle>
Reason: <why, in the words of whoever decided it>
EOF
```

Use the heredoc, not `--body '…'`: a reason is English prose and the first apostrophe in it ends the quote and breaks the command.

- `<kind>` is `override` or `split_refused`. An **override is a human's decision by definition** — if nobody chose it, you have not overridden the policy, you have failed to follow it. Do not file that as an override.
- `cell` is the scope and risk `scrumia-pick-model` read back, in the axes' own vocabulary (`L/low`), not the project's label spelling. Where it reports `scope_rated: false`, write `unlabeled/<risk>`.
- `policy` is what it answered, verbatim — a model name, `split_or_<model>`, or `split`.
- `ran` is the model you are actually executing on.
- `by` is `human` and the handle whose decision it was for an override; for a refused split it is you — name this skill.
- **`Reason:` is mandatory.** A deviation with no reason cannot be reviewed and cannot be told apart from a mistake; a record missing it is non-compliant, not a note to complete later.

Now, not at PR time: the record has to survive a run that dies before opening one. The PR echoes it in Step 6 for a human reading the diff, and the echo is a copy — this comment is the record. Prose in five PR bodies is exactly what this replaces.

**If the comment cannot be posted, stop** — same discipline as any other failing `gh` call in this step, and for a sharper reason: a deviation that runs unrecorded is the exact failure this record exists to end, and it is invisible afterwards. Report it and let the human decide.

This record is written and never read back. It is evidence for editing the grid in `.scrumia/config.yaml`, not a precedent that changes what a cell answers today — the policy's answer stays the only way a model is chosen.

**If `gh` fails** — not authenticated: say so and point to `gh auth login`; the human runs it, this skill doesn't. Network or API error: retry once, then report and stop, don't loop on a flaky call. No repo or no remote: name the missing prerequisite (`.git`, a GitHub remote) and stop. This is the ticket's first `gh` call — stop here, before touching the board: nothing half-started is easier to clean up than a stray branch and a stuck card.

## Step 1 — Load the context, not the repo

Read `CLAUDE.md`'s `## Specs contract` section first — it names the specs module's own vocabulary (`specs_root`, `feature_index`, `global_index`, `acceptance_file`, `ac_id_format`, `changelog`, `catalog`), written there by `scrumia-init` from that module's own `## Composition block` (`docs/adr/0012-specs-contract.md`). Never assume `scrumia-specs`'s file names directly: a different module can occupy the `specs` slot with a different layout, and this step must keep working unchanged. A key names a file, a section of one, or a command, depending on that module: read it as it is written.

**If the section is absent** — no specs module documented, or `scrumia-init` not yet run — say so: *"no specs module documented — ask the human or proceed without spec updates"*, and go straight to the code neighboring the area to modify. Degraded, not blocked.

Otherwise, read, in this order, and stop as soon as you know enough:

0. **The sprint design, when a sprint is running** — the body of the draft pull request from `sprint/<milestone-slug>` to the default branch (`gh pr list --head sprint/<slug> --state open`), and the spec edits of its design commit on that branch. It says which seams this ticket consumes, what it must not create because a neighbour does, and in which order it lands. Implement along its lines; a line you cannot follow is a comment on the sprint PR and a yield, not a private re-design. No sprint, no draft PR: skip.
1. The ticket's own footprint (*Additional information*): what it reuses is what you cite, what it retires is what you grep for readers before removing
2. The parent feature's file named by `feature_index` — what the feature is for, and which other specs it leads to or includes
3. The criteria you must satisfy, where `acceptance_file` says and identified in `ac_id_format` — those of the specs the feature includes count too
4. Whatever `catalog` lists that the ticket touches — a rule, an interface, a technical choice: other files the index marks relevant, or other sections of the file you already have open
5. The code neighboring the area to modify

Where the specs section of `CLAUDE.md` names a command that reads the specs, use it: it also brings what a feature includes, which the file alone only names. If it is not installed, say so and open the file, then each spec it includes.

Do not load all of the directory named by `specs_root`. The format exists so you don't have to.

## Step 2 — Confirm the branch and move the card

The branch and the worktree are the calling agent's responsibility (see *Preconditions*
above) — this skill neither creates them nor cleans them up. Confirm the executor sits
on the ticket's branch before touching anything else:

```bash
git rev-parse --abbrev-ref HEAD
```

If the branch is wrong, or there is no branch, **stop and comment on the issue**: a ticket
that finds itself on the wrong branch has been handed an inconsistent invocation, and
isolating here would be the drift the precondition refuses. The comment names what the
calling agent was supposed to provide so the next reader can fix the call rather than
guessing one.

The branch naming follows the project's commit-type vocabulary from
[`docs/adr/0017-version-bump-and-commit-signal.md`](https://github.com/tibs245/scrumia/blob/main/docs/adr/0017-version-bump-and-commit-signal.md) § *The type vocabulary* —
`<type>/<n>-<slug>` — but writing that branch is the orchestrator's job, not this skill's.

**Resolve the base once, here, before any step that reads a diff.** The rule, the
fallback, and the merge form are stated once in
[`specs/bricks/mechanism/sprint-branch.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/sprint-branch.md); this
step applies it.

```bash
gh issue view <n> --json milestone --jq '.milestone.title // ""'
git branch --list 'sprint/*'
git merge-base <base> HEAD
```

A `<base>` whose tip is not `HEAD`'s merge base comments on the issue and stops —
that is the failure the rule exists to catch.

Once the branch is right, move the card to the `in_progress` step:

```bash
scrumia-board move <n> in_progress
```

The flow step maps to this board's actual column name through the config ([`projects-v2.md`](${CLAUDE_SKILL_DIR}/../scrumia-status/references/projects-v2.md)). If the move fails, continue anyway and say so in the final report: a dead column is not a blocked ticket.

## Commit before you yield

From here on, what carries this run's output is the ticket's branch the calling agent put
the executor on — not the working tree the orchestrator may later tear down. The branch
survives a torn-down tree; uncommitted work in one does not. So commit to the ticket's
branch before the run hands control to anyone else:

```bash
git add -A && git commit -m "<type>(<scope>): <what changed>

Refs: #<n>"
```

The scope is not optional, and the `Refs:` trailer goes on **every** commit of the branch — a lookup returning some of a ticket's commits reads exactly like one returning all of them. `<scope>` names what the commit changes: a module (its plugin name with the vendor prefix dropped), an app (from `apps[]` in `.scrumia/config.yaml`), a feature (its own name under the specs root, `checkout` for the one `feature_index` locates there), or the literal `repo` for what belongs to none of the three. **A change atomic across several of them names them all, comma-separated** — this generalizes past ADR-0017 §2's original module-only form and its closing "nothing else carries two tokens," which the ADR is not re-edited to say but no longer governs on this point (`specs/bricks/constraint/commits-and-history.md`). Only the module tokens named still bump, at that level and no other; naming an app, a feature or `repo` alongside one buys it nothing, and none of them may hide a module — every module a commit changes is still named individually. Once a commit spans more scopes than are worth naming individually — typically past three — `<type>(*):` covers the rest without listing them; `*` derives no bump on its own and never stands in for a module, so a module that must bump is still named alongside it (`refactor(specs,*):`). Why the scope is mandatory, and what each token buys, are in [`specs/bricks/constraint/commits-and-history.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/commits-and-history.md) and [ADR-0017](https://github.com/tibs245/scrumia/blob/main/docs/adr/0017-version-bump-and-commit-signal.md) § *The signal*.

**If the project documents no such convention**, keep the shape but read the alphabet off its own history rather than importing this one: this paragraph describes ScrumIA's, and a consuming project may spell its scopes differently.

The rule, and what counts as yielding control, are stated once in [`specs/bricks/constraint/committed-before-a-yield.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/committed-before-a-yield.md). Read it there rather than inferring it from this skill: it is written as the general case, so it covers yields the steps below do not name — including ones added to this skill after this sentence.

This sits before Step 3 because Step 2 is where the branch starts existing and Step 3 can already yield. The steps that name it — 3, 5, 6, and *When you're blocked* — are where it bites in practice, not the extent of it.

**The base that Step 2 computed is what Step 6's diff and its pull request read.**
Storing it once and reusing it — rather than re-resolving per step — is what keeps
the two surfaces consistent. The rule and the fallback are stated in
[`specs/bricks/mechanism/sprint-branch.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/sprint-branch.md); this skill
cites it.

## Step 3 — Update the spec first

Skip this step in the degraded case from Step 1: no specs module documented, no spec to update — go straight to Step 4.

Otherwise, if the ticket changes a behavior, the spec changes **before** the code — not after:

- Find where the rule that changed is written. The feature's `feature_index` file leads there: to one of its `catalog` files, to a section of the file itself, or to a spec the feature includes. On the producer side if it's an interface contract.
- **A rule the feature only includes changes for every feature that includes it.** Find those first. If one of them should not follow the change, that is a contradiction, below: do not settle it by rewriting the shared rule.
- **Before writing a word into that file, load the specs module's own authoring rules** — not just which file to open, but how it wants that file written. For `scrumia-specs`, that's `scrumia-brick` when `specs_root` is `specs/bricks/`, `scrumia-feature` otherwise — invoke it, or read the `SKILL.md` the harness resolves for it; this skill holds no path into another module ([ADR-0018](https://github.com/tibs245/scrumia/blob/main/docs/adr/0018-modules-reach-by-name.md)) — for `scrumia-feature`, §§ *Never put history in a spec* and *`business.md`'s boundary*: the must/must-not checklist that keeps a spec stating current truth rather than narrating how it got there. A different specs module without a documented authoring checklist degrades to "no authoring checklist documented — proceed on judgment" rather than silently skipping this bullet.
- Update it there, and the criteria where `acceptance_file` says if they move.
- In every case, add an entry to the file named by `changelog`, with the issue number. A contract that says `none` there asks for no entry.

Writing the spec first surfaces contradictions before they get encoded in code. That's where the cost is lowest.

**If the ticket also changes a shipped module**, that module's own changelog gets a line under its `[Unreleased]` heading — one line per change, in the words of someone deciding whether to take it, never the commit subject. A module whose entries are written only at release time is a module whose entries are reconstructed from the log, which is the practice the format refuses. This is a different file from the spec changelog above and answers to a different reader; if the composition ships no module of its own, there is nothing to do here.

If while writing the spec you discover a contradiction with another feature: stop, commit the spec changes you have — calling the role is a yield, and it is your spec edits that expose the contradiction — then comment on the issue and call on the business role. When the role cannot answer, ask the person. Do not decide a business rule yourself.

## Step 4 — Implement according to the app's module

**Before writing code, ask what governs the file you're about to touch.** Do not work it out from `.scrumia/config.yaml`, and do not recall it from another skill's prose:

```bash
scrumia-extends implement --path <the file you are about to edit>
```

It prints every directive the modules this project runs contribute to `implement`, for that file's app: name, type, whether it is `required`, one line of what it says, and the file to open. **Open every `required` row before writing code.** `optional` rows are offered — take the ones the change calls for.

An empty table is an answer, not a gap: no module the project runs speaks for that file, so the conventions of the neighbouring code apply.

For a file the project's app table does not match, the conventions of the neighbouring code apply, beside what the table above prints; where the composition names paths that are no app in `CLAUDE.md`, read what it states for them.

The order the table prints is the precedence: this project's own `.scrumia/extends.json` first, then the modules the app extends, then the project-wide ones — *specific beats generic, and a project override beats both*. What the table does **not** do is arbitrate: two rows whose prose contradicts each other are both printed, and a genuine conflict is a composition problem to escalate, not a judgment call to make silently. Inside a module, that module's own routing table and `section.json` globs still decide what else to open.

Whether an implementation module is plugged in or not: if a specs module is documented, cover each criterion the ticket owes, as `acceptance_file` and `ac_id_format` name them, with a test that can fail — and where the spec writes a criterion's test beside it, put the name of the real one; in every case, run the project's tests and linter.

**Which tests, and when, is stated once** in [`specs/bricks/constraint/test-levels-by-moment.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/test-levels-by-moment.md): inside the cycle you run the touched app's unit suite continuously, and at gate 1 — the pull request of Step 6, and again after every rebase — the unit tests of the features and code your diff touches and of what relies on them, in whichever app they are, plus only the integration tests your diff impacts. A test it cannot concern is left out; in doubt, it runs. No full integration suite and no end-to-end journey belongs to a ticket's gate. The per-level commands and the path-to-test mapping are the project's own, declared under the params of whichever module the app extends for its testing practice; the `implement` table above is what names that module, and a level you did not run is named with its reason in what you report.

Stay within the ticket's scope. What you notice in passing that exceeds it is not an extra line of diff: it becomes an undecided proposal where the specs module keeps them, or a ticket when it is technical debt knowingly left. A PR that overflows is hard to validate — and human validation is the system's bottleneck.

## Step 5 — Self-review

Reread your own diff before proposing it. Look for: an uncovered criterion, an ignored error case, a contract modified without its file, dead code, a secret, an out-of-scope file.

Fix what you find. What you can't fix here becomes an explicit note in the PR.

Commit those fixes before going further, per *Commit before you yield* above.

## Step 6 — Open the pull request, and have it reviewed there

The roles read the pull request and write their verdict on it, so it opens before them. In this order: find which roles the diff needs, open the pull request, have it read.

### Which roles the diff needs

**Do not spawn a role while the working tree is dirty** — spawning one is a yield, per *Commit before you yield* above. Check it:

```bash
git status --porcelain   # must print nothing before a role is spawned
```

`git diff <base>...HEAD` below reads committed history, so a role routed off it reviews the branch and nothing else. **`<base>` is whatever Step 2 resolved.** Step 6 reads the base Step 2 stored; it does not re-derive it. The rule is in [`specs/bricks/mechanism/sprint-branch.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/sprint-branch.md).

If a team module is plugged in, route the review by what your diff actually touches. List it first — `git diff <base>...HEAD --name-only` from the worktree — then apply gate 2's table ([`docs/adr/0005-validation-gates.md`](https://github.com/tibs245/scrumia/blob/main/docs/adr/0005-validation-gates.md)), in the specs module's own vocabulary from Step 1:

| What the diff touches | Required review |
|---|---|
| A small and obvious change, by the test below | your Step 5 self-review, already done |
| 1 app, no spec | your Step 5 self-review, already done |
| Code, an App spec | the tech role |
| A business feature under `specs_root` (any brick, in composed specs), or a `catalog` legal/compliance file | the tech role + the business role |
| ≥2 apps, or an interface contract, the file or section `catalog` names for it | the tech role, + the business role if business is at stake |

**A small and obvious change draws no role, even when it edits a spec.** All three must hold: the ticket is `scope/S` with `risk/low` or `risk/medium`; a rule, a spec or common practice already gives the right answer, so nobody would reasonably have done otherwise (a basic UX, security or technical fix); it changes nothing for the business. A business rule, its vocabulary, an amount or a legal commitment always draws `scrumia-business`, however small. You may ask for a review nobody requires, never decide alone to go without: in doubt on any of the three, the table applies. The rule is [`specs/bricks/mechanism/role-review.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/role-review.md)'s.

This is the same table `scrumia-review` applies at gate 2, deliberately: the two must never disagree about who owed this PR a review.

**Do not gate this on the `scope/*` label alone.** The label says which review to *expect*, and comparing the two is worth a line in the PR — but a wrong label is precisely the failure a review exists to catch, so it cannot by itself decide that no review runs. Where the diff's row asks for more than the label implied, and **only when the axis's own questions would have answered higher**, report that gap as a scoping signal — the questions and the reach-not-medium reading are in [`rules/gate-2-scoping-signal.md`](../../rules/gate-2-scoping-signal.md). The label reads a rule's reach; the exit grid reads the diff's paths. They disagree routinely and correctly — a specs-only diff whose rule nothing beyond its feature consumes is a correct `scope/M` that still draws a business reviewer — and calling that a mislabel fires on a whole class of correctly-labelled ticket.

**Where the signal is owed, comment it on the issue now, addressed to the manager** — the role that set the label and routes on it. Name the label the ticket carries, what the diff's row asked for, and which of the axis's questions would have answered higher:

```bash
gh issue comment <issue> --body "Scoping signal: label <label> — review routed <roles> — axis question <1|2|3> answers yes on <what>"
```

Now, not at PR time, and on the issue rather than in the PR body: the retrospective's trigger counts these gaps and a run that dies before `gh pr create` must still leave one behind — the same reason Step 0's deviation record lives there. The description of the pull request echoes it for a human reading the diff, and that echo is a copy.

**Apply the same role-consultation rule as refinement.** The condition is in [`rules/when-a-role-must-be-consulted.md`](../../rules/when-a-role-must-be-consulted.md). If the refinement recorded an answer on the ticket that still conditions the change, the execution references it rather than re-asking ([`execution-reuses-the-answer`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/consult-a-role.md), formerly AC-19). If the ticket's blocker is a question the execution meets first, the execution consults and records on the ticket — same condition, same reporting.

Apart from that small and obvious change, the table has no scope tier in it, `scope/XL` included: ADR-0015 sends an `XL` ticket back to scoping rather than into execution, and where Step 0's split was refused as genuinely indivisible so it executed anyway on the fallback model (`specs/bricks/feature/execution-policy.md`), its diff routes its review like every other diff's. No tier is left without a stated review, because no tier states one.

### Open it, as a draft while a role has to read it

Push the branch. If it already has an open pull request, from a run that stopped or a review that blocked, go on with that one and never open a second:

```bash
git push -u origin HEAD
gh pr list --head <branch> --state open --json number,isDraft,url
gh pr create --draft --base <base> --title "<type>(<scope>): <expected outcome>" --body-file <description>
```

- **No role is needed, no team module is plugged in, or the ticket carries `process/sprint-fast`**: leave `--draft` out. There is no review to wait for here, so go to Step 7.
- **A role has to read it**: the first line of the description is `Review awaited: scrumia-<role>`, with each role it waits for. It tells this draft from one a person keeps unfinished.
- **GitHub refuses a draft for this repository**: open it without `--draft`, with that same first line. The card stays at `in_progress`, and nothing merges it alone before the verdict.
- Any other refusal is a `gh` that fails: report it, do not go on without a pull request.

**`<base>` is what Step 2 resolved.** The rule is in
[`specs/bricks/mechanism/sprint-branch.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/sprint-branch.md) and the
materialisation in [`specs/bricks/mechanism/github-reference-and-close.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/github-reference-and-close.md); this step passes the base and lets
GitHub do the rest.

Same `<type>` vocabulary as the branch and the commits, same mandatory scope.

The description contains: what was done, the criterion-by-criterion mapping (each
acceptance identifier in `ac_id_format` → its test, if a specs module is documented),
the specs modified, and the label/diff gap recorded above, where there was one, the
comment on the issue being the record and this its copy. Step 7 adds what the reviews said.

**The description names the roles consulted during execution, their answers, and where the answer is recorded — or states that no role was needed and which condition did not apply.**

If Step 0 recorded a deviation, echo it here — kind, cell, what the policy chose, what ran, why — for a human reading the diff. The echo, not the record: the comment on the issue is what a later reader queries, and the PR body is a copy of it.

Then comment on the issue with the PR link. The card does not move yet: a draft is still work in progress.

### Have it read by the roles

Spawn the role by its agent type — `scrumia-teams:scrumia-tech`, `scrumia-teams:scrumia-business`. If the type does not resolve, the module that ships it was installed or updated without a restart since; say so rather than reviewing anyway, and fall back to a subprocess, prompt on stdin:

```bash
claude -p --agent scrumia-teams:scrumia-tech \
  --allowedTools "Read,Glob,Grep,Bash" < review-prompt.txt
```

Both run the actual role. [The roles' doc](https://github.com/tibs245/scrumia/blob/main/docs/agents.md) carries the restart rule and why the failure is silent.

**The role posts its own verdict, on the pull request.** You convene the review and are not its author. Give the role the number of the pull request, its branch and its base, and ask it to end with a comment (`gh pr comment <pr>`) that starts with these two lines:

```
Verdict: Approved | Reservations | Blocked — #<pr> — by scrumia-<role>
Commit: <the last commit it read, in full>
```

- `#<pr>` is the pull request, never the ticket: a verdict that names another number is read as absent.
- The commit is the one the role read, not the one it finds when it posts. It reads the head and the base (`gh pr view <pr> --json headRefOid,baseRefName`) before it starts and again before it posts. If the base has changed in between, it reads the change again.
- What it found follows, below the two lines.

Never write the verdict for the role, nor start a line of a comment of yours with the word "Verdict" and the name of a role: the gate would read it as the role's. If the role ran and posted nothing, ask it to post. The words and the attribution are in [`rules/role-verdict-format.md`](../../rules/role-verdict-format.md); the place and how it is read back are in [`rules/role-verdict-venue.md`](../../rules/role-verdict-venue.md).

**Blocked**: correct on the same branch, commit, push, and ask the role to read the same pull request again. It stays a draft until that role no longer blocks. If it was already ready, make it a draft again (`gh pr ready <pr> --undo`), put the line `Review awaited` back, and move the card back with `scrumia-board move <n> in_progress`.

**Reservations**: each one becomes an issue, or is settled now. A commit pushed after a verdict was read by nobody: ask the role to read again, or say in the description which commits came after, for the person who merges.

**If the role's agent type does not resolve**, or the role cannot be reached for any other reason, the review is `not_run`, and the description names the role, the cause and what ran in its place. A general agent handed the role's `.md` file is not that role, and the difference is measured: on one sprint's five PRs, self-applied reviews returned five approvals and two reservations where the actual roles returned one blocker and nine ([`review-not-run-as-the-role-says-so`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/feature/agent-team.md)). A fallback that reads as the real thing is worse than a fallback that names itself.

Without a team module plugged in, your self-review from step 5 is the only review before the human. Say so explicitly in the description: the reviewer must know what was checked and by whom.

## Step 7 — Mark it ready

Only when each review the change needs is done, or said not to have run with its cause, and none is Blocked. A role still blocking leaves the draft as it is: see *When you're blocked*.

1. Complete the description: the verdict of each role, in your own words with a link to its comment, the open reservations with their issues, and each review that did not run. Take out the line `Review awaited`.
2. Mark it ready, unless it already is, then move the card to the `in_review` step:

```bash
gh pr edit <pr> --body-file <description>
gh pr ready <pr>
scrumia-board move <n> in_review
```

A review that did not run does not hold the pull request back as a draft: it goes to a person, who merges knowing it.

If the move fails, continue anyway and say so in the final report: a dead column is not a blocked ticket.

## Step 8 — Stop

**You do not merge.** Final validation belongs to the human, unless everything [`specs/bricks/constraint/unattended-merge.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/unattended-merge.md) asks for holds together. The paths a project allows are in `autonomy.merge_without_person`, none by default. How to read them, the files of the change, the verdicts and the accounts that signed them, and the command that merges only what was read: `scrumia-review`, Step 6.

**You do not move the card to `done`.** The merge closes the ticket and GitHub moves its card ([the lifecycle](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/github-ticket-lifecycle.md)).

**You do not clean up the worktree.** The worktree is the calling agent's — the orchestrator
created it (or chose not to) and the orchestrator owns its lifecycle. This skill's contract
ends at the PR; the directory stays where it was until whoever handed the executor the
branch decides otherwise. Saying that here, again, because a reader following Step 8 looking
for `git worktree remove` would otherwise infer that the executor is the one to run it.

## When you're blocked

Commit what you have first: stopping hands the next move to a human, and a branch left in place with an uncommitted tree carries nothing. Then comment on the issue with: what you tried, what's blocking, and the options you see. Leave the branch in place. Do not open a half-done PR — an incomplete PR costs more to review than a clear comment. One already open stays a draft, and its description says what stops it.
