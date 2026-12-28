# Le compte rendu est un commentaire du ticket [8020ba62]

- `protects` [9c5c74dc]: Sans elle, une exécution arrêtée trop tôt emporte ce qu'elle a trouvé, et personne ne le sait.
- `origin` [8e48cd4e]: Avant, l'information n'était que dans la pull request. Si l'exécution s'arrêtait avant, elle était perdue.
- `comment-on-the-issue, pull-request-only-echoes` [d5f10765]: Le compte rendu est un commentaire du ticket, qui survit à une exécution avortée avant la pull request. La pull request n'en donne qu'une copie.
- `outlives-the-run, echo-alone-is-no-record` [6991df94]: Une exécution arrêtée après avoir posté le compte rendu laisse un commentaire sur le ticket. Un compte rendu seulement dans la pull request n'existe pas.
