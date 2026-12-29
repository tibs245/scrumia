# Ce qu'un module doit respecter pour se brancher [f4fc36cd]

- `### owed` [9da9938d]: Ce que doit tout module: Les trois choses qu'il faut à un module pour se brancher.
- `### neighbours` [ff03a4e8]: S'appuyer sur d'autres modules: Comment un module en nomme un autre et s'en sert.
- `### links` [1b89006e]: Des liens qui marchent: Aucun lien ne doit casser une fois le module installé.

- `protects` [3fb2b5b7]: Sans elle, un projet qui choisit ses modules se retrouve avec des agents qui improvisent, sans aucun message d'erreur.
- `origin` [c106da1f]: Vingt références marchaient ici, mais ne menaient nulle part une fois les modules installés. La vérification automatique n'a rien vu.
- `three-things` [c621ada2]: Un module doit tenir trois engagements, ni plus ni moins : un `SKILL.md`, ne jamais supposer un autre module présent, et des références internes.
- `silent-breakage-is-the-test` [3b9d3eff]: Un élément n'entre dans la liste que si l'oublier casse en silence, ce qui exclut les fichiers de données d'extension.
- `skill-md` [e1604eeb]: Le `SKILL.md` est l'entrée du module : ses réglages, ce que l'agent doit savoir. Sans lui, le module ne s'assemble pas.
- `never-assumes-another` [9c8e53b2]: Un module ne suppose jamais qu'une capacité d'un autre est là : si elle manque, il le signale et propose la suite, sans deviner.
- `cited-by-name` [90e809d1]: Un module cite un autre par son nom, jamais par un chemin relatif. Rien ne traduit ce nom en module à l'exécution.
- `reaches-nothing-outside, another-module-s-file` [c74a8e2e]: Chaque référence reste dans son module, ou elle ne se résout pas. Un fichier d'un autre module s'atteint par son nom publié, jamais par un chemin.
- `running-a-name-is-not-resolving` [10e4ca78]: Lancer un nom publié n'est pas une résolution à l'exécution : le nom est écrit et fixe. Seul `scrumia ticket` lance le nom que déclare le suivi choisi par le projet.
- `own-configuration-elsewhere` [b44cf39e]: Hors champ : un module qui ne peut pas lire ses propres réglages est un autre cas, et il s'arrête.
- `document-of-no-module` [4973d3a3]: Un document hors de tout module est recopié, ou cité par son adresse publique absolue.
- `own-home-rule-restated` [7487f728]: Une règle du projet d'origine est écrite en clair avant le lien, car les autres n'ont pas forcément ce texte.
- `resolves-in-either-layout` [99b135c6]: Depuis la racine installée, chaque référence reste dedans. Ni un validateur vert ni une session dans le dépôt d'origine ne prouvent rien.
- `named-gap-then-continues` [4fd8f122]: Une capacité absente est signalée par un message précis, et le travail continue en mode dégradé, sans erreur ni disposition devinée.
- `reaches-another-by-name` [d263e798]: Un savoir-faire qui atteint la capacité d'un autre module le nomme, jamais par un chemin ni par un appel à l'exécution, `scrumia ticket` excepté.
- `restated-for-a-consumer` [6f850d31]: Qui utilise le module ailleurs lit la règle en entier, sans avoir besoin du lien.
- `restated-at-home-too` [60cafe7b]: Même dans le projet d'origine, la règle est écrite en clair, et elle concorde avec le texte visé.
