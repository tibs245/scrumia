# Le parcours en sept étapes sur l'accueil [c067fe40]

- `value` [bc681e59]: Le visiteur voit d'un coup d'œil sept étapes sur une seule ligne : trois par un humain, quatre par un agent. Sans lire un mot, il voit la forme du travail.
- `measure` [a83e30a9]: Rien ne mesure aujourd'hui ni la profondeur de défilement ni le temps passé sur la section.
- `what-it-does-not-own` [098d87ce]: Le parcours de développement possède les étapes, que cette section ne fait que montrer. La légende et les pages des modules relèvent d'autres fonctionnalités.
- `the-section` [59cd6254]: La section se place entre le bandeau d'accueil et les modules choisis. Rien n'y est un bouton : on la lit, on n'y agit pas.
- `one-hairline` [41840ec0]: L'enchaînement est un seul trait fin : les étapes humaines au-dessus, celles de l'agent en dessous. Ce ne sont pas sept cases.
- `drawn-by-its-component` [6580a167]: Le dessin de chaque étape suit la spécification du composant : ses deux variantes, la longueur du texte, et ce qui est interdit.
- `rail-on-a-narrow-screen` [bf9024f0]: Sur petit écran, le trait devient une colonne avec les mêmes sept repères, dans le même ordre.
- `legend-in-digits` [ce74e47a]: La légende est près de l'enchaînement. Elle donne le compte en chiffres, « 3 sur 7 » et « 4 sur 7 », jamais par la position.
- `three-moments` [e4112984]: Sous la légende, les trois étapes humaines sont aussi écrites en phrases.
- `wider-than-the-page` [c1b1eb8e]: Seul l'enchaînement dépasse la largeur de page, et seulement sur les marges de l'écran, jamais sur celles de la page.
- `split-without-colour` [50faf99f]: La répartition reste lisible sans couleur : chaque étape nomme son acteur. Les repères sont pleins ou creux, et non de deux couleurs.
- `measured-in-a-browser, reduced-motion-is-read-not-run` [32dcb76d]: Une vérification automatique mesure les pages dans un navigateur, et échoue s'il n'en trouve pas. Le mouvement réduit se vérifie en lisant le style.
- `two-lines-at-most` [8403b15a]: En deux langues et à toutes les largeurs, les titres tiennent sur une ligne, les sorties sur deux, sans élargir la page.
- `three-of-seven-at-a-glance` [6cf9b7e1]: Sur un écran assez large, trois repères sont au-dessus de la ligne et quatre dessous, sans défilement horizontal.
- `readable-without-colour` [a67964e5]: Sans les couleurs, chaque étape reste lisible : son acteur est écrit en toutes lettres, l'humain en plein, l'agent en rond creux.
- `one-animated-flare` [12e90d85]: Une seule lueur animée existe sur la page, pour les trois étapes humaines à leur arrivée. Les étapes de l'agent n'en ont jamais.
- `at-rest-without-motion` [d9c035c7]: Sans mouvement réduit ou sans JavaScript, aucun repère ne brille : chaque étape est lisible dès le premier affichage.
