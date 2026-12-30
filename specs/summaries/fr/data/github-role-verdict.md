# L'avis de relecture d'un rôle sur GitHub [b3525ef7]

- `### posting` [5f8d9a0e]: Le commentaire d'avis: Sa forme fixe, qui le publie et comment on le lit.
- `### sprint-fast` [e8b76335]: En sprint rapide: Un seul avis pour tout le sprint.

- `serves` [c9eb1cc8]: Vous voyez si une relecture a vraiment eu lieu, sans croire l'agent sur parole.
- `origin` [6c864cf1]: Lors d'un sprint, on ne pouvait pas savoir si les relectures avaient vraiment eu lieu.
- `the-gate-is-elsewhere` [b88443c1]: Quand un verdict est dû, la relecture par rôle le dit. Ici, on dit seulement où il se trouve et comment on le lit.
- `fixed-format` [b8ede040]: Le format est fixe pour tous les rôles et tous les tickets. Un verdict qui ne le suit pas est lu comme absent.
- `posted-by-the-role, reported-from-the-comment` [8d30e7de]: C’est l’agent du rôle relecteur qui poste le verdict en fin de revue, jamais l’exécutant, et jamais le seul corps de la pull request.
- `on-the-pull-request` [9bdc17a2]: Le verdict est sur la pull request, où que soient les tickets : là, GitHub dit qui l'a écrit et ce que ce compte a le droit de faire.
- `names-what-was-read` [40bff5a8]: Il nomme la dernière version du changement que le rôle a lue, et ne dit rien de ce qui s'ajoute ensuite.
- `former-place` [d2637f72]: Les anciens verdicts écrits sur des tickets se retrouvent encore, mais ne laissent plus un changement fusionner seul. On dit à la personne pourquoi il attend.
- `sprint-fast-names-the-pull-request` [b3d9912b]: En sprint rapide, le verdict est sur la pull request du sprint et la nomme, pas celle d'un ticket.
- `sprint-fast-read-once` [414c1c61]: Cet avis est lu une fois, et il vaut pour tous les tickets du sprint.
- `shape` [439074a9]: Deux lignes : le verdict avec le numéro de sa pull request, puis la version qui a été lue.
- `in-the-role-format` [afff453a]: Une pull request relue porte un commentaire du rôle lui-même, avec l'avis, son numéro, la version lue et la signature.
- `read-by-attribution` [e69e9d2b]: Le bilan retrouve le verdict par son préfixe et par la signature du rôle, pas par ce que dit l’exécutant.
- `sprint-fast-body-only, sprint-fast-unsigned, sprint-fast-wrong-number` [99ff521a]: Est lu comme absent un verdict seulement dans le corps, sans signature du rôle, ou au numéro d’un ticket ou d'une autre pull request.
- `verdict-on-the-ticket-alone` [24c52f18]: Un verdict sur le ticket seul compte comme une relecture qui n'a pas eu lieu.
