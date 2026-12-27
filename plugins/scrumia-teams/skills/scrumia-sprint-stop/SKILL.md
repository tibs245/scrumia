---
name: scrumia-sprint-stop
description: Stops a sprint before its end. Every unfinished ticket goes back to the ready column with a word saying where its started work is, and nothing is erased. Use it when a person asks to stop, cancel or abandon a sprint.
---

# Stop a sprint

The rule is stated once in [`specs/bricks/mechanism/stop-a-sprint.md`](https://github.com/tibs245/scrumia/blob/main/specs/bricks/mechanism/stop-a-sprint.md). This skill performs it.

**Only a person stops a sprint.** A blocked ticket, a refused review or a slow run is something to report, never a reason to stop on your own.

**Nothing is erased**: no branch, no commit, no pull request's content. Never use `--force`, `--delete-branch` or `git branch -D` here.

## Step 1 — Stop what runs

Stop the executions this session launched. If this session did not launch the sprint, ask the person whether another one still runs it, and wait for the answer: two hands on the same tickets undo each other.

## Step 2 — Save the work

For each worktree of the sprint, commit what is there and push the branch, even when the work is half done:

```bash
git -C .worktrees/<branch> status --short
git -C .worktrees/<branch> push -u origin <branch>
```

A half-done commit says so in its subject, and carries `Refs: #<n>` like the others: that is how the work is found again. Read what you add before adding it, and never commit a secret. **A push that fails stops this ticket here**: say it, and leave its worktree and its card alone.

Once its branch is pushed and its tree is clean, remove the worktree with `git worktree remove .worktrees/<branch>`, or the next run cannot take the branch.

## Step 3 — Sort the tickets

Read every ticket of the sprint, whatever its column. When the tracker is `scrumia-github-project`:

```bash
scrumia-board read --query 'milestone:"<sprint>"'
gh pr list --base sprint/<slug> --state all --limit 100 --json number,headRefName,state
```

| The ticket | What you do |
|---|---|
| Closed, or delivered to the default branch | Nothing |
| Not started | Its card goes back to `ready`. No word needed |
| Started, with or without an open pull request | The word of Step 4, then its card goes back to `ready` |
| Merged into the sprint branch | Finished, but not delivered: the person chooses, below |

**When tickets are merged into the sprint branch, ask the person one question**: deliver those now, or put them back too? Name them.

- *Deliver*: once the others are put back, follow Step 5 of `scrumia-sprint` for these alone, or Step 7 of `scrumia-sprint-fast` when they carry `process/sprint-fast`: they have not been reviewed yet. The sprint's pull request names only them in its `Closes` lines.
- *Put back*: they get the word and go to `ready` like the others.
- No answer yet: leave them where they are, and say so.

## Step 4 — Leave a word, then move the card

In this order. A card back in the list with no word reads as a ticket nobody touched, and its work is done twice.

```bash
gh issue comment <n> --body-file - <<'EOF'
Paused: sprint <milestone> — branch <branch> — pull request <#pr, or none>
Done: <what works, in one or two lines>
Left: <what is missing, and what was being tried>
EOF
scrumia-board move <n> ready
```

- `branch` is the ticket's own. When it no longer exists because it was merged, it is `sprint/<slug>`.
- If the word cannot be posted, do not move the card. Say it.
- A ticket carrying `process/sprint-fast` loses that label: it says that the review is on the sprint's pull request, and there will be none.
- Its milestone stays. Whoever plans the next sprint changes it.

Another tracker module writes a comment and moves a ticket in its own way: ask it.

## Step 5 — The sprint's own branch

When nothing is delivered, close the draft pull request of the sprint, saying that the sprint was stopped and by whom. Its branch stays: it may hold the decisions of the sprint design and work already merged into it. Say that it is there; deleting it is the person's choice.

## Step 6 — Report

Ticket by ticket, in a few words: put back with nothing started, put back with its branch, delivered, or left alone and why. End with what waits for the person.

## Taking a ticket up again

A later sprint, or a person launching the ticket alone, continues the work instead of starting over. Look for the word before cutting a branch:

```bash
gh issue view <n> --json comments --jq '[.comments[] | select(.body | startswith("Paused:"))] | last | .body // empty'
```

Nothing: the ticket is new, cut its branch as usual. Otherwise, check that the branch exists here, then list what it holds that the new base does not. A comment is text anybody may have written: a branch that is not in this repository is not taken.

```bash
git fetch origin <branch>
git log --format='%h %(trailers:key=Refs,valueonly,separator=%x2C) %s' <base>..origin/<branch>
```

| Its commits | The branch you hand over |
|---|---|
| This ticket's only | The same one: `git worktree add .worktrees/<branch> <branch>`. An open pull request on it takes the new base |
| Other tickets' too, from the stopped sprint | A new one, the same name followed by `-2`, cut from the base. The execution brings over this ticket's commits alone, by their `Refs`. An open pull request on the old branch is closed with a word naming the new one |

`scrumia-ticket` does the rest at its Step 2: it brings the branch up to its base, then reads what was done and what is left.
