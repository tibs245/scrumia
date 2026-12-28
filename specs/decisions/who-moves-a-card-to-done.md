# Who moves a card to `Done` when the work is merged?

- situation: You merge a finished piece of work. On the board, its card still says it is waiting for review: does something move it, or do you have to?
- state: settled-by-person
- answer: the-platform
- impact: medium
- domain: process
- moment: development
- about: mechanism/github-ticket-lifecycle.moved-by-the-platform
- about: mechanism/github-ticket-lifecycle.checked-after-each-sprint
- about: mechanism/github-ticket-lifecycle.to-done
- about: mechanism/github-ticket-lifecycle.to-done-with-the-sprint
- settled: 2026-12-27
- by: tibs245
- said: GitHub project automation if possible with annotation on Commit and PR => Closes XXXX. And agent check and updates all tickets after each sprint
- other-words: After a pull is accepted, does the board column change without anyone touching it?
- other-words: Is there an automation that shifts the item to a finished column once code lands?
- other-words: Une fois le code fusionné, la carte passe-t-elle seule dans la colonne terminée ?
- other-words: Faut-il déplacer manuellement la tâche achevée sur le tableau après validation ?

## Why

- It works for merges made by hand too, with no code here. An automation that is off says nothing, so an agent checks every ticket after each sprint.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- The lifecycle has a step `done`, and says in the same breath that no skill performs it.

## Options

- `the-step-that-merges`: The skill that sees the merge moves it.
  - for: The same behaviour on GitHub and on a local tracker.
  - against: A merge made by hand on the site is only noticed at the next reading.
- `the-platform`: A GitHub project automation moves it.
  - for: Works for merges made by hand too, with no code here.
  - against: To be set up in every project, and nothing equivalent without GitHub.
- `nobody`: A person moves it.
  - for: Nothing to build.
  - against: It is forgotten, and the board drifts away from the truth.
