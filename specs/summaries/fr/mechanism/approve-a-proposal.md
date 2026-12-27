# Approuver une proposition [3dd510e4]

- `serves` [be073d45]: La personne qui décide fait entrer une idée choisie dans les specs et les tickets, sans la recopier.
- `origin` [cfef7b50]: Une idée gardée dans un ticket serait à réécrire plus tard, et rien ne dirait qu'elle a vieilli.
- `what-approving-does` [f17e4d64]: Approuver écrit ses changements dans les briques, supprime son fichier et ouvre ses tickets. L'historique git garde le fichier, et chaque ticket dit comment le récupérer.
- `only-a-person-approves, no-words-no-approval` [8edfa50b]: Seule une personne approuve. Un agent propose et donne son avis ; il doit citer votre accord, qui reste écrit sur les tickets.
- `on-the-sprint-branch` [dabd8d47]: L'approbation se fait sur la branche du sprint qui la prend, pour que la branche principale décrive ce qui est construit.
- `what-blocks-it` [c631ac18]: Un refus, une question ouverte, un critère manquant, un fait reformulé, un ancien format, un fichier illisible ou un résultat cassant : chacun est dit, rien n'est écrit.
- `one-ticket-or-several` [22236124]: Une brique incluse par deux autres a son ticket, en premier. Une brique incluse par une seule suit son parent, et une fonctionnalité a le sien.
- `what-a-ticket-holds` [5d9d9bfe]: Un ticket porte le texte avant et après, les critères, ce qui doit passer avant et les fonctionnalités à revérifier.
- `nothing-is-sent` [d90769b6]: Approuver n'enregistre rien dans git et n'envoie rien au suivi des tickets.
- `written-then-deleted` [f35e8e21]: Une proposition sans blocage, approuvée, écrit ses changements dans les briques, supprime son fichier, et ses tickets portent le texte avant et après.
- `blocked-writes-nothing` [170142a1]: Approuver une proposition bloquée, pour n'importe laquelle des raisons, dit la raison et ne modifie aucun fichier.
- `competing-becomes-stale` [3ef1be12]: Quand deux propositions reformulent le même fait, approuver l'une rend l'autre caduque.
- `tickets-are-grouped` [99a4a9c7]: Dans une proposition mêlant les deux cas, la brique partagée ouvre son ticket en premier, et l'autre suit sa fonctionnalité.
- `left-to-a-person` [76ff817d]: Une personne ajoute les fichiers de code, la taille, le risque et l'ordre.
