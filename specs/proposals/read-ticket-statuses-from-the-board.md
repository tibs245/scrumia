# Read the ticket statuses from the board in the issues table

- state: declined
- reason: Already refused in the specification of the issues table: the mod would need the network and an answer for a board that does not reply. The agent reports the status, with a sentence the person can check.
- other-words: Should the list query the remote work plan each time it is opened?
- other-words: Can a panel show where each item stands right now, pulled from the online project?
- other-words: Peut-on afficher en direct la colonne de chaque carte depuis le tableau en ligne ?
- other-words: Faut-il consulter le planning distant à chaque ouverture pour connaître l'état réel ?

## Changes

- change `feature/issues-table.reported-not-read` @7b2b86dd: The mod reads each ticket's status from the board when the pane opens.
