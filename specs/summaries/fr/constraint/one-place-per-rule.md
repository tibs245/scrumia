# Une règle est écrite à un seul endroit [0abdb27b]

- `protects` [4660d5e7]: Sans elle, on corrige une copie, on oublie les autres, et quelqu'un travaille avec une règle périmée.
- `origin` [5955f129]: Trois spécifications répétaient les mêmes règles : en corriger une laissait les deux autres fausses.
- `include-never-copy` [1602d152]: Une règle que plusieurs fonctionnalités suivent est une brique à part, incluse par son nom. Une autre valeur passe en paramètre, sans réécrire la règle.
- `what-is-shared-is-true-everywhere` [6313bcbb]: Une brique partagée ne dit que ce qui vaut partout. Ce qui n'en concerne qu'une reste chez elle, sinon la règle se trompe.
- `not-shared-for-one` [2fd57e75]: Une brique naît quand une deuxième fonctionnalité en a besoin, ou quand une partie se lit seule. Découper plus coûte un saut sans rien gagner.
- `long-repeat-refused` [7e24b806]: Deux faits de huit mots ou plus, au même texte, font échouer la vérification, qui nomme les deux.
