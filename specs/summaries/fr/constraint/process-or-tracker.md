# À quelle fonctionnalité revient une règle sur la livraison du code [aed16c2f]

- `protects` [d44dfee3]: Personne ne suit une copie dépassée d'une règle. Changer d'outil de tickets ne fait pas perdre la façon de travailler.
- `process-is-owned-by-dev-flow, process-governs` [f36ee604]: Seule la spécification du processus fixe comment un ticket devient une modification à relire. Si un outil diverge, la règle du processus l'emporte.
- `tracker-traces-it` [bed5a3c8]: L'outil de suivi montre chaque étape du processus comme un élément concret sur son outil, et ne définit pas le processus.
- `replacement-test` [889b0716]: Imaginez un outil sur fichiers, sans pull request ni tableau. Une règle qui tient est du processus, une règle vidée de sens est de l'outil.
- `one-statement-at-a-time, one-side-only` [f15dd863]: Appliquez ce test à une seule affirmation à la fois, en découpant toute règle à deux réponses, et écrivez chaque règle d'un seul côté.
- `examples-of-process, examples-of-tracker` [951412e9]: Une branche par ticket et une relecture avant fusion restent vraies. Pull requests et déplacements de colonnes n'ont de sens que sur un outil.
- `specs-not-modules` [445902e6]: Il s'agit de fichiers de spécification, pas de modules. Un module de suivi peut appliquer le cycle, tandis que la spécification du processus le décrit.
- `the-tracker-is-corrected` [59f639c6]: Si un outil de suivi contredit le processus, la règle du processus tient et celle de l'outil est corrigée.
- `filed-on-one-side` [871c6af8]: Une règle nouvelle est classée d'un seul côté : celui du processus si elle tient mot pour mot, sinon celui de l'outil.
