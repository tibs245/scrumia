# Un sprint de la feuille de route [2461c85e]

- `serves` [1ef424be]: Pour chaque lot de tickets, vous voyez le but, l'avancée et ce que vous pourrez essayer.
- `name, order` [5d63a007]: Un sprint a un nom non vide qui le désigne, et un numéro d'ordre entier, unique dans le projet.
- `objective, testable` [ed5b0561]: L'objectif est un texte non vide. La liste des essais montre ce qu'une personne pourra vraiment tester, pas seulement ce qui est codé.
- `source` [694e8828]: La source est de type jalon, tickets, colonne ou autre, avec une référence non vide.
- `tickets` [9ac56568]: La liste de tickets n'est pas vide. Chaque ticket a un numéro positif unique dans le sprint, un titre, une description et son statut.
- `state, resolved` [6baab381]: L'état est planifié, en cours ou terminé. La date de dernière mise à jour est posée par le module, jamais donnée par l'agent.
- `a-lot` [5c14d45f]: Un lot est ce que vous demandez de prendre en compte : jalon, numéros de tickets, colonne ou autre. Un sprint en est un, enregistré avec sa source.
- `not-the-sprint-of-dev-flow` [8d566a48]: Ce n'est pas le sprint du flux de développement, exécuté sur sa branche. Un sprint de feuille ne l'est jamais, et un lot ainsi exécuté n'y figure pas forcément.
- `order-is-unique` [3a4f0601]: Un nouveau nom qui prend le numéro d'un autre sprint est refusé, en citant cet autre. Un sprint déjà connu garde son numéro.
- `testable-never-silently-empty` [5970543d]: Une liste d'essais vide doit dire que rien n'est testable, et cette phrase ne va jamais avec une liste non vide. Sinon c'est refusé.
- `form-not-truth` [b745f30e]: Le module vérifie la forme de la liste d'essais, pas sa vérité : juger si elle est vraie revient à l'agent et à la personne qui lit.
- `recorded-by-name` [1bdedbd9]: Un sprint enregistré sous un nom existant remplace l'ancien en entier. Sous un nouveau nom, il est ajouté. Chaque enregistrement remet l'heure à jour.
- `older-shape` [a5934b12]: Un sprint stocké dans une ancienne forme, incomplète, affiche ce qu'il a et dit ce qui manque, sans échouer.
- `replaced-by-name` [86eff863]: Un sprint enregistré à nouveau sous le même nom n'affiche que son dernier objectif, et les deux sprints restent visibles.
- `malformed-refused, same-order-refused` [8031221e]: Un appel mal formé, ou un nom qui prend un numéro déjà utilisé, est refusé avec sa raison, sans rien stocker.
- `nothing-testable-said` [690c69fa]: Une liste d'essais vide doit dire que rien n'est testable, sinon elle est refusée. Le volet l'écrit alors en mots.
- `older-shape-draws` [d82ae852]: Un sprint stocké avec seulement un nom, un ordre et un objectif s'affiche, en disant que sa source et ses essais manquent.
- `overwrite` [3a37f70b]: Dit que l'état l'emporte sur des tickets qui le contredisent. Jamais donné autrement.
