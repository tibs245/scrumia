---
name: scrumia-status
description: Takes stock of a ScrumIA project — GitHub board state, features and their health, gaps between specs and code. Use it to know where the project stands, what's blocking, and what deserves attention.
---

# Project status

A view computed on demand. Nothing is written to disk: a persisted state diverges, a computed state cannot lie.

## What you read

1. `.scrumia/config.yaml` — if absent, say to run `/scrumia-core:scrumia-init` and stop.
2. The board, primary source — read it through the tool, never by composing `gh project` calls yourself:

   ```bash
   scrumia-board read
   ```

   It returns the items grouped by status, without what is done. Each item carries its type (`Issue` or `PullRequest`), so one read covers tickets and open PRs together. Scope it further when the question is narrower — `--milestone "Sprint 12"` for one sprint, on `scrumia-board ready` too for what's ready to start.

   Items labelled `discussion` come back under `discussions`, out of `columns`: an issue holding something unresolved is not work waiting to be started, and counting it as one is how a backlog stops being readable. Report them as a count, in one line, and never in **Ready to go** or **Points of attention** — a discussion with no acceptance criterion and no movement is not a finding. The subtraction is the board read's, so the same one applies here and to the next-step reading (`specs/bricks/data/github-labels.md`); the fallback in 3 is the one path where it is yours to apply.

   **Check two fields before you report anything.** `truncated: true` means you are looking at part of the board, not the board — narrow the query rather than raising the limit, or say the count is partial. `filter_suspect: true` means the query matched nothing while the board is not empty: an unknown column, a milestone that doesn't exist, or a typo all look identical to a genuinely empty result. Reporting "nothing in progress" off a suspect filter is the one failure this skill must never produce. Why these guards exist: [`references/projects-v2.md`](${CLAUDE_SKILL_DIR}/references/projects-v2.md).
   **What was not merged is set apart.** `closed_without_pr` holds the tickets closed as not planned or as duplicates, wherever their card is, and those closed whose card is not in `Done`. Among the second, one with `state_reason: "COMPLETED"` was probably merged and its card left behind: GitHub's automation missed it or is off. Say so, with what `scrumia-board doctor` answers under `automation`. Move no card here, unless a sprint has just merged: see *The check after a sprint*.
3. Fallback, when `project_number` is missing from this module's settings, `scrumia-board` errors, or `gh` lacks the `project` scope: `gh issue list --state open --json number,title,labels,assignees,createdAt` and `gh pr list --json number,title,isDraft,reviewDecision,headRefName`. Nothing subtracts `discussion` for you on this path — the board read is what does it — so read the `labels` field and set those issues aside yourself, and say in the report that you did: a subtraction applied by hand is one a reader cannot tell from one that was forgotten. Say explicitly too that it reflects issue/PR state, not the board's actual columns, whenever this path is taken. `scrumia-board doctor` names which of the three is missing.
4. If `CLAUDE.md` carries a `## Specs contract` section (`docs/adr/0012-specs-contract.md`), the list of features named by `global_index`, a file to read or a command to run — **the list only**. Without that key, or when the command is not installed, list the files `feature_index` names under `specs_root` without opening them all. Only go down into a feature if a signal demands it. **If the section is absent** — no specs module documented, or `scrumia-init` not yet run — say so: *"no specs module documented — ask the human or proceed without spec updates"*, and skip this source; the board alone still gives a status.

**If `gh` fails** — not authenticated: say so and point to `gh auth login`; the human runs it, this skill doesn't. Network or API error: retry once, then report and stop, don't loop on a flaky call. No repo or no remote: name the missing prerequisite (`.git`, a GitHub remote) and stop. Any of these takes the board out of reach — fall back to local git (`git log`, `git status`, `git branch -vv`) and mark the report as local state, not the board's: a status flagged partial beats one that's confidently wrong.

Board columns map directly to the sections below: `To dev` / `In progress` / `In review` tickets and open PRs feed **In progress**; `Ready for dev` feeds **Ready to go**. `Backlog` and `Done` don't get enumerated — they only surface if something in them triggers a point of attention.

## What the project measures itself against

```bash
scrumia-extends audit
```

The `audit` register is where the installed modules contribute the methods for measuring
an existing codebase against the rules it claims to follow — a SOLID audit, a TDD audit, a
design audit. They are `optional` by nature: this skill takes stock, and reaches for one
when the gap it is describing is that module's to measure. Name the ones it did not run,
so "nothing found" is never mistaken for "nothing looked".

## What you report

Short. Three blocks, in this order.

### In progress

The open PRs and the assigned tickets. For each PR: how long it's been there, and what it's waiting for (agent review, human validation, CI). On a ticket's draft, or where the description starts with `Review awaited`, read the verdicts of the roles in its comments. None from a role it waits for: that review has not run, and the run that opened it may have died. The last one of a role is Blocked: say that it is blocked, and by whom. A PR waiting on the human for more than two days is a point to flag, not a table row.

### Ready to go

The tickets with no blocker, with their `scope/*` and `risk/*` labels. Flag the ones with no scope label — they haven't been refined and won't enter a sprint. Flag the ones with a scope but no risk: they will execute on an assumed risk level, which is a decision nobody made.

For an epic, report GitHub's own count rather than recounting its children: `scrumia-board epic <n>` returns `progress: {completed, total, percentCompleted}`.

### Points of attention

Only what deserves an action. Look for:

- Open bugs, by feature: `scrumia-board bugs` counts them. Name the features that have the most, with their number, and the tickets under `unnamed`, which count for no feature until someone says which. `truncated: true` means the count is partial
- Tickets open for a long time with no movement
- Tickets with no acceptance criterion
- An epic whose children are all closed while the epic itself stays open
- Tickets in the current milestone that no longer fit the sprint's remaining time
- Active tickets naming a feature the specs do not have, or one marked `draft` where the specs carry a status
- Where the contract names a `changelog` file: one that stayed silent while the feature has recent commits
- Where the specs separate business and app features: an app feature with no business parent and no justification
- PRs waiting for human validation

If there's nothing to flag, say so in one sentence. Don't invent a concern to fill the section.

## The check after a sprint

Once a sprint has merged into the default branch, read every one of its tickets and put right what GitHub's automation missed ([the rule](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/github-ticket-lifecycle.md)). Do it when you are asked for it, and whenever a status finds a sprint merged since the last one. Done twice, it changes nothing the second time.

```bash
gh pr list --state merged --base <default> --limit 100 --json number,headRefName,mergedAt,body \
  --jq '[.[] | select(.headRefName | startswith("sprint/"))] | max_by(.mergedAt)'
gh issue list --milestone "<sprint>" --state all --limit 200 --json number,title,state,stateReason
scrumia-board read --query 'milestone:"<sprint>"'
```

A ticket is delivered when a pull request of the sprint did its work and is merged: named by a `Closes` in the sprint's pull request, or by the ticket's own one into the sprint branch.

| The ticket | What you do |
|---|---|
| Delivered, closed, in `Done` | Nothing |
| Delivered, closed, card elsewhere | `scrumia-board move <n> done` |
| Delivered, still open | `gh issue close <n> --comment "Delivered by #<pr>"`, then its card to `done` if the automation leaves it. Say that the pull request had no `Closes` for it. This is the one case where a skill closes a ticket: GitHub closes the others |
| Closed as not planned or as a duplicate | Nothing, whatever its column: the board read sets it apart |
| In `Done`, and nothing delivered it | Open: move it to the step it is really at, `ready` when no work started. Closed as completed: reopen it first, unless the ticket says how it was done |
| In doubt | Leave it and name it |

Report what you changed, ticket by ticket, or that nothing had to be. Where a card was missed, run `scrumia-board doctor` and pass on where to turn the automation on. This is the only time a skill uses the step `done`.

## What you don't do

- No file written. No report, no snapshot.
- No exhaustive enumeration of the backlog: the user has GitHub for that. You bring the reading, not the list.
- No spontaneous fixing. You flag, the user decides. The one exception is the check after a sprint, above: it records what already happened.
