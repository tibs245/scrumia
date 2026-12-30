# Les étiquettes, et qui les lit [a3d2524b]

- `### axes` [b023d1a3]: Taille et risque: Les deux étiquettes qui guident qui consulter et quel modèle travaille.
- `### discussion` [51523177]: Points ouverts, pas du travail: Comment un sujet en suspens reste à l'écart du travail à faire.
- `### bugs` [57465a19]: Les bugs, comptés par fonctionnalité: Comment voir où quelque chose ne tient pas.
- `### markers` [9533fcc5]: Étiquettes repères: Les étiquettes qui signalent un grand objectif ou un sprint rapide.

- `serves` [2a46f943]: Vous savez ce que change chaque étiquette, et qui la lit.
- `a-label-has-a-reader` [da1495f7]: Une étiquette n’existe que si quelque chose la lit, ou comme repère pour les humains.
- `one-meaning-per-label` [c0afcee0]: Seul le choix du modèle lit l'étiquette de taille par programme. Ce qu'elle décide est fixé ailleurs.
- `manager-reads-scope` [89b0c0bd]: Le manager lit le périmètre à l’entrée pour savoir qui interroger, et à la sortie pour annoncer la relecture : une aide, pas un contrôle.
- `absent-label-default` [6895bf63]: Sans étiquette, le défaut appliqué est énoncé, jamais appliqué en silence.
- `discussion-is-not-a-ticket` [d9dd6cc5]: Une discussion n’est pas un ticket en attente de raffinage : la compter comme telle rend le backlog illisible.
- `discussion-has-no-card` [a08dafa1]: Une discussion est créée sans carte. Si un humain en ajoute une à la main, le tableau l’écarte quand même.
- `discussion-stays-findable` [09436983]: Une recherche de l’étiquette retrouve toutes les discussions, ouvertes ou fermées : c’est le seul moyen de voir ce qui reste en suspens.
- `scope, risk` [88040a19]: `scope/*` et `risk/*` forment les deux axes de la matrice d’exécution, lus par le choix du modèle.
- `epic` [d8647144]: L’étiquette `epic` n’est lue par aucun script : elle sert de repère à qui parcourt le tableau.
- `sprint-fast` [99d80693]: `process/sprint-fast` est lue par le bilan et par la rétrospective : elle signale un verdict porté par la pull request du sprint.
- `discussion` [d7ff6eec]: `discussion` est la seule étiquette lue par soustraction : elle écarte des statuts les points ouverts qui ne sont pas du travail.
- `discussion-filed-without-a-card, carded-discussion-is-a-failure` [88dfb18c]: Une discussion créée sans carte n’apparaît dans aucune colonne ni lecture du tableau : une carte posée dessus est une faute.
- `where-discussions-come-from` [32d83c3d]: Ce qui fait d'un sujet un point ouvert est fixé ailleurs.
- `a-bug-names-its-feature` [0e1fe54e]: Un ticket est un bug quand quelque chose de promis ne tient pas. Il dit quelle fonctionnalité.
- `bugs-counted-by-feature, bugs-by-name` [0edb5486]: Une commande compte les bugs ouverts de chaque fonctionnalité. Ceux qui n'en nomment aucune sont listés à part. Pour la stabilité, elle donne aussi les bugs des 120 dernières heures, ouverts ou fermés.
- `bug` [981af903]: L'étiquette `bug` est lue par ce compte, par le point d'avancement et par le studio.
