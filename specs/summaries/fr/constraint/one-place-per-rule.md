# Une règle est écrite à un seul endroit [0abdb27b]

- `protects` [4660d5e7]: Sans elle, on corrige une copie, on oublie les autres, et quelqu'un travaille avec une règle périmée.
- `origin` [5955f129]: Trois spécifications répétaient les mêmes règles : en corriger une laissait les deux autres fausses.
- `include-never-copy` [1602d152]: Une règle que plusieurs fonctionnalités suivent est une brique à part, incluse par son nom. Une autre valeur passe en paramètre, sans réécrire la règle.
- `what-is-shared-is-true-everywhere` [6313bcbb]: Une brique partagée ne dit que ce qui vaut partout. Ce qui n'en concerne qu'une reste chez elle, sinon la règle se trompe.
- `not-shared-for-one` [2170b0df]: Une brique naît quand une deuxième fonctionnalité en a besoin, ou quand une partie répond seule à une question. Découper plus coûte un saut sans rien gagner.
- `nearest-to-its-users` [7a65057a]: Ce que des fonctionnalités partagent se range au plus près d'elles : la seule qui l'utilise, leur parent commun, ou leur domaine. La place est calculée à chaque fois, elle n'est donc jamais périmée.
- `long-repeat-refused` [7e24b806]: Deux faits de huit mots ou plus, au même texte, font échouer la vérification, qui nomme les deux.
- `place-follows-its-users` [235eb9a9]: Quand une fonctionnalité d'un autre domaine se sert d'une brique, sa place change toute seule, et la vérification demande si c'est voulu.
- `generic-on-purpose` [162ddb71]: Ce qui sert à plusieurs domaines dit pourquoi c'est voulu pour tout le produit. Sinon, la vérification pose la question.
