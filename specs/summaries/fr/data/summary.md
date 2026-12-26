# Le résumé d'une brique [64391ba7]

- `languages` [48fd2f40]: Le projet liste les langues dans lesquelles on le lit, et marque celle de ses spécifications. Une ligne de plus ajoute une langue.
- `file` [65a61e31]: Chaque brique a un fichier de résumé par langue.
- `line` [754a8e20]: Une ligne résume une règle, ou plusieurs qui disent la même chose. L'ordre des lignes est l'ordre de lecture.
- `translated-title` [578e2051]: Une traduction donne aussi le titre de la brique.
- `areas-translated` [967faffd]: Les noms des domaines, et ce qu'ils couvrent, sont traduits aussi.
- `fingerprint` [4bab80a6]: Chaque ligne garde une trace du texte auquel elle a été comparée. C'est ainsi qu'un changement se voit.
- `where-each-stands` [bd2d233f]: Une commande dit, pour chaque langue, ce qui est à jour, en retard ou manquant.
- `the-rule-wins` [5a3b226d]: Un résumé ne décide de rien. S'il diffère de sa règle, c'est la règle qui a raison.
- `plain-words` [89b5cd6b]: Une ou deux phrases courtes, avec des mots que tout le monde connaît.
- `true-for-all` [b7f0d218]: Le résumé d'une brique partagée reste général, car plusieurs fonctionnalités l'affichent.
- `limits-are-kept` [d54b930c]: Le résumé dit aussi ce que la règle ne couvre pas.
- `never-in-the-prompt` [9b7d9f0c]: Les agents ne lisent que les règles. Ajouter une langue n'allonge jamais leur texte.
- `late-is-said` [e951a8d1]: Une traduction en retard ou manquante est signalée, et ne bloque rien.
- `changed-rule-is-said` [e7fac705]: Quand une règle change, son résumé est marqué à relire.
- `translation-follows` [7977764d]: Quand la phrase principale ou le titre change, la traduction est marquée aussi, jusqu'à ce que quelqu'un la relise.
- `new-language-in-one-line` [3a53f26e]: Ce qui manque à une nouvelle langue est dit en une ligne, pas en centaines.
- `summaries-stay-out-of-the-prompt` [b367c294]: Les commandes avec lesquelles les agents lisent les briques n'affichent aucun résumé.
- `out-of-place-refused` [93ee675c]: Un résumé est refusé si sa brique n'existe pas, si sa langue n'est pas listée ou s'il résume deux fois une règle.
