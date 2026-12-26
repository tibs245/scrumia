# Vérifier les données à l'exécution [39e8b906]

- `value` [18ae1bdf]: Pour qui construit une application web qui reçoit des données non fiables, les types restent vrais à l'exécution, avec des erreurs claires. TypeScript s'arrête à la frontière de confiance, et le schéma rend cette confiance explicite.
- `measure` [6b49a4b8]: Rien ne compte aujourd'hui le nombre de frontières de confiance qu'un projet valide réellement.
- `schema-is-the-source-of-truth, anchored-at-the-boundary` [3cb81527]: Le type est dérivé du schéma, messages d'erreur compris, et la validation ne porte que là où entrent des données non fiables.
- `documentation-is-the-single-source` [b9f59c12]: Une règle que la documentation de Zod n'énonce pas n'a pas sa place dans le module.
- `solid-validation` [9640c4ef]: Le module enseigne la validation telle que la bibliothèque la documente, et non selon la mode ou les habitudes.
- `no-dependency-on-forms, no-privileged-surface` [69ed252a]: Le module ne dépend ni du module de formulaires ni de l'accessibilité, et la bibliothèque n'a ni interface, ni donnée personnelle, ni point d'entrée privilégié.
- `trust-boundary, inferred-type` [62421e5f]: Les frontières de confiance échappent au système de types, comme un appel réseau. Le type inféré est celui que produit un schéma.
- `two-registers, scope-lives-in-the-composition` [09490400]: Les règles alimentent les registres d'implémentation et de relecture, et c'est le projet, par les modules qu'il choisit, qui fixe le code visé.
- `layout` [a8442914]: Le module contient un fichier par règle, un script de détection, un savoir-faire d'audit et sa documentation.
- `boundary-detector, detector-is-heuristic` [dfc96696]: Un détecteur classe chaque appel en frontière ou en interne, mais son verdict n'est qu'une piste à vérifier à la main.
- `newer-major-reported` [fb39588f]: Les règles suivent une version majeure de Zod figée : sur une version plus récente, l'audit signale l'écart et demande une mise à jour.
- `hand-written-twin-refused` [063b8b11]: Un constat est relevé quand un type écrit à la main répète la forme d'un schéma au lieu d'en découler.
- `messages-at-a-user-boundary, internal-schema-needs-no-message` [368c90c4]: Un schéma qui lit une saisie utilisateur doit donner des messages par champ, un schéma purement interne n'en a pas besoin.
- `internal-parse-refused, boundary-parse-passes` [24b692cb]: Un constat est relevé pour une validation de valeurs construites dans le même module, pas pour une donnée venue d'une frontière.
- `source-and-version-cited` [59789607]: Le README cite la documentation de Zod avec sa version majeure à côté, sinon c'est un constat.
- `passes-the-gate` [a3a7659a]: Le contrôle de la place de marché passe, liste le module une seule fois, et aucune contribution ne nomme un module qui la consomme.
