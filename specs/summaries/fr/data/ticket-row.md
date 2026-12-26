# Une ligne du tableau des tickets [df3eb166]

- `serves` [4cc0e51d]: Pour chaque ticket cité dans la session, vous voyez où il en est et ce qui reste.
- `ticket` [098d9ad9]: Le numéro du ticket, un entier à partir de un, tel que la personne ou l'agent le cite.
- `in-session` [d9710689]: Oui si la session a traité le ticket, non s'il n'était que nommé. Le module seul écrit « ? » pour un ticket non évalué.
- `status` [ba9513d9]: Une colonne du suivi, ou `Unknown`.
- `remaining` [335fbb6f]: Ce qui reste à faire, en une phrase qui permet de voir l'état, ou « rien ». Jamais vide.
- `title` [7e5f4ae9]: Un court titre, facultatif.
- `mandatory-parts` [e75c7a20]: Dans chaque appel, le numéro, la prise en compte, le statut et ce qui reste sont obligatoires. Le titre ne l'est pas.
- `one-row-per-ticket` [b1676aca]: Enregistrer un ticket déjà présent met à jour sa ligne. Un ticket n'apparaît jamais deux fois.
- `not-assessed` [1754cad9]: Un ticket que personne n'a évalué affiche « ? », le statut `Unknown` et « Pas encore évalué ». Il reste dans la table jusqu'à ce que l'agent l'enregistre.
- `updated-in-place` [647afd4f]: Un ticket enregistré à nouveau met sa ligne à jour, sans doublon. Sans reste à faire, il n'est plus ouvert.
- `malformed-refused` [58ea5b0e]: Un appel incomplet ou mal typé est refusé avec sa raison, et rien n'entre dans la table.
