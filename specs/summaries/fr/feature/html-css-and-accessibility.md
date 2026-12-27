# HTML, CSS et accessibilité [b1825486]

- `### writing` [e7c081be]: Choisir le bon élément: Quoi utiliser dans une page pour que chacun puisse s’en servir.
- `### source` [7ab2ce2e]: Les sources et leurs licences: D’où viennent les règles et ce qu’il faut citer.
- `### shipping` [3aaedd0a]: Ce que le module fournit: Les refus qu’il ajoute et les fichiers qu’il contient.

- `value` [2bbe1738]: Pour qui publie une application web : des interfaces accessibles, alignées sur les recommandations du W3C et de Mozilla. Une `div` qui joue le rôle d'un bouton passe les contrôles visuels, échoue pour les technologies d'assistance, et aucun système de conception ne l'attrape.
- `measure` [4b21c322]: Aujourd'hui, rien ne compte les signalements déclenchés pendant la mise en œuvre.
- `the-principle` [063b5e7b]: Un élément sémantique prime sur ARIA s'il dit la même chose. Un widget prend l'élément de son usage, et les tests interrogent comme un lecteur d'écran.
- `cited-pages, attribution-travels` [9ff6af6b]: Chaque règle cite des pages de MDN ou du W3C, et la règle des tests aussi Testing Library. La licence exigée par chaque source suit la règle.
- `rotted-citation` [dda84c54]: Une source qui ne répond plus est signalée par l'audit, et la règle est réécrite sur une source vivante, au lieu d'être supprimée.
- `principle-pinned-not-content` [73fec375]: Le module n'épingle pas le contenu des sources, seulement le principe que chaque règle applique.
- `solid-accessibility` [05e8dd55]: Le module vise une accessibilité durable, fondée sur les spécifications et non liée à un framework.
- `anchored-in-the-tests` [a75e4708]: L'accessibilité se vérifie dans les tests du projet, quand vitest est détecté, par des requêtes par rôle ou libellé.
- `room-for-other-plugins` [f8321e78]: Cette fonctionnalité nomme le principe. Un module l’applique, et d’autres pourront s’ajouter.
- `composing-is-elsewhere` [91152981]: Hors champ : la façon dont un module déclare ses apports et le contrôle qu'il passe sont décrits ailleurs.
- `no-surface-of-its-own` [075fb266]: Cette fonctionnalité n'apporte ni interface, ni donnée personnelle, ni accès privilégié.
- `semantics` [39d52173]: Un élément tient un contrat avec les technologies d'assistance : annonce, activation au clavier, gestion du focus.
- `aria-role` [6ad4e608]: Un rôle ARIA permet à un élément non sémantique de suivre ce contrat, mais il faut le faire à la main.
- `two-registers` [e45c1f68]: Trois refus s’appliquent à l’écriture du code, et un à la relecture. Par défaut pour React et SolidJS, et chaque constat nomme sa source.
- `contribution-fields` [783e85d6]: Deux refus sont toujours obligatoires. Le troisième dépend d’un petit script qui cherche des tests.
- `conditional-on-vitest` [02497191]: La règle sur les tests ne vaut que si l’outil vitest et un fichier de test sont trouvés. Les deux autres valent toujours.
- `layout` [2208fc38]: Le module est un dossier : un script, des règles, deux listes d’éléments de page, un audit et ses fiches de description.
- `one-file-per-refusal` [b21e80dc]: Chaque refus a son fichier : ce qui est refusé, quoi écrire, pourquoi et ses sources.
- `semantic-over-aria` [1f4b5262]: Un bouton fait d'une `div` cliquable est signalé par l'audit, avec sa règle, une ligne sur ce qui manque, et une citation de MDN.
- `element-follows-purpose` [b7648938]: Un `span` stylé en bouton est signalé par l'audit : l'élément doit suivre l'usage, pas l'apparence, avec un renvoi au W3C.
- `accessible-queries-advised` [6371e13d]: Avec vitest et un test de composant, une consigne conseille les requêtes par rôle ou libellé, plutôt que par identifiant ou classe CSS.
- `silent-without-vitest` [d8e812ea]: Sans vitest ni test de composant, aucune consigne de ce type n'est ajoutée : le silence est voulu.
- `source-and-licence-cited` [66a70f5d]: Chaque règle du README porte sa source et sa ligne de licence, sinon elle est signalée.
- `passes-the-gate` [fb890788]: Le contrôle du dépôt passe, et le module n'apparaît qu'une fois dans la liste.
