# Is every outside module read again at each update?

- situation: Your team uses the modules of a company you know well, and one written by a stranger. Both are updated every week. Reading every update of both takes time; reading none lets the stranger's through.
- state: settled-by-person
- answer: trust-by-marketplace
- impact: high
- domain: security
- moment: design
- about: mechanism/read-a-module-first.two-levels
- settled: 2026-12-27
- by: tibs245
- said: Il devrait avoir une notion de marketplace de confiance. Ceux d'un haut niveau de confiance ne nécessitent pas de review à chaque change, et d'autres une review à chaque update. Ces notions de confiance doivent être en paramètre.
- other-words: Can I stop being asked about the modules of an author I trust?
- other-words: How do I trust a marketplace?
- other-words: Peut-on faire confiance à une marketplace et ne plus relire ses modules ?
- other-words: Où régler la confiance dans les modules extérieurs ?

## Why

- Reading is useful where the author is unknown. Asked for everything, people stop reading.

## Context

- It completes `who-reads-the-instructions-of-a-module`: reading first stays the rule for a marketplace nobody has trusted.
- The agent chose two levels and no more, that a trusted marketplace has no first reading either, and that a machine's own file cannot give trust.

## Options

- `trust-by-marketplace`: Each marketplace has a level, set in the project's settings.
  - for: The reading goes where the risk is.
  - against: A trusted marketplace that turns bad is followed without a question.
- `always-read`: Every update of every outside module is read.
  - for: Nothing gets through unread.
  - against: Many readings, soon done without looking.
