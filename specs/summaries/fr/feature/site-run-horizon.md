# Le parcours en sept étapes sur l'accueil [c067fe40]

- `### around` [6be2fb26]: Place et légende: Où se trouve la section et les mots sous la ligne.
- `### steps` [a1807ba0]: Le dessin des étapes: La ligne, ses marques et leur lisibilité.
- `### checking` [43b63fdc]: Comment c'est vérifié: Comment on s'assure que le dessin tient.

- `value` [bc681e59]: Le visiteur voit d'un coup d'œil sept étapes sur une seule ligne : trois par un humain, quatre par un agent. Sans lire un mot, il voit la forme du travail.
- `measure` [a83e30a9]: Rien ne mesure aujourd'hui ni la profondeur de défilement ni le temps passé sur la section.
- `what-it-does-not-own` [098d87ce]: Le parcours de développement possède les étapes, que cette section ne fait que montrer. La légende et les pages des modules relèvent d'autres fonctionnalités.
- `drawn-by-its-component` [6580a167]: Le dessin de chaque étape suit la spécification du composant : ses deux variantes, la longueur du texte, et ce qui est interdit.
- `the-section` [e77cec5e]: La section se trouve entre le haut de la page et la liste des emplacements. Rien ne s'y clique : on la lit seulement.
- `legend-in-digits` [ce74e47a]: La légende est près de l'enchaînement. Elle donne le compte en chiffres, « 3 sur 7 » et « 4 sur 7 », jamais par la position.
- `three-moments` [e4112984]: Sous la légende, les trois étapes humaines sont aussi écrites en phrases.
- `one-hairline` [41840ec0]: L'enchaînement est un seul trait fin : les étapes humaines au-dessus, celles de l'agent en dessous. Ce ne sont pas sept cases.
- `two-lines-per-step` [c8393583]: Chaque étape a un titre d'une ligne et un résultat de deux lignes au plus. Si cela ne tient pas, on raccourcit le texte.
- `split-without-colour` [50faf99f]: La répartition reste lisible sans couleur : chaque étape nomme son acteur. Les repères sont pleins ou creux, et non de deux couleurs.
- `one-flare` [e1dae8b9]: Seules les trois étapes humaines brillent une fois en apparaissant. Les étapes des agents ne brillent jamais.
- `rail-on-a-narrow-screen` [bf9024f0]: Sur petit écran, le trait devient une colonne avec les mêmes sept repères, dans le même ordre.
- `wider-than-the-page` [c1b1eb8e]: Seul l'enchaînement dépasse la largeur de page, et seulement sur les marges de l'écran, jamais sur celles de la page.
- `measured-in-a-browser, reduced-motion-is-read-not-run` [17daaf68]: Un outil lancé à la main mesure la page dans un navigateur, et échoue s'il n'en trouve pas. La réduction des mouvements se vérifie en lisant les styles.
- `two-lines-at-most` [624db298]: Du téléphone au très grand écran, dans les deux langues, aucun titre ni résultat ne déborde sur une ligne de plus.
- `three-of-seven-at-a-glance` [6cf9b7e1]: Sur un écran assez large, trois repères sont au-dessus de la ligne et quatre dessous, sans défilement horizontal.
- `readable-without-colour` [a67964e5]: Sans les couleurs, chaque étape reste lisible : son acteur est écrit en toutes lettres, l'humain en plein, l'agent en rond creux.
- `one-animated-flare` [add0b281]: En parcourant toute la page d'accueil, on ne trouve qu'une seule lueur animée, sur les marques humaines.
- `at-rest-without-motion` [d9c035c7]: Sans mouvement réduit ou sans JavaScript, aucun repère ne brille : chaque étape est lisible dès le premier affichage.
- `follows-the-flow, flow-changed` [32c4bfb2]: Quand le vrai parcours d'un ticket change, ce schéma change avec lui, dans les deux langues.
