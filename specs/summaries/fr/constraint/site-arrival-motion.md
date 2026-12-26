# Sur le site, un effet d'arrivée ne cache jamais le contenu [341b78e3]

- `protects` [1dd441a3]: Avec une mauvaise connexion, un vieux navigateur ou sans script, vous ne tombez jamais sur une page vide.
- `nothing-waits-for-a-script` [d039dda9]: Aucun élément ne reste caché en attendant un script. Sans script, sur un vieux navigateur ou avec mouvement réduit, tout s'affiche dès la première image.
- `gate-before-first-paint` [e385351a]: Le marqueur est posé avant le premier affichage, et seulement si le navigateur sait observer les éléments. Il n'est pas posé si le mouvement réduit est demandé.
- `hidden-state-expires` [a4303226]: Le marqueur ne garantit pas que le fichier d'animation arrive. Le style qui cache se révèle donc seul après un délai, et toute règle future qui cache fera de même.
