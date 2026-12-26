# Une brique [bbbf7f09]

- `file, head` [d1fb9573]: Une brique est un fichier Markdown de l'une des quatre sortes. Son en-tête porte un titre, puis des lignes facultatives : image, domaine, paramètres, brique incluse, où mène son écran, croquis.
- `icon` [ae718ecd]: Une image vient de la famille d'images du studio, choisie pour le sujet de la brique. Sans elle, la brique montre l'image de sa sorte.
- `drawing` [dd6d76fe]: Un croquis est un fragment HTML dont chaque élément nomme la règle qu'il dessine, de la brique ou d'une brique incluse.
- `areas` [084c3654]: Le projet liste ses domaines dans l'ordre d'affichage, une ligne chacun avec icône, nom, couleur et périmètre. Sans cette liste, les domaines s'affichent par leur nom.
- `facts` [fa56ad44]: Chaque fait est une ligne sous une section : un nom, un cas facultatif, les anciens identifiants, puis le texte. Une ligne par fait évite les conflits entre branches.
- `case` [03b0392d]: Un critère est nominal, limite ou d'accessibilité. Une règle est essentielle si son absence fait perdre quelque chose, induit en erreur ou rend la fonctionnalité inutile. Peu par fonctionnalité.
- `sections` [67e1fae3]: Les sections sont Why, Rules, Screen, Contract, Data, Technical et Criteria : une section absente signifie qu'il n'y a rien à dire.
- `nothing-outside-the-format` [3596ca34]: Une ligne que l'outil ne sait pas classer est une erreur : personne ne la verrait, et une approbation l'effacerait.
- `only-a-feature-has-an-area` [c0b61a9a]: Seule une fonctionnalité a un domaine, quelques mots choisis par le projet. Une brique partagée n'en a pas, car elle appartient à toutes les fonctionnalités qui l'incluent.
- `a-feature-says-why` [feab79f1]: Chaque fonctionnalité a au moins un bloc Why et un critère.
- `a-criterion-can-fail` [1d9c9e5f]: Un critère décrit une situation qui peut se révéler fausse, et nomme le test qui la vérifie, ou dit comment on la vérifie sans test.
- `no-ticket` [b4e863f6]: Une brique ne cite jamais de ticket : le suivi les garde.
- `sketch-draws-real-rules` [138f7f83]: Un croquis qui nomme une règle absente de sa brique est une erreur, et les règles présentes sont numérotées dans l'ordre du dessin.
- `read-and-written-unchanged` [05ce227f]: Une brique bien formée, lue puis réécrite, ressort identique.
- `area-on-a-shared-brick-refused` [a8cee51f]: Une brique partagée qui nomme un domaine est une erreur.
- `unknown-icon-refused` [d9a6765f]: Une image hors de la famille est une erreur, et deux briques qui partagent la même image donnent un avertissement.
- `unknown-area-refused` [9488e881]: Une fonctionnalité qui nomme un domaine absent de la liste du projet est une erreur, qui nomme ce domaine.
- `loose-sentence-refused, incomplete-feature-refused` [b112ea96]: Une phrase hors de tout fait est une erreur qui nomme sa ligne, et il en va de même pour une fonctionnalité sans Why ou sans critère.
