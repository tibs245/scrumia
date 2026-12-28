# When does the pull request of a sprint open?

- situation: Five tickets are being built at the same time. Can you already open one page on GitHub that shows the whole batch, or does that page appear only when all five are finished?
- state: settled-by-person
- answer: draft-at-design
- impact: medium
- domain: process
- moment: development
- about: mechanism/sprint-design.the-rest-is-the-draft-pr
- about: mechanism/github-sprint-pull-request.opened-as-a-draft-at-design
- about: mechanism/sprint-fast.checked-again-after-the-squash
- settled: 2026-12-26
- said: Chosen in the studio: As a draft, right after the design; it is marked ready once everything is merged and checked.
- other-words: Should the combined review for a batch of tasks be created early as a draft?
- other-words: Is it better to wait until every task is merged before creating the batch summary?
- other-words: Faut-il créer la demande de fusion groupée dès le début, en brouillon ?
- other-words: Attendre la fin de toutes les tâches avant d'ouvrir la vue d'ensemble, est-ce préférable ?

## Why

- Its body carries the order of the tickets, which whoever takes a ticket needs to read from the start.
- A draft cannot be merged by mistake.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- The normal sprint opens a draft right after the design commit. The fast sprint says its pull request opens after the last checks.

## Options

- `draft-at-design`: As a draft, right after the design; it is marked ready once everything is merged and checked.
  - for: One place to read the sprint's order while it runs.
  - for: The same rule for both kinds of sprint.
  - against: A draft stays open for the whole sprint.
- `once-checked`: Only when the tickets are merged and the checks have passed.
  - for: What opens is ready to be read.
  - against: The order of the sprint has to live somewhere else meanwhile.
- `each-its-own`: A draft for a normal sprint, at the end for a fast one.
  - for: Nothing to change in how either works today.
  - against: Two rules to know, and the shared bricks must say which applies.
