# Comment les modules choisis sont présentés [d70d85df]

- `serves` [ba078164]: Vous voyez les modules vraiment déclarés, pas le souvenir d'un agent, et ceux qui ne sont pas installés.
- `read-never-remembered, checked-against-the-runtime` [894cc775]: Les modules choisis par le projet sont lus dans sa configuration, jamais de mémoire, puis recoupés avec ce qui est installé avant affichage.
- `closes-by-running-the-script` [37bf1a3d]: Les savoir-faire qui présentent les modules finissent par lancer le script de statut, sans reformuler son tableau.
- `reporting-is-not-resolving` [68a4c55a]: Rien n'appelle le script pour savoir qui fournit quoi, et il ne résout rien à la place d'un agent.
- `two-streams` [10a1b0ff]: Le script écrit la configuration sur sa sortie standard, sans changement, et l'état propre à votre machine sur la sortie d'erreur.
- `four-signals` [2e8526c3]: Un module déclaré est absent si son entrée manque, s'il est désactivé, s'il vient d'un autre projet ou si son dossier n'existe pas.
- `absent-module-named` [f3f96041]: Hors champ : les dépendances d'un module présent. Un module absent est signalé sur la sortie d'erreur seule, avec sa source et sa commande.
