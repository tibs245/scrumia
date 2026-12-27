# Les commits citent le ticket, une seule pull request le ferme [e09447b3]

- `serves` [e8e2fc5a]: Plus tard, vous retrouvez tout le travail d'un ticket et vous savez ce qui l'a fermé.
- `origin` [642c3eec]: Chercher un ticket dans l'historique ramenait surtout d'autres travaux, et oubliait les siens.
- `reference-on-every-commit` [e38f742c]: Chaque commit de la branche porte une ligne `Refs:` vers son ticket : elle ne ferme rien et sert à retrouver les commits.
- `one-close-in-the-body, github-closes-not-a-skill` [9a53188d]: La pull request qui livre le changement porte un seul `Closes`, et GitHub ferme le ticket à la fusion. Aucun savoir-faire ne le ferme, sauf le contrôle après sprint pour un ticket resté ouvert.
- `no-keyword-in-a-commit` [68577b4b]: Aucun commit ne porte de mot de fermeture, qui agit même depuis la branche principale : répété, il brouille qui a fermé le ticket.
- `subject-line-trap` [fc4d4ec6]: Dans un titre, un mot de fermeture suivi d'un numéro ferme ce ticket, même par erreur, `fix` compris. Un autre ticket se cite dans `Refs:`.
- `closing-keywords` [7637ffe2]: Les mots de fermeture sont `close`, `fix` et `resolve`, avec leurs formes comme `closes` ou `closed`.
- `closed-by-the-merge` [10f4c2c4]: À la fusion, GitHub ferme le ticket grâce au `Closes` unique. Aucun savoir-faire ne l'appelle, et les lignes `Refs:` ne ferment rien.
- `keyword-in-commits-refused` [37de7acf]: Une branche dont chaque commit répète le mot de fermeture n'est pas conforme, car plusieurs artefacts revendiquent la fermeture.
- `every-commit-found` [98a816ad]: Chercher les commits d'un ticket fusionné doit les renvoyer tous. Un résultat partiel est un échec.
