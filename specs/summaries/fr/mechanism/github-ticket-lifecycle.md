# La vie d'un ticket sur le tableau GitHub [1f86bfc5]

- `card-only-for-work` [8000fe19]: Un ticket qui est du travail a une carte, un autre n’en a pas. Sans carte, il n’apparaît dans aucune lecture du tableau.
- `tickets-only` [4255f1e7]: Ce cycle ne concerne que les tickets : une discussion n’a pas de carte et n’entre dans aucune colonne.
- `reservation-needs-its-card` [5e35a119]: Une réserve posée en revue n’est traitée qu’une fois son ticket porté par une carte.
- `no-status-is-its-own-group` [74e7f22d]: Une carte fraîchement ajoutée n’a aucun statut, pas même Backlog, tant que personne ne la place. Le tableau la range à part.
- `flow-step-not-column` [449de385]: L’agent déplace une carte par étape du flux, jamais par colonne, sauf au premier classement dans Backlog.
- `closed-keeps-its-status` [3e9d854b]: Fermer un ticket ne déplace pas sa carte, qui garde son dernier statut. Done ne désigne que les tickets fusionnés.
- `state-tells-live-work` [385c4d4c]: Qu’un ticket soit encore du travail se lit sur son état, ouvert ou fermé, et non sur sa colonne.
- `columns` [fa8da529]: Le tableau a six colonnes, de l’idée brute au travail fusionné : Backlog, Ready for dev, To dev, In progress, In review, Done.
- `flow-steps` [66585180]: Quatre étapes du flux : prêt, en cours, en revue, fini. Chacune pointe vers une colonne.
- `to-backlog` [187eed84]: Le ticket créé entre dans Backlog par son nom, une seule fois, sans étape du flux.
- `to-ready` [2d7e20a6]: Le raffinage fait passer le ticket dans Ready for dev quand ses quatre conditions sont réunies.
- `to-to-dev` [e0752f81]: Ready for dev vers To dev : choisir un ticket pour un lot de sprint ne déplace aucune carte.
- `to-in-progress, to-in-review` [01926930]: Le ticket passe à In progress quand son exécution démarre, puis à In review quand sa pull request s’ouvre.
- `to-done` [08fcf68d]: In review vers Done, hors sprint : la fusion ne déplace pas la carte seule. Le savoir-faire qui fusionne, ou la lecture suivante, le fait.
- `dwell-in-review` [fd61bcf1]: Une pull request fusionnée dans la branche du sprint, avant sa validation, se lit sur elle et non sur la carte.
- `to-done-with-the-sprint` [1b73b18b]: In review vers Done, dans un sprint : la pull request du sprint fusionne dans la branche par défaut, et la carte suit.
- `new-card-has-no-status` [881d28d3]: Une carte créée sans statut figure dans son propre groupe « sans statut », pas dans Backlog.
- `in-review-until-the-sprint-merges, done-when-the-sprint-merges` [ddaf3e31]: Une carte reste en revue jusqu’à la fusion du sprint, puis passe à Done.
