# What says how far a feature is?

- situation: You open a feature and wonder whether it can be handed to a developer. Does somebody choose its state in a list, or is it worked out from what is written?
- state: settled-by-person
- answer: five-computed-states
- impact: medium
- domain: product
- moment: design
- about: feature/studio-analysis.five-states
- settled: 2026-12-27
- by: tibs245
- said: Draft, Complet PO, Ready For Dev, Implemented, Obsoléte, Dette. C'est étroitement lié aux tickets du projet mais n'indique pas l'état de la tâche mais l'état de la feature.
- other-words: Who marks a specification as finished, a person or a count?
- other-words: Which levels of readiness does a requirement go through before and after delivery?
- other-words: Qui dit qu'une spécification est prête pour le développement ?
- other-words: Quels sont les niveaux d'avancement d'une fonctionnalité, du brouillon à la mise au rebut ?

## Why

- Each state names what is still to be done and by whom: the product side first, then the technical side.
- A state typed by hand grows old without anyone seeing it.

## Context

- The state of a ticket stays on the board. A feature lives longer than its tickets.

## Options

- `five-computed-states`: Draft, complete for the product, ready to build, implemented, obsolete, and a debt counted beside them.
  - for: Always true, and it says what the next step lacks.
  - against: Where it is built, whether it is held back and whether it goes still have to be written.
- `chosen-by-hand`: A state picked in a list for each feature.
  - for: Nothing to work out.
  - against: Nobody corrects it when the specs change.
- `maturity-scale`: A grade on a scale taken from a method.
  - for: Compares projects.
  - against: A grade does not say what to do next.
