# La gestion des formulaires [cdd91616]

- `value` [80058350]: Pour une application web avec saisies, les formulaires doivent se décrire par un schéma, enregistrer leurs champs et lire leur état par une seule bibliothèque. Mêler des requêtes directes sur la page fait perdre l'état sans prévenir et double les envois sur les clics rapides.
- `measure` [8f7786ff]: Rien ne compte encore les formulaires qu'un projet livre par la bibliothèque.
- `react-only, documentation-is-the-single-source` [615468a8]: Le module ne vise que React et ne garde que les règles énoncées par la documentation de la bibliothèque.
- `solid-forms` [fe0fc820]: Solide veut dire piloté par un schéma, des champs déclarés et un état lu par l'API de la bibliothèque. Les réponses sont taillées pour React, pas pour tous les frameworks.
- `anchored-in-every-form, controlled-is-a-regression` [b962c57e]: Chaque formulaire déclare un adaptateur de validation, enregistre ses champs et lit son état par la bibliothèque. Un champ contrôlé est une régression, sauf s'il est vraiment nécessaire.
- `no-dependency-on-zod, no-surface-of-its-own` [3c7c81db]: Le module n'exige aucune bibliothèque de validation particulière et n'a ni interface, ni donnée personnelle, ni accès privilégié au-delà de la validation.
- `resolver, registered-input` [2da5490c]: Un adaptateur de validation relie un schéma à la bibliothèque de formulaires. La bibliothèque possède les champs enregistrés, et le développeur possède les champs contrôlés.
- `two-registers, contribution-fields` [7d4f683d]: Les refus vont aux registres de l'écriture du code et de la relecture, pour React seul, avec un nom, une raison et un lien.
- `layout` [efbc13d5]: Le module a une règle par contribution, un savoir-faire d'audit de l'agent, puis sa fiche, son README et son journal des changements.
- `registration-detector, third-case-by-hand` [93d45234]: Un détecteur classe chaque champ selon qui le gère. Le cas vraiment contrôlé est « à relire à la main », pas refusé.
- `why-the-pin` [a61220c0]: Les règles ne valent que pour la version majeure épinglée, car la bibliothèque change d'API d'une majeure à l'autre.
- `resolver-required, registered-not-controlled, state-through-the-library, genuine-control-passes` [339154b0]: L'audit signale un formulaire sans adaptateur, un champ géré à la main ou un état lu dans la page, sauf les champs vraiment contrôlés.
- `source-and-version-cited` [99698422]: Le README cite le site de la bibliothèque avec sa version majeure à côté. Une citation sans version est signalée.
- `passes-the-gate` [eb7170a2]: Le contrôle de validation du dépôt passe, et il ne cite le module qu'une fois.
- `nothing-without-react` [b51c4bcd]: Un projet sans React ne reçoit aucune consigne de ce module.
