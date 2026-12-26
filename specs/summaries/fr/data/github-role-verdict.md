# L'avis de relecture d'un rôle sur GitHub [b3525ef7]

- `serves` [ce0014d6]: Vous voyez si une relecture a vraiment eu lieu, sans croire l'exécutant sur parole.
- `origin` [7502b44d]: Lors d'un sprint d'août 2026, le compte rendu de l'exécutant sur les relectures s'est révélé peu fiable.
- `the-gate-is-elsewhere` [b88443c1]: Quand un verdict est dû, la relecture par rôle le dit. Ici, on dit seulement où il se trouve et comment on le lit.
- `fixed-format` [b8ede040]: Le format est fixe pour tous les rôles et tous les tickets. Un verdict qui ne le suit pas est lu comme absent.
- `posted-by-the-role, reported-from-the-comment` [8d30e7de]: C’est l’agent du rôle relecteur qui poste le verdict en fin de revue, jamais l’exécutant, et jamais le seul corps de la pull request.
- `sprint-fast-on-the-sprint-pull-request` [a6c1963d]: En `sprint-fast`, le verdict est un seul commentaire sur la pull request du sprint, posté par l’agent du rôle après la revue globale.
- `sprint-fast-names-the-pull-request, sprint-fast-not-copied-per-ticket` [999e63de]: Le numéro est celui de la pull request du sprint, et le verdict n’est recopié sur aucun ticket.
- `sprint-fast-read-once` [256f664a]: Le bilan lit ce verdict une seule fois, et sa présence ou son absence vaut pour tout le sprint.
- `sprint-fast-label` [3803bcb4]: Les tickets d’un sprint `sprint-fast` portent l’étiquette `process/sprint-fast`, posée par l’orchestrateur. Sans elle, une revue globale ressemble à une revue jamais faite.
- `shape` [76bb46d9]: Le numéro de la ligne est celui du ticket, ou celui de la pull request du sprint en `sprint-fast`.
- `in-the-role-format` [e7f4bc4f]: Le commentaire d’une revue lancée par le rôle suit son format : `Verdict:`, le numéro, puis la signature du rôle.
- `read-by-attribution` [0e17c3ca]: Le bilan retrouve le verdict par son préfixe et par la signature du rôle, pas par ce que dit l’exécutant.
- `absence-triggers-the-review` [9c4d0aca]: Hors `sprint-fast`, un ticket sans commentaire signé du rôle est renvoyé en relecture, quoi qu'en dise l'exécutant.
- `sprint-fast-tickets-labelled, sprint-fast-missed-label` [a92a7a53]: Chaque ticket d’un sprint `sprint-fast` porte l’étiquette. Sans elle, il est lu comme un ticket normal, et sa revue est dite non lancée.
- `sprint-fast-verdict-found` [2ec450bc]: En `sprint-fast`, après la revue globale, le bilan trouve le verdict signé par le rôle sur la pull request du sprint.
- `sprint-fast-body-only, sprint-fast-unsigned, sprint-fast-wrong-number` [0a02d1e7]: Est lu comme absent un verdict seulement dans le corps, sans signature du rôle, ou au numéro d’un ticket.
