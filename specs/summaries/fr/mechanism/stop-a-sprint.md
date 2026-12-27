# Arrêter un sprint avant la fin [ca0b7f72]

- `### stopping` [d8ef21d6]: Arrêter: Qui décide, et ce que devient chaque ticket.
- `### resuming` [4a40e824]: Reprendre le travail: Comment un sprint suivant retrouve le travail commencé.

- `serves` [76c264e4]: Arrêter un sprint en route et retrouver une liste propre, sans perdre le travail commencé.
- `protects` [e919e7fb]: Sans cela, des cartes restent en cours sans personne dessus, et le même travail est refait.
- `one-ticket-blocked` [f3dfbc38]: Hors sujet : un seul ticket bloqué, qui n'arrête pas le sprint.
- `form-on-the-tracker` [af69244f]: Ce que dit le mot laissé sur un ticket, et l'ordre des étapes. Les commandes dépendent de l'outil de tickets.
- `only-a-person-stops` [5bf55b82]: Seule une personne arrête un sprint. Un agent signale un problème, sans jamais arrêter le sprint pour autant.
- `unfinished-goes-back` [5b7c4f10]: Tout ticket pas fini retourne dans la liste des tickets prêts à commencer.
- `nothing-is-erased` [db58ffd5]: Rien n'est supprimé. Le travail en cours est d'abord envoyé en ligne ; si cela échoue, le ticket reste tel quel et la personne est prévenue.
- `word-before-the-move` [5f147d02]: Un ticket commencé reçoit d'abord son mot, puis sa carte bouge. Sans mot, elle ne bouge pas.
- `merged-ones-are-asked` [cf40b313]: Pour les tickets déjà finis dans le sprint, la personne choisit : les livrer maintenant, ou les remettre à faire.
- `delivery-keeps-its-checks` [039395ad]: Les tickets livrés d'un sprint arrêté sont relus comme les autres.
- `continue-not-restart` [0c38c795]: Le sprint suivant continue le travail commencé, et lit ce qui est fait et ce qui reste.
- `only-its-own-work` [244ac8ab]: Si la branche contient aussi d'autres tickets, seul le travail de ce ticket est repris, sur une nouvelle branche.
- `word-is-a-clue` [c15c5f03]: N'importe qui peut écrire ce mot : la branche et le travail qu'il annonce sont donc vérifiés.
- `word` [6c58db94]: Le sprint arrêté, la branche où est le travail, ce qui est fait et ce qui reste.
- `where-it-lives` [6565c6d7]: La commande `/sprint-stop` arrête le sprint ; relancer le ticket reprend son travail.
- `started-ticket-goes-back` [c585f8a9]: Après l'arrêt, les deux tickets sont dans la liste, et celui commencé nomme sa branche, qui est en ligne.
- `word-refused` [5b209fe0]: Si le mot ne peut pas être écrit, la carte n'a pas bougé et le compte rendu le dit.
- `push-refused` [a9da1e85]: Si le travail ne peut pas être envoyé en ligne, la copie de travail et la carte restent en place.
- `merged-waits-for-the-person` [f9a33fd1]: Sans réponse, un ticket fini dans le sprint reste où il est, et le compte rendu le nomme.
- `blocked-is-not-stopped` [09ecad81]: Même si tous les tickets sont bloqués, rien ne revient dans la liste sans la demande d'une personne.
- `reviewed-before-delivery` [9235c658]: Un ticket livré d'un sprint rapide arrêté est relu avant.
- `taken-up-again` [9b1500ce]: Repris plus tard, un ticket a son ancien travail et la base la plus récente.
- `neighbours-left-behind` [e7a0397d]: Repris plus tard, un ticket n'emporte pas le travail d'un autre.
- `unknown-branch-not-taken` [88aa2bc4]: Si le mot nomme une branche qui n'existe pas ici, le travail s'arrête et le dit.
