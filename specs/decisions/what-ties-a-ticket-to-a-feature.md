# What ties a ticket to a feature?

- situation: You open a feature and want the tickets under way on it. How does the studio know which ones?
- state: settled-by-person
- answer: its-name-in-the-ticket
- impact: medium
- domain: product
- moment: design
- about: feature/studio-board.tied-by-name
- settled: 2026-12-25
- said: Oui tu peux relié au feature par le nom.
- other-words: How does a page list the work items linked to a given topic?
- other-words: Should each theme get a GitHub label, or should its name simply appear in the card?
- other-words: Comment retrouver les tickets en cours liés à une fonctionnalité donnée ?
- other-words: Faut-il une étiquette par thème sur GitHub, ou suffit-il d'écrire son nom dans le ticket ?

## Why

- The tickets of an approved idea already carry it, so there is nothing to keep up.

## Context

- A label per feature would have to be created and put on by hand.

## Options

- `its-name-in-the-ticket`: The name of the feature, written in the ticket.
  - for: Nothing to keep up.
  - against: An older ticket that does not name it is not found.
- `a-label`: A label on GitHub for each feature.
  - for: Seen on GitHub, and added to an older ticket in a click.
  - against: One label per feature to create, and to put on by hand.
