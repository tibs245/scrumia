# Retrouver un compte rendu grâce à ses marqueurs [06608917]

- `why-a-comment` [5c637634]: Un commentaire porte le contenu à côté du ticket : une étiquette n'en porte pas, et un champ ferait migrer l'état vers le tableau.
- `trust-the-token` [46208b76]: Dans tout le projet, un enregistrement se reconnaît à son marqueur, car son seul préfixe repère aussi les textes qui en parlent.
- `qualifier-never-folded` [85d9d8aa]: Le filtre sur les commentaires est une option à part, jamais facultative : glissé dans la requête, il renvoie tout le dépôt sans avertissement.
- `read-one-ticket, search-the-project` [f3ce9f0f]: Pour un ticket, on lit ses commentaires. Pour tout le projet, on cherche dans leur texte deux termes qui doivent être présents ensemble.
- `found-without-opening-tickets` [bd839ffe]: Un enregistrement se retrouve par ses marqueurs sans parcourir le tableau. Un terme absent ne renvoie rien. Une recherche de tout le dépôt échoue.
