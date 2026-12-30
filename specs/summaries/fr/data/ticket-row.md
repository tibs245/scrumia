# Une ligne du tableau des tickets [df3eb166]

- `serves` [4cc0e51d]: Pour chaque ticket cité dans la session, vous voyez où il en est et ce qui reste.
- `ticket` [a8161f19]: L'identifiant du ticket, tel que son outil le nomme, un numéro ou non : `42` ou `SHOP-12`.
- `in-session` [d9710689]: Oui si la session a traité le ticket, non s'il n'était que nommé. Le module seul écrit « ? » pour un ticket non évalué.
- `status` [ba9513d9]: Une colonne du suivi, ou `Unknown`.
- `remaining` [335fbb6f]: Ce qui reste à faire, en une phrase qui permet de voir l'état, ou « rien ». Jamais vide.
- `title` [6c298746]: Un court titre, facultatif.
- `mandatory-parts` [0443bc88]: Dans chaque appel, l'identifiant, la prise en compte, le statut et ce qui reste sont obligatoires. Le titre ne l'est pas.
- `one-row-per-ticket` [b1676aca]: Enregistrer un ticket déjà présent met à jour sa ligne. Un ticket n'apparaît jamais deux fois.
- `not-assessed` [1754cad9]: Un ticket que personne n'a évalué affiche « ? », le statut `Unknown` et « Pas encore évalué ». Il reste dans la table jusqu'à ce que l'agent l'enregistre.
- `updated-in-place` [647afd4f]: Un ticket enregistré à nouveau met sa ligne à jour, sans doublon. Sans reste à faire, il n'est plus ouvert.
- `malformed-refused` [5c592062]: Un appel incomplet ou mal typé est refusé avec sa raison, et rien n'entre dans la table.
