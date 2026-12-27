# Un contrat entre applications [669baeb5]

- `serves` [969aa877]: Ceux qui construisent les deux côtés d'un échange partent de la même page, et les mêmes exemples vérifient les deux.
- `origin` [881233fc]: Ce qu'une application envoyait n'était écrit que dans le code de l'autre.
- `contract-file` [c82ced5c]: Un contrat est un fichier, pour une chose demandée ou annoncée.
- `both-sides, effect` [dcb3ed7f]: Il dit quelle application répond, lesquelles demandent, et s'il ne fait que lire ou s'il change quelque chose.
- `sends-and-receives, refusals` [ee1f374d]: Il dit ce qui est envoyé, ce qui revient, et chaque raison de refuser.
- `examples` [98001068]: Ses exemples deviennent les tests des deux côtés.
- `kind-of-data` [2e278f4a]: Une donnée est un ensemble de champs, une liste exacte, ou une valeur qui est la même partout.
- `written-before-the-code` [bbc7afc0]: Il est écrit à la main dès la conception, et le code suit.
- `names-no-technology` [e2f28dda]: Il ne nomme aucune technologie. Celle qui sert est un réglage du projet, et en changer ne change aucun contrat.
- `standard-file-comes-out, openapi-keeps-the-limits, graphql-says-the-same` [4b485586]: Un fichier OpenAPI ou GraphQL sort des contrats, avec leurs limites. Il n'est jamais relu.
- `something-can-exist-first, never-first-refused` [d703f8bf]: Deux données qui ont chacune besoin de l'autre d'abord sont une erreur : aucune ne pourrait être créée.
- `nothing-left-to-guess` [69ef3194]: Ce qui manque à un contrat est une erreur. Un refus sans exemple est un avertissement.
- `no-file-from-a-wrong-contract` [6a7c30f5]: Aucun fichier ne sort d'un contrat qui a une erreur.
- `two-branches-other-limits` [395c1cc9]: Deux branches qui donnent d'autres limites au même champ sont signalées.
