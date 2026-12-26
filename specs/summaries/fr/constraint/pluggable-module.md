# Ce qu'un module doit respecter pour se brancher [f4fc36cd]

- `protects` [3fb2b5b7]: Sans elle, un projet qui choisit ses modules se retrouve avec des agents qui improvisent, sans aucun message d'erreur.
- `origin` [c106da1f]: Vingt références marchaient ici, mais ne menaient nulle part une fois les modules installés. La vérification automatique n'a rien vu.
- `three-things` [c621ada2]: Un module doit tenir trois engagements, ni plus ni moins : un `SKILL.md`, ne jamais supposer un autre module présent, et des références internes.
- `silent-breakage-is-the-test` [3b9d3eff]: Un élément n'entre dans la liste que si l'oublier casse en silence, ce qui exclut les fichiers de données d'extension.
- `skill-md` [e1604eeb]: Le `SKILL.md` est l'entrée du module : ses réglages, ce que l'agent doit savoir. Sans lui, le module ne s'assemble pas.
- `never-assumes-another` [9c8e53b2]: Un module ne suppose jamais qu'une capacité d'un autre est là : si elle manque, il le signale et propose la suite, sans deviner.
- `cited-by-name` [90e809d1]: Un module cite un autre par son nom, jamais par un chemin relatif. Rien ne traduit ce nom en module à l'exécution.
- `reaches-nothing-outside, another-module-s-file` [c74a8e2e]: Chaque référence reste dans son module, ou elle ne se résout pas. Un fichier d'un autre module s'atteint par son nom publié, jamais par un chemin.
- `running-a-name-is-not-resolving` [7ee511d7]: Lancer un nom publié n'est pas une résolution à l'exécution : le nom est écrit, fixe, et se retrouve par recherche.
- `document-of-no-module` [4973d3a3]: Un document hors de tout module est recopié, ou cité par son adresse publique absolue.
- `own-home-rule-restated` [e7c92ac1]: Une règle de fonctionnalité du dépôt d'origine est recopiée avant sa citation, qui ne sert alors que de référence.
- `resolves-in-either-layout` [99b135c6]: Depuis la racine installée, chaque référence reste dedans. Ni un validateur vert ni une session dans le dépôt d'origine ne prouvent rien.
- `named-gap-then-continues` [4fd8f122]: Une capacité absente est signalée par un message précis, et le travail continue en mode dégradé, sans erreur ni disposition devinée.
- `no-degraded-mode-without-settings` [50dfd092]: Si le manque est le résolveur que traverse la configuration du module, il n'y a pas de mode dégradé : le savoir-faire s'arrête.
- `reaches-another-by-name` [66e044e9]: Un savoir-faire qui atteint la capacité d'un autre module nomme cet autre module, jamais par un chemin ni par un appel à l'exécution.
- `restated-for-a-consumer` [520ef613]: Chez un consommateur, une règle de fonctionnalité citée du dépôt d'origine est recopiée en clair. La citation ne sert que de référence.
- `restated-at-home-too` [d27b1c52]: Même dans le dépôt d'origine, la règle est recopiée en clair, et elle concorde avec le texte cité.
