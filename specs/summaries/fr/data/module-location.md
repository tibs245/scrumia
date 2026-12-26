# Où se trouve un module [aea71eae]

- `serves` [38e56548]: Un module peut servir un seul projet, tous les vôtres, ou tout le monde.
- `marketplace` [d5858083]: Pour un besoin de tous les utilisateurs de ScrumIA, le module vit sur la marketplace, que chacun peut déclarer. Sa source est son propriétaire et son dépôt.
- `shared-checkout` [7f1bc5d1]: Pour le besoin d'une personne sur tous ses projets, le module vit dans un dossier partagé que chaque machine désigne pour elle-même. Sa source est partagée.
- `inside-the-project` [ebea77ad]: Pour un besoin de ce seul projet, le module vit dans un dossier modules à côté de la configuration. Sa source est locale.
- `exactly-one` [b5ce0b83]: Un module vit dans un seul de ces trois lieux.
- `location-is-not-a-slot` [3e8df621]: Ce lieu n'est ni un emplacement ni une source. Un module occupe au plus un emplacement.
- `narrowest-first` [cf01d604]: Du plus étroit au plus large : le projet, un dossier partagé, puis la marketplace.
- `declared-outside-its-tree` [16feb999]: Sa provenance vient de la configuration de chaque projet, ou pour la marketplace de sa propre fiche, jamais du module lui-même.
