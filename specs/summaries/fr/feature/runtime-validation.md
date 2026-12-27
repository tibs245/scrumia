# Vérifier les données à l'exécution [39e8b906]

- `### validating` [281766ca]: Ce qui est vérifié: Où les données sont contrôlées et ce que dit une erreur.
- `### auditing` [47347f42]: Comment les appels sont classés: Comment un script repère les vérifications peut-être inutiles.
- `### source` [cc9de169]: Documentation et version suivies: Quelle documentation les règles suivent, et pour quelle version.
- `### shipping` [c3e6942c]: Ce que le module fournit: Ce que le module ajoute au projet et contient.

- `value` [18ae1bdf]: Pour qui construit une application web qui reçoit des données non fiables, les types restent vrais à l'exécution, avec des erreurs claires. TypeScript s'arrête à la frontière de confiance, et le schéma rend cette confiance explicite.
- `measure` [6b49a4b8]: Rien ne compte aujourd'hui le nombre de frontières de confiance qu'un projet valide réellement.
- `schema-is-the-source-of-truth` [60e7f499]: Le type des données vient du schéma, la description des données attendues. Il n’est jamais écrit une seconde fois.
- `anchored-at-the-boundary` [823ec04b]: Les données sont vérifiées là où elles entrent dans l’application, pas à chaque étape interne.
- `errors-carry-a-message` [18f19b3a]: Quand une personne lit l’erreur, elle dit quel champ est faux. Les vérifications internes n’en ont pas besoin.
- `documentation-is-the-single-source` [cf1a8979]: Les règles suivent la documentation de Zod, la bibliothèque de vérification.
- `solid-validation` [8c65a7fa]: Le module vérifie les données comme la bibliothèque le documente, et non selon la mode ou l’habitude.
- `no-dependency-on-forms` [d017e4b8]: Les formulaires relèvent d’une autre fonctionnalité. Zod peut servir sans eux.
- `no-privileged-surface` [07752e1c]: La bibliothèque de vérification n’a ni écran, ni donnée personnelle, ni accès particulier.
- `trust-boundary, inferred-type` [62421e5f]: Les frontières de confiance échappent au système de types, comme un appel réseau. Le type inféré est celui que produit un schéma.
- `two-registers, scope-lives-in-the-composition` [86470e52]: Trois refus valent à l’écriture et à la relecture du code, et un audit est proposé. Le projet choisit le code visé.
- `layout` [f81cc746]: Le module contient un fichier par règle, un script de détection, un audit et ses fiches de description.
- `boundary-detector, detector-is-heuristic` [ece18fa6]: Un script classe chaque vérification : près de données entrantes, ou peut-être interne. Ce n’est qu’une piste à contrôler.
- `newer-major-reported` [cd3e6fb8]: Les règles valent pour une version majeure de Zod. Sur une plus récente, l’audit le dit et demande une mise à jour.
- `hand-written-twin-refused` [347f2d20]: Un constat est relevé quand un type écrit à la main répète la forme d'un schéma au lieu d'en découler.
- `messages-at-a-user-boundary, internal-schema-needs-no-message` [54bee631]: Un schéma qui lit une saisie utilisateur doit donner des messages par champ, un schéma purement interne n'en a pas besoin.
- `internal-parse-refused, boundary-parse-passes` [1e9fa50e]: Un constat est relevé pour une validation de valeurs construites dans le même module, pas pour une donnée venue d'une frontière.
- `source-and-version-cited` [59789607]: Le README cite la documentation de Zod avec sa version majeure à côté, sinon c'est un constat.
- `passes-the-gate` [a3a7659a]: Le contrôle de la place de marché passe, liste le module une seule fois, et aucune contribution ne nomme un module qui la consomme.
