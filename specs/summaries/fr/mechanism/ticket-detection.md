# Comment un ticket arrive au tableau sans l'agent [2ea4383c]

- `named-in-a-prompt` [ec600401]: Dans un message tapé, chaque numéro précédé d'un dièse entre dans la table comme non évalué. Un message non tapé n'en livre jamais.
- `reminder` [dca481a5]: Le message suivant porte un rappel, marqué du nom du module, demandant à l'agent de lire et d'enregistrer le statut de chaque ticket.
- `named-by-the-agent, unfinished-turn` [e7ee7a39]: Seul le texte final d'un tour terminé est lu : ses tickets entrent comme non évalués. Un tour interrompu ou en échec ne l'est pas.
- `never-its-own-words` [92ae21fe]: Le module ignore ses propres lignes, marquées de son nom, même recopiées par la personne ou par l'agent.
- `not-a-ticket` [225e75b7]: Le code, les liens, les entités et les numéros commençant par zéro ne comptent jamais comme tickets.
- `limit-colours` [93ad76a6]: Limite connue : une couleur à trois chiffres sans zéro, hors code, est lue comme un ticket.
- `limit-final-text` [dd247861]: Limite connue : un ticket cité dans un texte écrit avant un outil, au même tour, est manqué.
- `reminder-once` [732e54c8]: Un message tapé qui nomme de nouveaux tickets demande à l'agent de les enregistrer, une seule fois.
- `no-number-no-reminder` [0bab1a5e]: Un message tapé sans numéro de ticket passe sans changement.
- `refused-prompt-keeps-the-reminder` [3339a3b8]: Si le message est refusé plus loin, le rappel repart avec le suivant.
- `recorded-not-reminded` [552b336c]: Un ticket enregistré par l'agent ne reçoit aucun rappel quand la personne le cite.
- `untyped-prompt-not-read` [54e0c34b]: Un message que la personne n'a pas tapé n'est jamais lu, qu'il vienne d'une tâche, d'un pair, d'un déclencheur ou d'un autre module.
- `bridge-is-read` [3c2e27db]: Un message venu de la passerelle à distance est lu comme tapé, et un module qui agit au nom de la personne aussi.
- `own-note-not-read` [4d8d8468]: Une note du module, collée dans un message ou citée par l'agent, ne compte pour aucun ticket.
- `code-and-links-not-read` [38c62644]: Dans un message tapé, seul le vrai ticket compte : code, liens, entités et couleurs faites de zéros sont ignorés.
- `agent-names-a-ticket, reminder-for-the-agents-ticket` [0caffe66]: Un ticket cité seul par l'agent entre comme non évalué, et donne un rappel au premier message tapé seulement.
- `unfinished-turn-not-read, known-ticket-listed-once` [f138ed0c]: Un tour interrompu ou en échec ne livre rien, et un ticket déjà connu n'est listé qu'une fois.
- `leading-zero` [d861adac]: Un dièse suivi d'un numéro commençant par zéro n'est pas un ticket.
