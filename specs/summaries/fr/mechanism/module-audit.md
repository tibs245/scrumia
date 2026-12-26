# L'audit d'un module [8f3ca065]

- `serves` [41bcabc9]: Il repère ce que seule une lecture montre, comme un fichier confus ou une règle recopiée.
- `origin` [5603d552]: Un programme ne comprend pas le sens d'un texte, il fallait donc un lecteur.
- `takes-what-has-to-be-read` [f036450b]: L'audit retient ce qu'il faut juger : un fichier qui répond à deux questions, un index qui garde du contenu, une règle recopiée au lieu d'être renvoyée.
- `a-skill-not-a-binary` [3c54aa3b]: L'audit est un savoir-faire de l'agent, pas un programme : une liste fermée de questions, posées une à une sur un seul fichier à la fois.
- `no-rule-of-its-own` [4b0e4ea5]: Chaque question reprend une règle de la norme sous forme fermée, et l'audit n'en ajoute aucune. Le reste relève de la vérification de procédure.
- `cheap-or-never-run` [8980b7ba]: Les questions sont assez simples pour le modèle le moins cher, sinon l'audit ne tournerait qu'une fois, à l'écriture de la norme.
- `never-rewrites-what-it-criticises` [432919ae]: L'audit n'écrit rien, et s'y tient plus strictement, car il pourrait proposer de réécrire le fichier qu'il vient de juger.
- `url-read-once-that-day` [d23da3af]: Chaque adresse est ouverte ce jour-là seulement, sans cache ni nouvel essai : un déménagement passe inaperçu. Une page d'accueil vide relève de la vérification de procédure.
- `two-questions-in-one-file, long-on-one-question` [360c5718]: Un fichier qui répond à deux questions est signalé. Un long fichier sur une seule question ne l'est pas.
- `index-carrying-a-rule` [77aac9bc]: Un index qui porte une règle introuvable ailleurs est signalé, et le signalement le nomme.
- `closed-questions` [cdb3fbfa]: Chaque question de la liste admet oui ou non, nomme une règle de la norme et se répond à partir d'un seul fichier. Aucune n'énonce une règle à elle.
- `operative-doc-cited` [e7b6d91a]: Un savoir-faire qui applique une règle non énoncée, en renvoyant ailleurs, est signalé. Le signalement nomme la référence, même en simple chemin.
- `provenance-cited` [4bce4407]: Pas de signalement si un savoir-faire renvoie ailleurs pour la seule raison d'une règle, ou cite avec sa licence une source impossible à recopier.
- `publication-that-does-not-resolve, no-publication-field` [400c5775]: Une adresse de publication qui ne répond pas ce jour-là est signalée, et le signalement nomme son fichier et son champ. Sans adresse, rien à signaler.
