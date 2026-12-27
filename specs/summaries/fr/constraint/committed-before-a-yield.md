# Le travail est enregistré avant de rendre la main [5134d6c5]

- `protects` [8baf2afb]: Le travail fait avant une pause n'est pas perdu, et la relecture porte sur ce qui a vraiment été fait.
- `origin` [78b311e8]: L'outil qui fait tourner les agents peut supprimer leur dossier de travail pendant une pause.
- `commit-before-yield` [10bf3428]: Avant toute pause qui confie la suite à quelqu'un d'autre, l'exécution enregistre son travail sur la branche du ticket.
- `no-list-of-yields` [c2626fa0]: La règle vaut pour toute pause, même celles qu'aucune liste ne nomme encore.
- `the-branch-carries-the-work` [93e8d17d]: La branche porte le travail, et non la copie de travail, qui peut disparaître pendant une pause. Le travail non enregistré n'est pas un acquis.
- `uncommitted-is-not-reviewed` [4fa51aed]: La relecture porte sur la branche : le travail non enregistré n'est donc pas relu.
- `review-reads-a-commit` [5299f51d]: Au lancement d'une relecture, le travail est déjà sur la branche du ticket : le relecteur lit un commit.
- `any-other-yield-commits-too` [f418a073]: Toute autre remise de main se déroule de même : quand une exécution confie la suite, son travail est déjà sur la branche du ticket.
