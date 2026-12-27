---
name: scrumia-proposal
description: Decides what to do with something the ticket did not ask for, and keeps ideas as proposals tied to the specs — undecided, next version, later, declined. Use it before adding anything unplanned, when an idea comes up, to browse what was already thought of, and to approve a proposal when a sprint takes it.
---

# Proposals

A **proposal** is a change to the specs nobody has taken yet, with what was decided about it and why. It lives in `specs/proposals/<name>.md`. Nothing in it is a rule: **do not build it.**

No `specs/bricks` directory in this project? Then there is nowhere to keep one: apply the questions below, and wherever they say "write a proposal", open an issue the way the tracker module does.

## You are about to add something nobody asked for

Take the first line that applies.

| Situation | What to do |
|---|---|
| `scrumia-spec decisions <the idea>` gives a declined or postponed proposal, or a decision whose reasons still hold | Do not build it |
| A criterion of the ticket cannot be met without it | Build it, and say so in the pull request |
| Leaving it out leaks data, loses data or stops the service | Stop and ask the person |
| The project's rules already require it | It is not an addition: apply them |
| You knowingly leave something worse than it should be | Open a technical debt ticket that says what will force it to be repaid |
| Anything else | Write an undecided proposal, and carry on with the ticket |

## Writing one

```markdown
# Protect two processes writing at the same time

- state: undecided
- reason: A known limit: two windows on one project can lose a question.
- question: Has it been seen in use?
- other-words: What if two windows save at the same time?
- other-words: Deux fenêtres ouvertes sur un même projet peuvent-elles perdre une réponse ?

## Changes

- change `constraint/one-write-queue.one-process`: Two processes are both kept: the second waits.
- add `constraint/one-write-queue.both-kept` in Criteria (limit): Given two processes, when both write, then both writes are there.
```

- Write the sentences the specs would hold, not an intention: they become the tickets.
- Also available: `` create `mechanism/lock`: Its title ``, `` use `feature/inbox` -> mechanism/lock (what = "…") ``, `` remove `brick.fact` ``. `- touches: feature/inbox` names a brick it concerns without rewording it, such as the one a question is about; `- touches: features/business/<name>`, a feature still in the per-feature format.
- `other-words`: two to four lines, each saying the same idea as somebody who never read this file would, in the languages of the project. They are how it is found when it comes back.
- A `question` is what only the person can answer. It blocks approval.
- Submit it: `scrumia-spec submit proposal <name> <file>`. It shows first what is nearest: ideas and decisions, declined ones included, then rules, journeys and ADRs. One of them says it already: stop there. Otherwise submit again with `--seen <names>`.
- Then `scrumia-spec stamp <name>` records which wording it was written against, and `scrumia-spec check`.

## Browsing and deciding

- Looking for ideas, or scoping one: `scrumia-spec proposals` reads them all, declined ones included.
- `scrumia-spec decide <name> <undecided|next|later|declined> <reason>`. **The decision is the person's.** Never decline, postpone or approve on your own judgment.
- A declined proposal stays in the folder. Deleting it is how the same idea gets studied again.

## Approving, when a sprint takes it

**Only a person approves.** Say what the proposal changes and what you think of it, ask, and
wait. A sprint that takes it, a role that finds it good, or a wide autonomy is not their yes.
In the studio, their click is one.

On the sprint's branch, once they have said so:

1. `scrumia-spec proposal <name>` says what still blocks it.
2. `scrumia-spec approve <name> --said "<their words>"` writes its changes into the bricks, deletes the proposal, and prints the tickets, which carry those words. Never write words they did not say.
3. Complete each ticket by hand (code files, size, risk, order against others), then create them the way the tracker module does.
4. Commit the bricks and the deletion together. The tickets say how to find the proposal again in git.

Do not approve on the main branch ahead of the work: it would describe something that is not built.
