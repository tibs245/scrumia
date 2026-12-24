# ADR-0028 — Proposals live beside the specs, declined ones included

**Status**: proposed — 2026-12-24, tried on the `scrumia-2027` branch
**Amends**: [0008](0008-state-lives-in-github.md) — see *What this changes in 0008*

## Context

Agents add things nobody asked for. Sometimes the ticket needs them, sometimes they are a good idea for later, sometimes they were already refused. Nothing in ScrumIA keeps the difference: a refused or postponed idea has no place, so it is studied again, built unasked, or lost. `scrumia-brainstorm` and `scrumia-split` leave nothing behind for an idea that is not taken.

## Decision

**A proposal is a change to the specs, written as the sentences they would hold, in `specs/proposals/`.** It carries a state (`undecided`, `next`, `later`, `declined`), a reason, and what a person still has to answer. The rules are `specs/bricks/feature/evolution-proposals.md`; the skill is `scrumia-proposal`.

- **Approving** writes it into the specs on the branch of the sprint that takes it, deletes it, and gives the tickets. The main branch keeps describing what is built.
- **Declined and postponed ones stay in the folder.** Git history keeps a deleted file, but nobody searches it before having the same idea.
- **An agent building a brick sees only that a proposal exists, its state and its reason**, under words that say not to build it.

### What this changes in 0008

0008 says nothing in the repository describes a state that moves. A proposal's state is a decision, not progress: it changes when a person decides, once or twice in its life, and it is about the content beside it. What needs doing, who does it and how far it is stay on the board, and a proposal says none of that. Once approved it is no longer in the repository at all.

## Consequences

**What we gain**: an idea is compared with what was already decided; a roadmap starts from written changes; most of a ticket exists before the sprint.

**What we accept**

- The line drawn through 0008 is thin. A proposal that starts saying "in progress" has crossed it.
- A folder nobody tends fills up. Nothing removes an old undecided proposal on its own.
- A proposal goes stale when the sentence it rewords changes. It is detected and has to be written again.
- The tool fills what the specs know. Files touched, size, risk and order against other proposals remain a person's work, and how much of a ticket that leaves was not measured.
- That agents do write proposals instead of building unasked is an expectation, not a result.

## Rejected alternatives

- **Issues with a label.** They keep the discussion but not the change: the specs sentence has to be written again, and nothing tells that it no longer fits. An issue is where a proposal is discussed.
- **Versions of the specs (`v2/`, feature flags in the text).** A reader has to know which version they are in, and an agent builds the wrong one.
- **Deleting declined ones.** See above: found by nobody.
