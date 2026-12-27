# La vie d'un ticket sur le tableau GitHub [1f86bfc5]

- `### cards` [27b831e2]: Cartes et colonnes: Ce qui apparaît au tableau, et ses colonnes.
- `### moves` [384b6cf1]: Avancer sur le tableau: Chaque étape d’un ticket avant sa fusion.
- `### done` [044b3e71]: Arriver à la colonne finale: Qui déplace un ticket fini, et ce que veut dire Done.

- `serves` [45b29af1]: Sur le tableau, vous voyez où en est chaque ticket, sans en oublier.
- `tickets-only` [c111fe68]: Ce cycle ne concerne que les tickets. Une discussion n’a pas d’état.
- `card-only-for-work` [8000fe19]: Un ticket qui est du travail a une carte, un autre n’en a pas. Sans carte, il n’apparaît dans aucune lecture du tableau.
- `reservation-needs-its-card` [5e35a119]: Une réserve posée en revue n’est traitée qu’une fois son ticket porté par une carte.
- `no-status-is-its-own-group` [74e7f22d]: Une carte fraîchement ajoutée n’a aucun statut, pas même Backlog, tant que personne ne la place. Le tableau la range à part.
- `flow-step-not-column` [449de385]: L’agent déplace une carte par étape du flux, jamais par colonne, sauf au premier classement dans Backlog.
- `state-tells-live-work` [385c4d4c]: Qu’un ticket soit encore du travail se lit sur son état, ouvert ou fermé, et non sur sa colonne.
- `selection-may-not-show, no-column-for-the-selection` [7e1c6282]: Un tableau sans colonne pour les tickets choisis reste tel quel : le sprint continue, et vous êtes prévenu.
- `moved-by-the-platform` [f8efa39f]: Personne ne met la carte dans Done à la fusion : GitHub le fait. Une personne l’active une fois par projet.
- `checked-after-each-sprint` [1b9d9fe7]: Après chaque sprint, un agent vérifie chaque ticket, ferme ceux qui sont livrés et restés ouverts, répare les oublis et dit ce qu’il a changé.
- `done-is-not-merged` [6fe3d32c]: Un ticket abandonné peut aussi finir dans Done. Cette colonne ne prouve pas que le travail a été fusionné.
- `columns` [fa8da529]: Le tableau a six colonnes, de l’idée brute au travail fusionné : Backlog, Ready for dev, To dev, In progress, In review, Done.
- `flow-steps` [0a9a5b15]: Cinq étapes : prêt, choisi pour le sprint, en cours, en revue, fini. Chacune pointe vers une colonne.
- `to-backlog` [187eed84]: Le ticket créé entre dans Backlog par son nom, une seule fois, sans étape du flux.
- `to-ready` [2d7e20a6]: Le raffinage fait passer le ticket dans Ready for dev quand ses quatre conditions sont réunies.
- `to-to-dev` [53935934]: Quand vous lancez un sprint, ses tickets passent dans To dev. Un ticket retiré avant de démarrer revient en arrière.
- `to-in-progress, to-in-review` [01926930]: Le ticket passe à In progress quand son exécution démarre, puis à In review quand sa pull request s’ouvre.
- `to-done` [fa7acd2f]: Hors sprint, la fusion ferme le ticket et GitHub met sa carte dans Done.
- `to-done-with-the-sprint` [4085467a]: Dans un sprint, la carte attend. GitHub la déplace quand tout le sprint arrive sur la branche principale.
- `new-card-has-no-status` [881d28d3]: Une carte créée sans statut figure dans son propre groupe « sans statut », pas dans Backlog.
- `selected-shows-on-the-board` [909262e3]: Un ticket choisi se voit dans la colonne prévue par votre projet, sinon dans To dev.
- `merged-ticket-reaches-done` [6a12a954]: Après une fusion à la main, la carte est dans Done sans que personne l’ait déplacée.
- `missed-card-is-put-right` [c849c19a]: Si le déplacement automatique était éteint, le contrôle après sprint ferme et déplace les tickets, et les nomme.
- `automation-off-is-said` [54ef7b8f]: L’outil de diagnostic signale un déplacement automatique éteint, et où l’allumer.
