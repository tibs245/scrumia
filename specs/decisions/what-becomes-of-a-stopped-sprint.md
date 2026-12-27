# What becomes of the unfinished tickets when a sprint is stopped?

- situation: A person stops a sprint halfway, with two tickets started. Their cards say in progress, and their work sits on branches.
- state: settled-by-person
- answer: back-in-the-list
- impact: medium
- domain: process
- moment: development
- about: mechanism/stop-a-sprint.unfinished-goes-back
- settled: 2026-12-27
- by: tibs245
- said: Remettre à faire
- other-words: What happens to started work when a sprint is cancelled?
- other-words: Where do I find the work of an abandoned ticket?
- other-words: Que deviennent les tickets d'un sprint abandonné ?
- other-words: Est-ce que je perds le travail commencé si j'arrête un sprint ?

## Why

- The board says what is true: nobody works on these tickets any more. A word on each one says where its started work is, so nothing is lost.

## Context

- The person chose what becomes of the unfinished tickets. The agent chose the rest: tickets already merged into the sprint branch are asked about apart, and a later sprint continues the started work.

## Options

- `back-in-the-list`: They go back to the list, with a word saying where the started work is.
  - for: Anybody can take them again, and the board is right.
  - against: The started work gets older while the ticket waits.
- `left-in-place`: They stay in progress, and somebody sorts them later.
  - for: Nothing to do when stopping.
  - against: The board shows work that nobody does, and nobody may come to sort it.
