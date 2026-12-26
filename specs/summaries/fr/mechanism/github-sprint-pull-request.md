# La pull request du sprint sur GitHub [bf87a2c8]

- `serves` [2792f424]: Pendant un sprint, vous voyez son plan à un seul endroit, et ses tickets se ferment ensemble.
- `origin` [46413216]: Le plan du sprint devait être écrit quelque part avant le premier ticket : la pull request s'ouvre donc tôt.
- `ticket-targets-the-sprint-branch, ticket-only-references` [0a2099d6]: Pendant un sprint, la pull request d’un ticket vise la branche du sprint et cite le ticket, sans mot-clé de fermeture.
- `sprint-closes-every-ticket` [47fd834b]: La pull request du sprint porte une ligne de fermeture par ticket, et les tickets se ferment à sa fusion.
- `opened-as-a-draft-at-design` [bf74d2b9]: La pull request du sprint s’ouvre en brouillon dès le commit de conception, avant la première copie de travail.
- `completed-at-the-gather` [a839027f]: Au bilan, les fermetures s’ajoutent à ce même brouillon, qui devient prêt à relire, sans nouveau numéro.
- `not-opened-at-the-gather` [2f877c54]: Ouvrir la pull request seulement au bilan laisse la conception du sprint sans support, ce qui est un échec.
- `ticket-pull-request-in-a-sprint, keyword-on-a-ticket-refused` [94abcdca]: Une pull request de ticket vise la branche du sprint, cite son ticket, et tout mot-clé de fermeture la rend non conforme.
- `one-close-per-ticket, close-doubled-or-missing` [fa009f95]: La pull request du sprint porte une fermeture par ticket, ni doublée ni oubliée.
- `draft-before-the-first-worktree` [a855180b]: Avant la première copie de travail, un brouillon de pull request existe, avec l’ordre du sprint et ses conditions.
- `same-pull-request-at-the-gather` [d5b67360]: Au bilan, c’est ce même brouillon qui reçoit les fermetures et passe prêt : aucune seconde pull request n’est ouverte.
