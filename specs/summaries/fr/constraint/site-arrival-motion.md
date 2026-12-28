# Sur le site, un effet ne cache jamais le contenu [1e59bd74]

- `protects` [1dd441a3]: Avec une mauvaise connexion, un vieux navigateur ou sans script, vous ne tombez jamais sur une page vide.
- `controls-that-need-script` [7267b6fd]: Pas traité ici : un bouton ou un champ qui n'agit qu'avec un script reste caché sans lui. Le composeur dit lesquels.
- `nothing-waits-for-a-script` [025dc916]: Aucun contenu ne reste caché en attendant un script. Sans script, sur un vieux navigateur ou avec moins de mouvement demandé, tout s'affiche d'emblée.
- `gate-before-first-paint` [e385351a]: Le marqueur est posé avant le premier affichage, et seulement si le navigateur sait observer les éléments. Il n'est pas posé si le mouvement réduit est demandé.
- `hidden-state-expires` [096d46f9]: Le marqueur ne garantit pas que le fichier d'animation arrive. Le style qui cache se révèle donc seul après un délai, et toute règle future qui cache fera de même.
- `scroll-only-moves` [82ae56aa]: Ce qui suit le défilement bouge un peu, et n'est jamais caché.
- `plays-once` [e6c55efc]: Rien ne tourne en boucle ni ne clignote : un effet se joue une fois, ou suit votre geste.
- `decoration-is-silent` [d849d20e]: Un effet décoratif ne dit rien : un lecteur d'écran le saute, et on ne perd rien sans lui.
- `still-when-asked` [a6703cb2]: Si vous demandez moins de mouvement, aucune page ne bouge et tout est visible.
- `complete-without-scripts` [e2ee6055]: Sans script, tout se lit sur chaque page.
- `ends-by-itself` [ae14971f]: Quelques secondes après l'ouverture, aucun effet de l'accueil ne se répète.
