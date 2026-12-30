# Ce qu'un module installé ajoute aux spécifications et au studio [8fd09b22]

- `### bringing` [99e44195]: Apports d'un module: Ses règles, ses réglages et son apparence.
- `### parts` [4b7c3312]: Parties du studio: Ce qu'un module peut activer, et ce qu'il ne peut jamais faire.
- `### missing` [ba73f4dd]: Quand un module manque: Ce qui vous est dit, et ce qu'il faut réparer.

- `serves` [9e2b9009]: Un module apporte ses règles, liens et écrans au projet, sans rien copier ni exécuter de code inconnu.
- `origin` [50f1a8d5]: Le propriétaire a voulu de simples réglages sur des pièces déjà prêtes dans le studio.
- `parts-ship-with-the-studio` [3c3369e1]: Le code d'une pièce fait partie du studio et ne sert que sur demande. Un module n'apporte jamais de code, et une pièce manquante s'ajoute pour tous.
- `a-module-configures` [63f15ac7]: Un module nomme les pièces qu'il veut, avec leurs réglages. Le projet les demande de la même façon, et ce qu'il demande passe en premier.
- `bricks` [bcd24aaa]: Un module livre contraintes, données et mécanismes, jamais une fonctionnalité. Le projet les inclut par leur nom, préfixé du module, et lit leur texte dans la version installée.
- `changed-at-its-source` [090a0db2]: Une brique d'un module ne se modifie pas dans le projet : une proposition qui la réécrit est refusée, et sa page dit quel module l'apporte.
- `offered-then-shown` [4ddd4297]: La ligne de commande propose à qui écrit toutes les briques des modules installés, et les écrans ne montrent que celles que le projet inclut.
- `data-only` [9c72a09e]: Ce qu'un module apporte est lu, jamais exécuté. Pour trouver et installer les modules, le studio lance une seule commande connue.
- `missing-module-names-who-loses` [6e08e9bd]: Un module absent est dit en une ligne, avec la raison et les fonctionnalités qui perdent des règles. Si la liste est illisible, aucun n'est accusé.
- `nothing-when-absent` [d030064e]: Sans le module, ses briques, ses liens et ses écrans n'existent pas.
- `files` [c25c8873]: Le module déclare ses pièces dans `studio.json`, dont la maturité, avec ses briques et leurs résumés par langue. Le projet règle les siennes sous `settings.studio`.
- `says-of-itself` [292b4217]: Un module dit à quoi il sert, ses commandes et ses réglages, dans chaque langue.
- `look` [72220365]: Chaque module donne une icône et une couleur. Sans elles, ou si elles sont inconnues, il apparaît en gris.
- `same-answer-as-the-agents` [3b7c8e9b]: Les modules et réglages sont lus par le code de la commande des agents, pour ne jamais diverger. Une fenêtre ouverte à la main demande à Claude Code où ils sont, et les relit au changement de configuration, ou tant que quelque chose n'a pas pu être lu.
- `absent-leaves-no-trace` [e70d5a3f]: Un projet sans module, et sans rien nommer lui-même, ne demande rien à aucun outil et n'affiche aucune pièce.
- `unknown-part-is-said` [6f69d161]: Un module qui demande une pièce absente de ce studio est nommé avec elle, et tout le reste s'affiche.
- `not-installed-is-said` [d2254bf1]: Un module déclaré mais absent de cette machine est nommé une fois, et une fonctionnalité qui inclut une de ses briques est une erreur que le contrôle signale.
- `withdrawn-names-the-features` [9eb7ed18]: Quand un marché retire un module, le studio le nomme, dit quoi faire, et liste les fonctionnalités qui utilisaient ses règles, même à travers une autre brique.
- `unread-list-blames-none` [31fb4e92]: Quand la liste des modules ne peut pas être lue, aucun module n'est dit manquant.
- `included-by-name` [114f3d56]: Une brique livrée par un module est lue dans ce module et pesée avec la fonctionnalité qui l'inclut par son nom.
- `look-that-cannot-be-drawn-is-said` [cc3738dc]: Une icône ou une couleur inconnue dans le look d'un module est signalée avec ce module, qui s'affiche en gris.
- `unknown-part-named` [e227a9fe]: Un module qui demande ce que le studio n'a pas est nommé. Le reste s'affiche.
- `missing-module-to-repair` [bfd232de]: Il est à réparer si une fonctionnalité perd des règles ou si le module est retiré. Les réparations passent en premier.
