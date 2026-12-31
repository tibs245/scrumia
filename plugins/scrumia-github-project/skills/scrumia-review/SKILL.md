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

**Where it is owed, record it on the issue, addressed to the manager** — the role that set the label and routes on it — before Step 5 rather than inside it. Write it as *The record* in [`rules/gate-2-scoping-signal.md`](../../rules/gate-2-scoping-signal.md) says: its first line is fixed, and the ticket is read first, so that the signal its execution or an earlier review already wrote is not written twice.

**`<issue>` is the ticket's number, not `<n>`.** You were invoked on a pull request; the ticket is the one its body closes, which the `gh pr view` above already fetched — read `Closes #<issue>` out of that body, or `Refs: #<issue>` when its base is a `sprint/*` branch. The two are not interchangeable and substituting the PR number fails silently rather than loudly: GitHub numbers pull requests and issues in one sequence and treats a pull request as an issue, so `gh issue comment <pr>` posts onto the pull request and exits zero. That leaves an echo with no record behind it, which is the failure state the record exists to prevent. If the body names no ticket that way, say so in the synthesis and record nothing rather than guessing a number.

Step 5's synthesis then echoes it, and that echo is a copy. The record has to outlive the review: Step 6 publishes with `gh pr comment`, and the retrospective's trigger counts these gaps by reading records against tickets, not pull-request threads. Same record/echo split `scrumia-ticket` applies at its own Step 6 — the two implementations of gate 2 must not disagree about this any more than about who owed the review.

Never trust a commit SHA a review brief or ticket names as the tip: run `git log --oneline origin/<branch>..HEAD` and `git status --short` in the worktree first. The brief's named commit, the worktree `HEAD` and `origin/<branch>` can all differ — reviewing the named SHA can reproduce findings the author already fixed, and reviewing without checking `origin` can let a verdict land on bytes the PR does not contain. Report an unpushed tip as a precondition on the verdict. The commit a verdict names is the one its role read, and it lets a change merge alone only while it is still the head of the pull request.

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
it is the union's components. The role's verdict carries **the sprint PR's number**, not any
ticket's, because it names the artefact it sits on
(`specs/bricks/data/github-role-verdict.md`).

**Say each verdict in your own words, with a link to the role's comment.** The synthesis is a comment on the same pull request: a line that starts with the word "Verdict" and names a role would be read as one more verdict from it.

**Name which role ran each verdict, or name the fallback.** When the agent type did not resolve — or any other condition of [`rules/when-a-role-must-be-consulted.md`](../../rules/when-a-role-must-be-consulted.md) § *Unreachable roles* applies — the synthesis says so and names what did run; a general agent handed the role's `.md` is reported as such, never as the role itself ([`review-names-what-ran`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/consult-a-role.md), formerly AC-20). This is the same rule the skill that opens the PR applies to its own description; the two must not disagree about who was asked and who answered.

When Business and Tech diverge, that is first-order information: it's exactly the case that calls for human arbitration. Don't smooth it over.

## Step 6 — Publish

Post the synthesis as a comment on the PR (`gh pr comment`). Blocking objections go into a GitHub review on the relevant lines, where they'll be read in the right place.

**The verdict is posted by the role's agent on the pull request it read, not by this
skill**, in the two lines of [`rules/role-verdict-format.md`](../../rules/role-verdict-format.md):
the word, the number of that pull request and the role, then the commit it read. Ask
each role for it as `scrumia-ticket` Step 6 does. On a sprint-level review it is one
comment on the sprint PR, the gate-2 record of every ticket of the sprint. A verdict
written by this skill would reopen the substitution the attribution closes.

Then put the pull request where the reviews leave it. The ticket is the `<issue>` of Step 1a:

- **One is Blocked**: `gh pr ready <n> --undo` if it was ready, and `scrumia-board move <issue> in_progress`. If it was ready, or already carried the line, its description starts with `Review awaited: scrumia-<role>`, which is all there is where GitHub refuses drafts. Never write it on a sprint's own, nor on a draft that did not carry it.
- **None is Blocked, and its description starts with `Review awaited`**: finish as `scrumia-ticket` Step 7 says. Leave any other draft as it is, and a sprint's own whatever its description says: its author, or its sprint, keeps it so on purpose.

A reservation's ticket is not done at `gh issue create`: a bare `gh issue create` lands the issue with no board card at all, and `gh issue create --project "<title>"` lands one with no Status — either way `scrumia-board find <n>` must report `found: true` before the reservation counts as handled. Why a card is what makes an issue count as work is [`specs/bricks/feature/github-tracking.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/feature/github-tracking.md)'s, in its ticket lifecycle — a reservation is work, so it takes one. The part that is this skill's: a card with no Status is still invisible to a sprint prepared from `ready`, so finding the card is not the end of it. If the card is missing, add it (`gh project item-add`) before calling the reservation closed.

**Do not merge**, and do not approve the PR in the GitHub sense in the human's place: that would consume the only guarantee the system leaves them. The one way out is a change for which everything [`specs/bricks/constraint/unattended-merge.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/constraint/unattended-merge.md) asks for holds together: level, paths, CI and verdict. Reservations or a block always fall back to the human, whatever the setting says.

Only at the `autonomous` level is there something to check, and never on the own pull request of a `sprint-fast` sprint, which always waits for the human. Take the head of the pull request first, and check that one commit all along. The block also reads the verdicts:

```bash
gh pr view <pr> --json number,author,isDraft,baseRefName,headRefOid,comments --jq '
  "head \(.headRefOid)", "base \(.baseRefName)", "draft \(.isDraft)", "opened by \(.author.login)",
  (.number as $pr | .headRefOid as $head | .comments | sort_by(.createdAt)[] | . as $comment
   | [.body | split("\n")[] | sub("[ \r]+$"; "")] as $lines
   | range($lines | length) as $at | $lines[$at]
   | select(test("^[^a-z0-9>]*verdict[^a-z].*scrumia-"; "i"))
   | [$comment.createdAt, $comment.author.login,
      "scrumia-" + (capture("scrumia-(?<role>[a-z0-9-]*)"; "i").role | ascii_downcase),
      if $comment.includesCreatedEdit then "edited since it was posted"
      elif $at > 0 or (test("^Verdict: (Approved|Reservations|Blocked) — #\($pr) — by scrumia-[a-z0-9-]+$") | not)
      then "not in the format of a verdict on this pull request"
      elif $lines[1] == "Commit: \($head)" then "\(split(" ")[1]), this commit"
      else "\(split(" ")[1]), another commit" end]
   | join(" | "))'
```

Read the setting off the default branch, never off the change you are judging, and list every path its commits touch, not only what is left of them. The last command compares the base with what the merge would give, so what a merge inside the branch undoes is there too. If the block says it cannot list the files, or prints an error or a warning, the human merges:

```bash
git fetch origin <default> <base> "pull/<pr>/head"
at=$(mktemp -d) && git show origin/<default>:.scrumia/config.yaml > "$at/config.yaml"
SCRUMIA_CONFIG="$at/config.yaml" scrumia-extends --settings <this module's key>
{ git -c core.quotePath=false log -c --no-renames --format= --name-only origin/<base>..<head> &&
  tree=$(git merge-tree --write-tree origin/<base> <head>) &&
  git -c core.quotePath=false diff --no-renames --name-only origin/<base> "$tree" ||
  echo "THE FILES CANNOT BE LISTED"; } | sort -u
```

In the settings, read `autonomy`:

- `merge_without_person` holds `allow` and `never`, each a list of path patterns. Absent, or with nothing in `allow`: the human merges.
- Anything else in it, a misspelt `nevr` or a single word included: say that it is malformed, and the human merges.
- `auto_merge` is still there: say that it is no longer read, that `merge_without_person` replaces it, and lead to [what to write there](../../guides/what-may-merge-without-a-person.md). It allows nothing.
- The paths that wait without being written are in the rule. Check them too.
- `verdict_from` says which account may have signed the verdict: `another_account`, also when it is absent, or `any_account`. Any other value: say that it is malformed, and the human merges.

A draft is not merged: a review is awaited, or blocks.

Each line of verdict gives when, the account that posted it, the role it signs for and what it says. The account is GitHub's, whatever the signature says. Ask what each may do:

```bash
gh api repos/<owner>/<repo>/collaborators/<account>/permission --jq .permission
```

1. Leave out every line whose account is not `admin` or `write`, an error included: it is no verdict, whatever `verdict_from` says.
2. Keep the last line of each role. Never go back to an earlier one because the last is unusable.
3. A role whose last line is anything but `Approved`, needed or not: the human merges. A block holds even when its account could not have signed an approval.
4. Each role the diff needs by Step 2's table, and one at least, has to say `Approved, this commit`. A role with no line has not read the change: `not_run`, and the human merges.
5. Without `any_account`, the account that opened the pull request cannot have signed any of these: the human merges.

Then what a commit does not show, and the checks:

```bash
gh api "repos/<owner>/<repo>/issues/<pr>/timeline" --paginate \
  --jq '.[] | select(.event == "base_ref_changed" or .event == "automatic_base_change_succeeded") | .created_at'
gh pr checks <pr>
```

- The pull request was made to target another branch after one of these verdicts: it was read against something else, and the human merges.
- `gh pr checks` exits with anything but 0, for a check that fails, one still running or none at all: do not merge.

**Say why it waits.** Name what is missing: a commit added since the verdict, a role that has not read it, an account that may not sign. With no verdict on the pull request, look on the ticket (`gh issue view <issue> --json comments`): one written there, as they were before, opens no merge any more. Say so, and that the role has to read the change again, or a person merges.

When everything holds, merge the commit you checked and nothing else, with the merge method the project uses:

```bash
gh pr merge <pr> --match-head-commit <head> --merge   # or --squash, or --rebase
```

GitHub refuses when another commit came in between: start this check again from its first command. Never `--auto`, which merges later what nobody checked, nor `--admin`, which goes past what the repository asks for.

If you do merge, move no card: the merge closes the tickets, and GitHub moves them.
