# La gestion des formulaires [cdd91616]

- `### writing` [ef2162ae]: Comment un formulaire s’écrit: Ce que chaque formulaire fait de ses vérifications, champs et valeurs.
- `### auditing` [52899a74]: Comment les champs sont classés: Comment l’audit voit qui gère chaque champ.
- `### source` [cc9de169]: Documentation et version suivies: Quelle documentation les règles suivent, et pour quelle version.
- `### shipping` [c3e6942c]: Ce que le module fournit: Ce que le module ajoute au projet et contient.

- `value` [80058350]: Pour une application web avec saisies, les formulaires doivent se décrire par un schéma, enregistrer leurs champs et lire leur état par une seule bibliothèque. Mêler des requêtes directes sur la page fait perdre l'état sans prévenir et double les envois sur les clics rapides.
- `measure` [8f7786ff]: Rien ne compte encore les formulaires qu'un projet livre par la bibliothèque.
- `react-only` [f172e3d3]: Le module ne sert que pour React. Ses règles ne valent pas pour les autres outils d’interface.
- `documentation-is-the-single-source` [ef319f63]: Les règles suivent la documentation de React Hook Form, la bibliothèque de formulaires.
- `solid-forms` [f7d64f2c]: Le module suit ce que documente la bibliothèque, pas les habitudes. Ses réponses sont faites pour React.
- `anchored-in-every-form, controlled-is-a-regression` [4fcd9966]: Chaque formulaire a une seule série de vérifications, et la bibliothèque gère ses champs et leur état. Un champ géré à la main est un recul, sauf vrai besoin.
- `no-dependency-on-zod` [8d61b436]: Aucune bibliothèque de vérification n’est imposée. Zod est celle à essayer en premier.
- `no-surface-of-its-own` [61e14580]: Le module n’a ni écran ni donnée personnelle. Il ne donne aucun accès particulier.
- `resolver, registered-input` [2da5490c]: Un adaptateur de validation relie un schéma à la bibliothèque de formulaires. La bibliothèque possède les champs enregistrés, et le développeur possède les champs contrôlés.
- `two-registers` [4a9edb0f]: Trois refus s’appliquent à l’écriture du code, et un à la relecture. Le projet choisit où, en général avec React.
- `contribution-fields` [d369fdca]: Les trois refus portent sur les vérifications, les champs et la lecture du formulaire. Tous sont obligatoires.
- `layout` [16a8527f]: Le module garde un fichier par règle, un audit, ses fiches de description et un journal des changements.
- `registration-detector, third-case-by-hand` [93d45234]: Un détecteur classe chaque champ selon qui le gère. Le cas vraiment contrôlé est « à relire à la main », pas refusé.
- `why-the-pin` [a61220c0]: Les règles ne valent que pour la version majeure épinglée, car la bibliothèque change d'API d'une majeure à l'autre.
- `resolver-required, registered-not-controlled, state-through-the-library, genuine-control-passes` [ab7c04e2]: L'audit signale un formulaire sans adaptateur, un champ géré à la main ou un état lu dans la page, sauf les champs vraiment contrôlés.
- `source-and-version-cited` [99698422]: Le README cite le site de la bibliothèque avec sa version majeure à côté. Une citation sans version est signalée.
- `passes-the-gate` [eb7170a2]: Le contrôle de validation du dépôt passe, et il ne cite le module qu'une fois.
- `nothing-where-not-listed` [4e7a9e6a]: Une application qui ne liste pas ce module n'en reçoit aucune consigne.
- `sent-once, pressed-twice` [c15c4996]: Appuyer deux fois n'envoie pas un formulaire deux fois.
