# Des modules à assembler [06f4658b]

- `### adopting` [0c2008a6]: Prendre un module: Comment un projet obtient un module, et d'où il vient.
- `### connecting` [13e294f9]: Comment les modules se relient: Comment un agent apprend ce que chaque module apporte.
- `### words` [32d729ff]: Les mots employés: Ce que veut dire chaque mot du sujet.

- `value` [4347b94b]: Un projet prend seulement les modules dont il a besoin, pas toute la méthode.
- `measure` [def9d724]: Pas mesuré : personne ne compte quels modules les projets utilisent.
- `routing-first` [36c41284]: La liste des modules montre à l'agent où trouver l'essentiel, pour qu'il lise peu.
- `paths-outside-apps` [86bc439a]: Ce qui fait partie du produit sans être une application est listé dans les réglages. Chaque chemin listé reçoit une phrase : suivre le code voisin. Une liste mal écrite est signalée.
- `documentation-and-data, no-capability-registry` [5f43e271]: Les modules se relient par la documentation et les données, jamais par une recherche cachée, comme un registre de capacités.
- `claude-md-table, directive-table-later` [eddeec03]: Le tableau de `CLAUDE.md` liste les modules branchés, écrit une seule fois. Le tableau des consignes se calcule à la demande, une fois la tâche connue.
- `declared-not-copied, native-marketplace` [4a2c6be7]: Un projet prend un module en l'inscrivant, sans jamais le copier. La boutique de Claude Code livre les modules.
- `one-repo-one-marketplace` [36687a3f]: Les modules de ScrumIA viennent d'un dépôt unique, qui sert aussi de marketplace : un changement, une pull request. Un module tiers peut déclarer sa propre source.
- `role-ships-with-its-capability` [7ab039ad]: Un module peut apporter le rôle qui veille sur son sujet. Ce rôle rejoint la liste unique des rôles, avec le nom du module.
- `versioning-elsewhere, module-contracts-elsewhere` [109d3029]: Hors champ : les versions, la migration et les réglages propres à chaque module. Cette fonctionnalité établit seulement qu'un module peut être branché dans un projet.
- `summary-accuracy-unchecked` [f175c5e3]: Hors champ : rien ne peut dire si le résumé d'une consigne correspond encore à son fragment, et aucun contrôle n'est prévu.
- `no-interface` [abf3660f]: Cette fonctionnalité n'a pas d'écran propre : les pages du site présentent les modules choisis, sans les mettre en œuvre.
- `schema-ships-with-the-skill` [ca53b8b4]: La référence champ par champ des fichiers de données est livrée avec l'outil installé, et non ici, pour rester fidèle à sa version.
- `slot` [8ce8dce8]: Un emplacement est une question que le projet tranche une à une, et non une unité du mécanisme.
- `register` [9e1df10c]: Un registre est un point d'extension qui reçoit autant de réponses que le projet en a, et non un déclencheur.
- `directive, fragment` [31c8c705]: Une consigne est une ligne du tableau, et son fragment est le fichier qu'elle désigne, d'une seule portée et d'un seul but.
- `extension-is-not-coverage, no-area` [e445fbff]: « Extension » ne veut pas dire couverture : déclarer suffit. « Zone » sonne comme un titre de section et perd la question.
- `lives-in-the-kernel` [526decc0]: Le mécanisme vit dans le module noyau. Chaque module déclare ses ouvertures et ses apports dans ses propres fichiers.
- `third-party-plugs-in` [3147b942]: Un module tiers se livre depuis son propre dépôt et ne suppose aucun autre module. Il peut aussi ouvrir un registre qu'aucun module n'avait.
- `role-found-through-one-list` [caa1b111]: Le rôle permanent d'un module figure dans la liste unique des rôles, avec le module qui le fournit.
- `paths-outside-apps-are-declared` [33878ae0]: Un projet qui liste des chemins obtient une phrase pour chacun, avec le chemin exact et la même convention qu'une application sans module. Un projet sans liste n'en obtient aucune.
