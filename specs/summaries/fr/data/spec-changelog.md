# Le journal des changements d'une fonctionnalité [228911b6]

- `serves` [5a176758]: Vous voyez ce qui a changé dans une fonctionnalité, quand, et si cela casse quelque chose.
- `per-feature-only` [71d21679]: Seul l'ancien format, un dossier par fonctionnalité, a cette liste des changements. Les nouvelles spécifications gardent leur histoire dans Git.
- `origin` [8622f5ff]: Les types de changement viennent de « Keep a Changelog », une convention publique pour tenir ce journal.
- `an-entry` [40876852]: Une entrée par changement notable, les plus récents d'abord : la date, un titre d'une ligne, le ticket qui porte le changement, sa catégorie et s'il casse l'existant.
- `never-the-why, three-places-for-history` [844fc057]: Le journal ne dit jamais pourquoi, le ticket oui. Trois lieux : le journal pour quoi et quand, les commits pour qui, les tickets pour pourquoi et alternatives écartées.
- `only-what-exists-when-written` [dafd65ab]: Une entrée ne nomme que ce qui existe à son écriture : le ticket oui, pas la pull request. Un champ vide reçoit un espace réservé qui a l'air rempli.
- `one-change-per-entry` [43d21153]: Une entrée classe un seul changement. Un changement qui touche deux catégories fait deux entrées, sinon une étiquette serait fausse pour la moitié.
- `categories-in-the-catalogue` [46b4549c]: Pas traité ici : la liste des types de changement, que donne le catalogue du module.
- `no-reasoning-in-an-entry` [138d5496]: Une entrée donne la date, un titre, le ticket, la catégorie et si c'est cassant, sans aucune raison du changement.
- `issue-yes-pr-no` [b36b525c]: Une entrée porte le numéro du ticket, connu à l'écriture, jamais celui de la pull request, et aucun champ ne sert d'espace réservé.
- `two-categories-two-entries` [f3d5a301]: Un changement qui ajoute une règle et en modifie une autre produit deux entrées, chacune avec son titre propre.
