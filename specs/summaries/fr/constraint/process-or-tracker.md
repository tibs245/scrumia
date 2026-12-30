# À quelle fonctionnalité revient une règle sur la livraison du code [aed16c2f]

- `protects` [d44dfee3]: Personne ne suit une copie dépassée d'une règle. Changer d'outil de tickets ne fait pas perdre la façon de travailler.
- `process-is-owned-by-dev-flow, process-governs` [f36ee604]: Seule la spécification du processus fixe comment un ticket devient une modification à relire. Si un outil diverge, la règle du processus l'emporte.
- `tracker-traces-it` [3861e69c]: L'outil de suivi montre chaque étape sur ses tickets, et l'outil qui garde le code la montre sur la pull request. Aucun ne définit le processus.
- `replacement-test` [5cdfec3c]: Imaginez des tickets dans des fichiers et du code sans pull request. Une règle qui tient est du processus. Vidée de sens sans le tableau, elle est de l'outil de suivi ; sans la pull request, de l'outil du code.
- `one-statement-at-a-time, one-side-only` [f15dd863]: Appliquez ce test à une seule affirmation à la fois, en découpant toute règle à deux réponses, et écrivez chaque règle d'un seul côté.
- `examples-of-process, examples-of-tracker` [6a54174c]: Une branche par ticket et une relecture avant fusion restent vraies. Déplacer une colonne n'a pas de sens sans tableau, ni relier une pull request à son ticket sans pull request.
- `specs-not-modules` [cab4841d]: Il s'agit de fichiers de spécification, pas de modules. Chaque fonctionnalité dit quel module la porte.
- `the-tracker-is-corrected` [59f639c6]: Si un outil de suivi contredit le processus, la règle du processus tient et celle de l'outil est corrigée.
- `filed-on-one-side` [a1909943]: Une règle nouvelle est classée à un seul endroit : le processus si elle tient mot pour mot, sinon le seul outil sans lequel elle ne veut rien dire.
