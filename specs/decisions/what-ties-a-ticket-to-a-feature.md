# What ties a ticket to a feature?

- situation: You open a feature and want the tickets under way on it. How does the studio know which ones?
- state: settled-by-person
- answer: own-answer
- impact: medium
- domain: product
- moment: design
- about: feature/studio-board.tied-by-name
- about: data/github-labels.label-per-feature
- settled: 2026-12-31
- said: Oui, ajouter les labels
- other-words: How does a page list the work items linked to a given topic?
- other-words: Should each theme get a GitHub label, or should its name simply appear in the card?
- other-words: Comment retrouver les tickets en cours liés à une fonctionnalité donnée ?
- other-words: Faut-il une étiquette par thème sur GitHub, ou suffit-il d'écrire son nom dans le ticket ?

## Why

- On GitHub, a click gives every ticket of a feature, and those that ask for the same thing show side by side.
- The name in the ticket keeps working, so a ticket without a label is not lost.

## Context

- On 2026-12-25 the person chose the name: “Oui tu peux relié au feature par le nom.” The labels are added to that answer, which still holds.
- The agent that built the labels chose that the name wins when the label and the name disagree, and that the label is corrected (`data/github-labels.name-comes-first`). On 2026-12-31 the person confirmed the choices listed to them, that one among them: “Je confirme les choix listés”.
- A name cannot be picked as a filter on GitHub, and two tickets on the same feature did not see each other.

## Options

- `its-name-in-the-ticket`: The name of the feature, written in the ticket.
  - for: Nothing to keep up.
  - against: An older ticket that does not name it is not found.
- `a-label`: A label on GitHub for each feature.
  - for: Seen on GitHub, and added to an older ticket in a click.
  - against: One label per feature to create, and to put on by hand.
- `own-answer`: Its name in the ticket, and on GitHub a label made from that name.
  - for: Filtered on GitHub, and nothing is lost where there is no label.
  - against: One more label per feature in the list, to correct when a feature changes its name.
