# Ce que porte un commit, et qui peut en réécrire un [ef645142]

- `### writing` [147a74c1]: Écrire un commit: Ce que chaque commit doit dire, et avec quels mots.
- `### scopes` [5bb4ac93]: Nommer ce qui change: Comment nommer les parties qu’un commit touche.
- `### history` [4f7bcc05]: Suivre et réécrire le passé: Retrouver le travail d’un ticket, et qui peut le réécrire.

- `protects` [7da04713]: Sans elle, l'historique répond à moitié, les numéros de version sont faux, et une réécriture peut effacer du travail.
- `origin` [2171ca12]: Un relevé des anciens commits : aucun ne disait ce qu'il touchait, et chercher un ticket en oubliait trois sur quatre.
- `scope-is-not-the-label` [4c0f5208]: L'étiquette `scope/*` d'un ticket mesure l'ampleur et choisit le modèle. Le périmètre d'un commit dit seulement ce qu'il touche : les deux ne se déduisent pas l'un de l'autre.
- `spellings-are-the-trackers` [d5014a9c]: L'écriture de la référence et du mot de fermeture, et ce que l'outil exécute, relèvent de la fonctionnalité qui tient le suivi, et ne sont pas redites ici.
- `worth-is-release-versionings` [40c3fb18]: Hors sujet : ce que vaut chaque type et chaque nom pour le numéro de version. Les règles de publication le fixent.
- `type-and-scope` [e57794c5]: Chaque commit porte un type et un périmètre, obligatoire ici, pour que l'historique montre les modules touchés.
- `vocabulary-lives-in-the-adr` [04b84c34]: Les types de commit et les familles de noms sont écrits une seule fois, dans une décision du dépôt. Aucune spec ne les recopie.
- `one-list-three-uses` [7978ab3e]: Les mêmes types nomment la branche et titrent la pull request, donc aucun préfixe de branche ne sort de cette liste.
- `one-commit-per-scope` [c6ad64de]: Un commit touchant plusieurs périmètres se découpe par défaut en un par périmètre. Si cela n'a pas de sens, il liste ses périmètres par virgules, de toute famille.
- `only-modules-bump` [a7be7b80]: Seuls les modules nommés montent de version, au niveau fixé par la décision. Une application, une fonctionnalité ou `repo` accolé n'y change rien.
- `star-is-an-escape-hatch` [100c4e45]: L'astérisque n'est pas une famille : elle dit que trop de périmètres sont touchés pour tous les nommer. C'est un jugement sans seuil fixe, souvent au-delà de trois.
- `star-hides-no-module` [2b404db1]: L'astérisque ne fait monter aucune version et ne remplace jamais un module : chaque module touché est nommé, par virgules, même avec l'astérisque.
- `every-commit-references-its-item` [8b63bc74]: Chaque commit d'une branche référence le ticket auquel il appartient. Le doublon est permis, l'oubli non : une recherche incomplète paraît complète, pire qu'une recherche vide.
- `one-closing-statement` [5ab5ef22]: Chaque changement n'a qu'une seule formule de fermeture, portée par la pull request et non par un commit, pour savoir ce qui a fermé un ticket.
- `who-may-rewrite` [bf22f1a8]: Réécrire l'historique d'une branche est permis, sauf celui de la branche par défaut. Seul l'exécutant qui possède une branche peut la réécrire.
- `why-the-boundary` [29d0f195]: Les commits sont déjà poussés, donc la réécriture exige un push forcé. Un push forcé sur une branche lue par une copie de travail voisine détruit du travail.
- `missing-scope-refused, module-under-star-refused` [0099558c]: Un commit sans périmètre, ou avec le seul astérisque alors qu'il modifie un module, est non conforme.
- `partial-references-refused` [1f640095]: Une branche qui ne cite son ticket que dans certains commits est non conforme. Citer chaque commit est superflu, pas faux.
- `own-branch-only` [ca8c050b]: Une réécriture est permise sur la branche propre au ticket, par son exécutant, et refusée sur la branche par défaut ou lue par une autre exécution.
- `two-namespaces-in-one-commit` [9a7dfe16]: Un commit indivisible touchant un fichier du dépôt et un fichier d'application porte les deux périmètres, séparés par une virgule, sans refus.
- `bump-from-the-module-token` [432d9603]: Quand un périmètre liste un module avec une application, une fonctionnalité ou `repo`, seul le module nommé monte de version, au niveau fixé par la décision.
- `star-past-three` [b0e07f48]: Au-delà de trois périmètres, l'astérisque seul est permis, et ne fait monter aucune version. Un module qui doit monter de version se nomme à côté de l'astérisque.
