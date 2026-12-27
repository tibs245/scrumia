# Can a ticket be moved from the studio?

- situation: You see a ticket in the wrong column. Can you drag it to the right one, or do you open it on GitHub?
- state: settled-by-person
- answer: read-only
- impact: medium
- domain: product
- moment: design
- about: feature/studio-board.read-only
- settled: 2026-12-25
- said: On peux orchestrer les 2 en parralléle ? (réponse à : le tableau des tickets, en lecture seule pour commencer ?)
- other-words: Could I drag a card into another column straight from the screen?
- other-words: Must I always open GitHub to change where an item sits?
- other-words: Peut-on glisser une carte vers une autre colonne depuis l'écran ?
- other-words: Faut-il toujours aller sur GitHub pour modifier l'emplacement d'un élément ?

## Why

- Nothing can be changed on GitHub by mistake while the view is new.

## Context

- Agents move the cards of the tickets they work on.

## Options

- `read-only`: No, the studio only shows; a ticket opens on GitHub.
  - for: No change by mistake.
  - against: One more click to move a card.
- `movable`: Yes, by dragging it.
  - for: Everything in one place.
  - against: A slip changes what agents pick up next.
