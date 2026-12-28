# La trace d'un écart sur GitHub [4e93fd64]

- `### writing` [529f9796]: Écrire la note: Quand la note est écrite et ce qu'elle doit contenir.
- `### line` [098f57dc]: Ce que dit le commentaire: Les champs de la ligne, un par un.

- `serves` [56dabe9a]: Quand quelqu'un s'écarte du choix de modèle, vous le retrouvez plus tard, avec la raison.
- `origin` [4c7f090c]: Ces écarts n'étaient notés que sur les demandes de fusion. Personne n'a vu qu'ils se répétaient.
- `what-is-recorded` [065640c8]: Ce qu'est un écart, et ce que sa note doit dire, est fixé ailleurs. Ici, on ne voit que sa forme sur GitHub.
- `posted-before-the-work` [ed83dcb7]: Celui qui exécute le ticket le publie avant le début du travail, non à l'ouverture de la pull request.
- `reason-is-mandatory` [27f0f0f6]: La ligne `Reason:` est obligatoire : un écart sans raison est signalé non conforme, pas compté comme expliqué.
- `nobody-reads-on-a-schedule` [fc767d0b]: Personne n'est chargé de lire ces notes, et aucune date n'est prévue.
- `shape` [fb4e9ac6]: La ligne `Deviation:` donne le type, la cellule, la politique, le modèle exécuté et l'auteur. La ligne `Reason:` suit, et peut tenir sur plusieurs lignes.
- `kind` [dfa6a6db]: `override` désigne un choix humain contraire à la politique. `split_refused` désigne un découpage préféré par la cellule, mais qui s'est révélé impossible.
- `cell` [1f359b7b]: La cellule reprend la portée et le risque dans le vocabulaire des axes. Sans étiquette de portée, elle commence par `unlabeled`.
- `policy` [a918a913]: La politique est reprise mot pour mot : un nom de modèle, un découpage avec modèle de repli, ou un découpage seul.
- `ran` [1dc026df]: Le modèle qui a réellement exécuté le ticket.
- `who` [dacde604]: Pour `override`, `human` suivi du pseudo de la décision. Pour `split_refused`, le savoir-faire qui a jugé le travail indivisible.
- `cells-do-not-collide` [26abdaf7]: `L/low` ne correspond pas à `XL/low` : le jeton de cellule suffit à distinguer deux cellules.
- `no-reason-not-counted` [79158988]: Un écart dont la ligne `Reason:` manque ou reste vide est signalé non conforme, et non compté comme expliqué.
