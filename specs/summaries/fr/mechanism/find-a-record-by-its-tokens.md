# Retrouver un compte rendu grâce à ses marqueurs [06608917]

- `serves` [a1ee827e]: En faisant le bilan, vous retrouvez tous les comptes rendus d'un même type, sans ouvrir chaque ticket.
- `origin` [322220fe]: Des changements de modèle répétés n'ont pas été comptés : seules les pull requests en parlaient.
- `why-a-comment` [5c637634]: Un commentaire porte le contenu à côté du ticket : une étiquette n'en porte pas, et un champ ferait migrer l'état vers le tableau.
- `trust-the-token` [46208b76]: Dans tout le projet, un enregistrement se reconnaît à son marqueur, car son seul préfixe repère aussi les textes qui en parlent.
- `qualifier-never-folded` [85d9d8aa]: Le filtre sur les commentaires est une option à part, jamais facultative : glissé dans la requête, il renvoie tout le dépôt sans avertissement.
- `read-one-ticket, search-the-project` [c0830943]: Pour une trace, on lit les commentaires du ticket ou de la pull request qui la porte. Pour tout le projet, on cherche dans leur texte deux termes qui doivent être présents ensemble.
- `pull-requests-too, limit-is-asked-for, on-both-carriers` [f6fe0f13]: On cherche dans les tickets, puis dans les pull requests, et au-delà des 30 premiers résultats. Sinon il en manque, sans avertissement.
- `found-without-opening-tickets` [bd839ffe]: Un enregistrement se retrouve par ses marqueurs sans parcourir le tableau. Un terme absent ne renvoie rien. Une recherche de tout le dépôt échoue.
- `full-page-is-not-the-end, limit-reached` [d9d6ff79]: Quand une recherche est pleine, le compte rendu dit qu'il peut manquer des résultats.
