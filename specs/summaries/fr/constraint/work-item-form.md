# Ce qui vaut pour un ticket, quelle que soit sa forme [259a050d]

- `protects` [ec69d36d]: Sans elle, changer d'outil ferait perdre la forme des tickets, et on oublierait ce qui était demandé au départ.
- `origin` [a2f18266]: Avant, la forme dépendait de l'outil de suivi : impossible de changer l'un sans l'autre.
- `tracker-renders` [41b900ca]: La forme dit ce que contient un ticket. L'outil de suivi l'affiche avec ses propres moyens, sans rien y définir.
- `kept-as-written, rule-changes-do-not-propagate` [0ce6722e]: Un ticket garde ce qui était exigé à son ouverture, même si une règle change. Le mettre à jour est un choix, fait sur les tickets voulus.
- `composed-by-the-modules` [8b64e201]: Chaque ticket porte des conditions de démarrage et de fin. La forme ne les écrit pas, les modules du projet oui.
- `two-levels` [28869ff1]: Un ticket est soit une valeur à découper, soit un travail à exécuter. Il n'y a que ces deux niveaux.
- `level-is-declared-elsewhere` [94c3c96c]: La forme lit le niveau sans le définir. Le module qui possède le vocabulaire le déclare, sans le déduire des sous-tickets.
- `classification-meaning-is-elsewhere` [1dfa24de]: Hors champ : la portée et le risque d'un ticket, et le sens de leurs niveaux, sont définis ailleurs.
- `flow-is-elsewhere` [819b557d]: Hors champ : la place d'un ticket sur le tableau, et la différence entre ticket et discussion, sont définies ailleurs.
- `shipping-is-elsewhere` [fed1ab8c]: Hors champ : la voie par laquelle un changement rejoint la branche principale. La forme ne donne aucun nom de branche.
- `lists-come-from-the-modules` [114e9141]: Deux applications d'un même projet ne diffèrent que par les règles apportées par leurs modules.
- `not-recomputed` [fd750db5]: Modifier une règle ne change pas le corps d'un ticket déjà ouvert, et rien ne le déclare périmé seul.
- `other-level-not-reached` [3dbbfb78]: Une règle propre à un niveau est absente pour un ticket de l'autre niveau, le niveau étant lu dans le module qui le possède.
