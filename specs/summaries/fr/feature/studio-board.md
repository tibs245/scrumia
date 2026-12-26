# Le studio : les tickets du projet [f5c4f595]

- `value` [e3665e0e]: Pour qui suit le travail, ce qui est prêt, en cours et terminé s'affiche à côté des spécifications, sans passer par le suivi.
- `measure` [807556ef]: Pas encore mesuré : on demande si la personne ouvre encore le suivi pour savoir où en sont les choses.
- `shown-the-trackers-way` [567cd391]: Colonnes, ordre et noms viennent du suivi, vides ou nouvelles comprises. Le projet choisit colonnes ou sprints en premier, et vous changez ce choix en lisant.
- `read-only` [ce4ff0a5]: Rien ne se modifie ici. Un ticket s'ouvre dans votre navigateur, où il peut être modifié.
- `only-when-opened` [5f4c613e]: Le suivi n'est interrogé qu'à l'ouverture des tickets ou à une relecture demandée, jamais avant. Aucune copie n'est gardée, car elle montrerait ceux d'hier comme ceux d'aujourd'hui.
- `tied-by-name` [1b923c2a]: Un ticket concerne les briques nommées dans son titre ou texte, anciens chemins compris. Une brique citée pour attendre ou être revérifiée ne compte pas.
- `by-sprint` [c3316549]: Par sprint, la plus proche d'abord, sans sprint en dernier. Chaque ticket affiche son numéro, ses étiquettes, et sa colonne ou son sprint, celui que le tri ne prend pas.
- `read-time-said` [4c21fdf5]: La page dit quand elle a été lue et propose de relire. Si la relecture échoue, elle dit pourquoi et garde ce qu'elle avait, avec son heure.
- `nothing-silently-missing` [fd084bb0]: Les tickets finis sont cachés jusqu'à demande, et la page le dit. Fermés non aboutis et discussions restent à part, sous leur nom. Une lecture partielle garde les deux nombres.
- `tickets-of-a-feature` [90a338e7]: Une fonctionnalité ou brique partagée affiche ses tickets avec colonne et sprint, ou dit quoi écrire pour en rattacher un. Sans module de suivi, cet onglet n'existe pas.
- `setting` [0570a88e]: Les tickets viennent de GitHub, fournis par le module, et le projet choisit tableau ou sprints dans les réglages du studio.
- `one-reader` [bdf7780e]: Le connecteur lit le tableau avec la même commande que les agents, et en affiche la réponse. Il lui faut `gh`, connecté avec le droit de lire les projets.
- `no-tracker-no-view` [d38fe601]: Sans module de suivi, aucune vue ne parle de tickets, même si le projet a choisi leur affichage.
- `nothing-asked-before` [1bb6b812]: Ouvrir le studio et lire les autres écrans ne sollicite pas le suivi.
- `columns-then-sprints` [781f8a2e]: Avec des tickets dans deux colonnes et deux sprints, chacun se trouve dans sa colonne, puis dans son sprint.
- `failure-keeps-the-last, partial-is-said` [3681212f]: Une relecture ratée affiche sa raison et garde les tickets à l'écran. Une réponse plus courte que le tableau garde les deux nombres pour la page.
- `only-its-own` [f1c67c3c]: À l'ouverture des tickets d'une fonctionnalité, seul celui qui la nomme apparaît.
- `recheck-is-not-its-work` [2dbf2e76]: Un ticket de proposition sur une brique partagée, qui liste des fonctionnalités à revérifier, appartient à la brique et à aucune de ces fonctionnalités.
