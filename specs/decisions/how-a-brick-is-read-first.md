# How are the rules of a feature read first?

- situation: You open a feature that holds twenty-eight rules. Do you read them brick by brick, or type by type?
- state: settled-by-person
- answer: ordered-lists
- impact: medium
- domain: ux
- moment: design
- about: feature/studio-map.lists-in-order
- about: feature/studio-map.origin
- about: feature/studio-map.length
- settled: 2026-12-25
- said: il faut que ce soit en liste et par ordre. Règle, Contrainte, Contrat (Données ?), Critère d'acceptance. Et l'origine si elle est custom ou si elle vient d'une plugins
- other-words: Should the requirements of one page be grouped by kind or listed piece by piece?
- other-words: Is it clearer to see each shared block as its own card, or sorted into lists by type?
- other-words: Vaut-il mieux lister les règles par type, dans le même ordre, ou par bloc partagé ?
- other-words: Comment présenter les exigences d'une fonctionnalité pour qu'on les retrouve toujours au même endroit ?

## Why

- The same order on every page: a reader knows where to look before reading.

## Context

- One card per brick mixed the types, and its place changed from one feature to the next.

## Options

- `ordered-lists`: One list per type, always in the same order, a sentence per line, its origin at the end.
  - for: Read from top to bottom, and found again at the same place.
  - against: The rules of one shared brick are no longer side by side.
- `one-card-per-brick`: One card for each brick, with its summary.
  - for: Shows what a shared brick brings, all at once.
  - against: Nothing says which card to read first.
