---
name: scrumia-review
description: Reviews a ScrumIA PR by routing to the right reviewers according to what it touches. Use it to review an open PR, or before approving a merge.
---

# Review a PR

Route the review to the right agents according to what the PR actually touches, then synthesize for the human who decides.

Usage: `/scrumia-github-project:scrumia-review 17`

**No secret in a comment, even to point at one in the diff.** Before writing, replace a password, a key, a token or a customer's details by what it is, such as `<payment key>`, never by a part of it. Go on with the rest. In your report, say what you hid, where it was and that it has to be changed if others could read it, without its value ([the rule](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/no-secret-in-what-is-shared.md)).

A secret in the diff itself blocks the merge: it is already in the history of the branch.

## Step 1 — Measure the actual scope

```bash
gh pr view <n> --json title,body,files,headRefName
gh pr diff <n>
```

The scope that matters is the diff's, not the one announced in the issue. A `scope/S` ticket whose PR touches three apps is a badly scoped ticket: treat it according to what it does.

**If the PR's head branch is `sprint/<slug>` and the tickets merged into it carry
`process/sprint-fast`**, this is a sprint-level review — route to Step 1a
(*Sprint-level routing*), then continue at Step 3. The per-ticket routing in
Step 2 is the wrong tool here: a single reviewer's verdict on one ticket's diff
does not see the contradictions between two tickets, and a single verdict for
the whole sprint is the mode `specs/bricks/mechanism/sprint-fast.md`
defines. The base of `gh pr diff <n>` is the default branch, which is the right
read for the aggregate — every ticket PR is in the head branch's history.

### Step 1a — Sprint-level routing

For a sprint-level review, the reviewers are the **union** of gate 2's answers
over each ticket's own file set. Each ticket's PR is merged into the sprint
branch and still discoverable, so the routing table in Step 2 applies per
ticket and the reviewers are the union:

1. List the ticket PRs that merged into `sprint/<slug>`:

   ```bash
   gh pr list --state merged --base sprint/<slug> --json number,title,files
   ```
2. For each ticket PR, apply the Step 2 routing table to its file set and
   record the answer. A small and obvious ticket, by Step 2's test, draws no one; any other touching
   a business feature under `specs_root` (any brick, in composed specs) draws the
   business role; a ticket touching an interface contract draws business when
   business is at stake.
3. Take the union. One reviewer may answer multiple tickets; run them once.

The aggregate diff (`gh pr diff <n>` against the default branch) is also read
in this step, for what no per-ticket review could see — two tickets that each
make sense alone and contradict each other, a rule changed by one and consumed
by another, a style drift visible only across five diffs. One pass, both
readings. Findings from the per-ticket routing and the aggregate read both
land in Step 5's synthesis; the verdict itself is written once, on the sprint
PR, in the format `specs/bricks/feature/agent-team.md` defines. The carrier is the
sprint PR, not any ticket of the sprint — see
[`specs/bricks/data/github-role-verdict.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/data/github-role-verdict.md) for the venue
and the read.

**The gap becomes a reportable scoping signal only when the axis's own three questions — how many apps, does a rule consumed beyond one feature or app change, does an interface contract change — would have answered higher than the label carries.** The two grids disagree routinely and correctly, so a disagreement on its own reports nothing; calling every one of them a mislabel fires on a whole class of correctly-labelled ticket. The questions, the label conditions and the reach-not-medium reading of question 2 are in [`rules/gate-2-scoping-signal.md`](../../rules/gate-2-scoping-signal.md) — read it before deciding, not after.

**Where it is owed, record it on the issue, addressed to the manager** — the role that set the label and routes on it — before Step 5 rather than inside it:

```bash
gh issue comment <issue> --body "Scoping signal: label <label> — review routed <roles> — axis question <1|2|3> answers yes on <what>"
```

**`<issue>` is the ticket's number, not `<n>`.** You were invoked on a pull request; the ticket is the one its body closes, which the `gh pr view` above already fetched — read `Closes #<issue>` out of that body. The two are not interchangeable and substituting the PR number fails silently rather than loudly: GitHub numbers pull requests and issues in one sequence and treats a pull request as an issue, so `gh issue comment <pr>` posts onto the pull request and exits zero. That leaves an echo with no record behind it, which is the failure state the record exists to prevent. If the body carries no closing keyword, say so in the synthesis and record nothing rather than guessing a number.

Step 5's synthesis then echoes it, and that echo is a copy. The record has to outlive the review: Step 6 publishes with `gh pr comment`, and the retrospective's trigger counts these gaps by reading records against tickets, not pull-request threads. Same record/echo split `scrumia-ticket` applies at its own Step 6 — the two implementations of gate 2 must not disagree about this any more than about who owed the review.

Never trust a commit SHA a review brief or ticket names as the tip: run `git log --oneline origin/<branch>..HEAD` and `git status --short` in the worktree first. The brief's named commit, the worktree `HEAD` and `origin/<branch>` can all differ — reviewing the named SHA can reproduce findings the author already fixed, and reviewing without checking `origin` can let a verdict land on bytes the PR does not contain. Report an unpushed tip as a precondition on the verdict.

**If `gh` fails** — not authenticated: say so and point to `gh auth login`; the human runs it, this skill doesn't. Network or API error: retry once, then report and stop, don't loop on a flaky call. No repo or no remote: name the missing prerequisite (`.git`, a GitHub remote) and stop. If the PR's branch is checked out locally, fall back to a local diff against the base branch instead of `gh pr diff` — the review can still happen; publishing the synthesis (`gh pr comment`) and merging stay out of reach until `gh` is back.

## Step 2 — Route

**Read `CLAUDE.md`'s `## Specs contract` section first** — it names the specs module's own vocabulary (`specs_root`, `feature_index`, `global_index`, `acceptance_file`, `ac_id_format`, `changelog`, `catalog`; `docs/adr/0012-specs-contract.md`), used below to tell what kind of spec a PR touches. **If the section is absent** — no specs module documented, or `scrumia-init` not yet run — say so: *"no specs module documented — ask the human or proceed without spec updates"*, and route by the code-only rows.

| What the PR touches | Reviewers |
|---|---|
| A small and obvious change, by the test below | self-review only, already done at execution |
| 1 app, no spec | self-review only, already done at execution |
| Code, an App spec | `scrumia-tech` |
| A business feature under `specs_root` (any brick, in composed specs), or a `catalog` legal/compliance file | `scrumia-tech` + `scrumia-business` |
| ≥2 apps, or an interface contract, the file or section `catalog` names for it | `scrumia-tech` + `scrumia-business` if business is at stake |

**A small and obvious change draws no role, even when it edits a spec.** All three must hold: the ticket is `scope/S` with `risk/low` or `risk/medium`; a rule, a spec or common practice already gives the right answer, so nobody would reasonably have done otherwise (a basic UX, security or technical fix); it changes nothing for the business. A business rule, its vocabulary, an amount or a legal commitment always draws `scrumia-business`, however small. In doubt on any of the three, the table applies. The rule is [`specs/bricks/mechanism/role-review.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/role-review.md)'s.

Run the reviewers in parallel when there are two: they don't depend on each other, and their angles are deliberately different.

**Without a team module plugged in**, do the review yourself, following the same grid: the tech angle (architecture, contracts, failure scenarios) and, if a business spec is touched, the business angle (rules, vocabulary, compliance). Say so explicitly in the synthesis — the human must know this review had a single reviewer wearing two hats.

## Step 3 — Load the directives this project reviews against

```bash
scrumia-extends review --app <app>      # omit --app for a change outside every app
```

Every `required` row is a rule this project's composition says a change is judged
against; every `optional` row is a method offered. A finding cites the row it comes from —
the module and the file — so the author can go read it, and so a verdict is never this
skill's opinion about a module it does not own.

An empty table means the composition contributes nothing to a review here; judge on the
criteria below alone, and say so rather than inventing rules.

## Step 4 — Check what is not in the diff

These gaps are invisible to a reviewer who only looks at the code:

- A criterion, where `acceptance_file` says and named in `ac_id_format`, with no matching test, or whose spec names a test that does not exist
- An API contract changed without updating where `catalog` says it is written, or without updating the consumers
- A behavior changed with no entry in the file named by `changelog`, unless the contract says there is none
- A rule shared by several features changed for the need of one, with the others not read
- A spec modified without code, or the reverse, when the ticket asked for both
- A missing `Closes #<n>` in a PR into the default branch, once per ticket it delivers; one that is there in a PR into a `sprint/*` branch, which carries `Refs: #<n>` only
- A `gh search` command written into a spec, skill or script, not run against a negative control before approval — this failure mode returns full recall with exit 0, so eyeballing the rows proves nothing
- A restated rule sitting beside a citation of its source that duplicates the source's *trigger* or *obligation* rather than its *reason* — the test is whether the two copies could ever command different behavior, not whether the wording overlaps; a duplicated reason is allowed, since a citation with no inline summary degrades to nothing once the link can't be followed

## Step 5 — Synthesize

Deliver a synthesis, not a compilation. The human must be able to decide in one read:

- **The overall verdict**: mergeable, mergeable with reservations, or blocked
- **What blocks**, if anything: file, line, concrete failure scenario
- **The reservations** and the issues created for them
- **The disagreements between reviewers**, passed on as is, without merging them into an average opinion

**For a sprint-level review, the synthesis also names the union it routed from.**
List the ticket PRs whose file sets drew each reviewer — a reader two months
later needs to see which tickets put each role on the union, because the
verdict is one record for the whole sprint and the audit trail that reaches
it is the union's components. The synthesis carries the verdict in the same
`Verdict: … — #<sprint-pr> — by scrumia-*` format the per-ticket venue uses;
the ticket number in the format is **the sprint PR's number**, not any
ticket's, because the carrier names the artefact the verdict sits on
(`specs/bricks/data/github-role-verdict.md`).

**Name which role ran each verdict, or name the fallback.** When the agent type did not resolve — or any other condition of [`rules/when-a-role-must-be-consulted.md`](../../rules/when-a-role-must-be-consulted.md) § *Unreachable roles* applies — the synthesis says so and names what did run; a general agent handed the role's `.md` is reported as such, never as the role itself ([`review-names-what-ran`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/consult-a-role.md), formerly AC-20). This is the same rule the skill that opens the PR applies to its own description; the two must not disagree about who was asked and who answered.

When Business and Tech diverge, that is first-order information: it's exactly the case that calls for human arbitration. Don't smooth it over.

## Step 6 — Publish

Post the synthesis as a comment on the PR (`gh pr comment`). Blocking objections go into a GitHub review on the relevant lines, where they'll be read in the right place.

**For a sprint-level review, the role-signed verdict is posted by the role's
agent, not by this skill.** The verdict — `Verdict: … — #<sprint-pr> — by
scrumia-<role>` — is the gate-2 record for every ticket of the sprint, and the
carrier is a comment on the sprint PR. This skill posts the synthesis and any
blocking-objection review threads; the role's agent posts the verdict, in the
same way `scrumia-ticket` Step 6 has the role post its verdict on the
ticket's issue and not in the executor's report. The substitution path the
attribution clause closes is the one a verdict written by this skill would
reopen.

A reservation's ticket is not done at `gh issue create`: a bare `gh issue create` lands the issue with no board card at all, and `gh issue create --project "<title>"` lands one with no Status — either way `scrumia-board find <n>` must report `found: true` before the reservation counts as handled. Why a card is what makes an issue count as work is [`specs/bricks/feature/github-tracking.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/feature/github-tracking.md)'s, in its ticket lifecycle — a reservation is work, so it takes one. The part that is this skill's: a card with no Status is still invisible to a sprint prepared from `ready`, so finding the card is not the end of it. If the card is missing, add it (`gh project item-add`) before calling the reservation closed.

**Do not merge**, and do not approve the PR in the GitHub sense in the human's place: that would consume the only guarantee the system leaves them. The one way out is a change for which everything [`specs/bricks/constraint/unattended-merge.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/unattended-merge.md) asks for holds together: level, paths, CI and verdict. Reservations or a block always fall back to the human, whatever the setting says.

Only at the `autonomous` level is there something to check. Read the setting off the default branch, never off the change you are judging, and list every path its commits touch, not only what is left of them:

```bash
at=$(mktemp -d) && git show origin/<default>:.scrumia/config.yaml > "$at/config.yaml"
SCRUMIA_CONFIG="$at/config.yaml" scrumia-extends --settings <this module's key>
git log -c --no-renames --format= --name-only origin/<default>..<head of the PR> | sort -u
```

In the settings, read `autonomy`:

- `merge_without_person` holds `allow` and `never`, each a list of path patterns. Absent, or with nothing in `allow`: the human merges.
- Anything else in it, a misspelt `nevr` or a single word included: say that it is malformed, and the human merges.
- `auto_merge` is still there: say that it is no longer read, that `merge_without_person` replaces it, and lead to [what to write there](../../guides/what-may-merge-without-a-person.md). It allows nothing.
- The paths that wait without being written are in the rule. Check them too.
- `verdict_from` says which account may have signed the verdict: `another_account`, also when it is absent, or `any_account`. Any other value: say that it is malformed, and the human merges.

Then read who posted the verdict, never the name written in it:

```bash
gh pr view <pr> --json author --jq .author.login
gh issue view <n> --json comments --jq '.comments[] | select(.body | test("Verdict:.*by scrumia-")) | [.author.login, .body] | @tsv'
gh api repos/<owner>/<repo>/collaborators/<who posted it>/permission --jq .permission
```

- `admin` or `write`: this account belongs to the project. Anything else, an error included: it is no verdict, whatever `verdict_from` says, and the human merges.
- Without `any_account`, the account that opened the pull request cannot sign: the human merges.

If you do merge, move no card: the merge closes the tickets, and GitHub moves them.
