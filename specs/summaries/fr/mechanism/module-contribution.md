# Ce qu'un module installé ajoute aux spécifications et au studio [8fd09b22]

- `serves` [9e2b9009]: Un module apporte ses règles, liens et écrans au projet, sans rien copier ni exécuter de code inconnu.
- `origin` [50f1a8d5]: Le propriétaire a voulu de simples réglages sur des pièces déjà prêtes dans le studio.
- `parts-ship-with-the-studio` [3c3369e1]: Le code d'une pièce fait partie du studio et ne sert que sur demande. Un module n'apporte jamais de code, et une pièce manquante s'ajoute pour tous.
- `a-module-configures` [63f15ac7]: Un module nomme les pièces qu'il veut, avec leurs réglages. Le projet les demande de la même façon, et ce qu'il demande passe en premier.
- `bricks` [bcd24aaa]: Un module livre contraintes, données et mécanismes, jamais une fonctionnalité. Le projet les inclut par leur nom, préfixé du module, et lit leur texte dans la version installée.
- `changed-at-its-source` [090a0db2]: Une brique d'un module ne se modifie pas dans le projet : une proposition qui la réécrit est refusée, et sa page dit quel module l'apporte.
- `offered-then-shown` [4ddd4297]: La ligne de commande propose à qui écrit toutes les briques des modules installés, et les écrans ne montrent que celles que le projet inclut.
- `data-only` [8a8b0b8e]: Ce qu'un module apporte est lu, jamais exécuté, sauf deux commandes connues : celle qui liste les modules, et celle qui lit les tickets.
- `nothing-when-absent` [d030064e]: Sans le module, ses briques, ses liens et ses écrans n'existent pas.
- `files` [797d5db6]: Le module déclare ses pièces dans `studio.json`, avec ses briques et leurs résumés par langue. Le projet règle les siennes sous `settings.studio`.
- `look` [3d5bc4db]: Chaque module donne son icône et sa couleur, qui distinguent ses règles, guides et liens du reste. Sans elles, il apparaît en gris.
- `same-answer-as-the-agents` [7b551582]: Les modules et réglages sont lus par la commande des agents, pour ne jamais diverger. Une fenêtre ouverte à la main lit autrement, et la relit au changement de configuration.
- `absent-leaves-no-trace` [e70d5a3f]: Un projet sans module, et sans rien nommer lui-même, ne demande rien à aucun outil et n'affiche aucune pièce.
- `unknown-part-is-said` [6f69d161]: Un module qui demande une pièce absente de ce studio est nommé avec elle, et tout le reste s'affiche.
- `not-installed-is-said` [d2254bf1]: Un module déclaré mais absent de cette machine est nommé une fois, et une fonctionnalité qui inclut une de ses briques est une erreur que le contrôle signale.
- `included-by-name` [114f3d56]: Une brique livrée par un module est lue dans ce module et pesée avec la fonctionnalité qui l'inclut par son nom.
- `look-that-cannot-be-drawn-is-said` [cc3738dc]: Une icône ou une couleur inconnue dans le look d'un module est signalée avec ce module, qui s'affiche en gris.
