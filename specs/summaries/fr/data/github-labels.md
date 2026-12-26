# Les étiquettes, et qui les lit [a3d2524b]

- `serves` [2a46f943]: Vous savez ce que change chaque étiquette, et qui la lit.
- `a-label-has-a-reader` [da1495f7]: Une étiquette n’existe que si quelque chose la lit, ou comme repère pour les humains.
- `one-meaning-per-label` [962f20b9]: Une étiquette lue de deux façons devient deux étiquettes, dont la seconde dérive.
- `gates-ignore-the-scope-label` [deb1035f]: Le contrôle 2 route selon ce que le changement touche, pas selon l’étiquette de périmètre : une étiquette ne peut pas se contrôler elle-même.
- `manager-reads-scope` [89b0c0bd]: Le manager lit le périmètre à l’entrée pour savoir qui interroger, et à la sortie pour annoncer la relecture : une aide, pas un contrôle.
- `absent-label-default` [6895bf63]: Sans étiquette, le défaut appliqué est énoncé, jamais appliqué en silence.
- `discussion-is-not-a-ticket` [689de29a]: Une discussion n’est pas un ticket en attente de raffinage : la compter comme telle rend le backlog illisible.
- `discussion-has-no-card` [a08dafa1]: Une discussion est créée sans carte. Si un humain en ajoute une à la main, le tableau l’écarte quand même.
- `discussion-stays-findable` [09436983]: Une recherche de l’étiquette retrouve toutes les discussions, ouvertes ou fermées : c’est le seul moyen de voir ce qui reste en suspens.
- `scope, risk` [88040a19]: `scope/*` et `risk/*` forment les deux axes de la matrice d’exécution, lus par le choix du modèle.
- `epic` [d8647144]: L’étiquette `epic` n’est lue par aucun script : elle sert de repère à qui parcourt le tableau.
- `sprint-fast` [18bc3074]: `process/sprint-fast` est lue par le bilan et par la rétrospective : elle signale un verdict porté par la pull request du sprint.
- `discussion` [d7ff6eec]: `discussion` est la seule étiquette lue par soustraction : elle écarte des statuts les points ouverts qui ne sont pas du travail.
- `discussion-filed-without-a-card, carded-discussion-is-a-failure` [88dfb18c]: Une discussion créée sans carte n’apparaît dans aucune colonne ni lecture du tableau : une carte posée dessus est une faute.
