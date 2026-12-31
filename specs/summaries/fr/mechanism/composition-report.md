# Comment les modules choisis sont présentés [d70d85df]

- `serves` [74e040e1]: Vous voyez les modules que le projet déclare vraiment, et ceux qui ne sont pas installés.
- `unmet-dependencies-elsewhere` [476450a4]: Pas traité ici : un module installé auquel il manque ce dont il a besoin.
- `read-never-remembered, checked-against-the-runtime` [fef0b138]: Les modules choisis par le projet et ses applications sont lus dans la configuration, jamais de mémoire, puis recoupés avec ce que la machine possède.
- `each-source-in-its-place, every-scope-and-folder` [17833210]: Un module partagé ou local est cherché dans son propre dossier, pas parmi les installés. Les modules de chaque application sont vérifiés aussi.
- `closes-by-running-the-script` [ce309c7a]: Les savoir-faire qui présentent les modules finissent par lancer le script de statut, sans reformuler son tableau. Il liste aussi les chemins du produit qui ne sont pas des applications.
- `reporting-is-not-resolving` [68a4c55a]: Rien n'appelle le script pour savoir qui fournit quoi, et il ne résout rien à la place d'un agent.
- `two-streams` [10a1b0ff]: Le script écrit la configuration sur sa sortie standard, sans changement, et l'état propre à votre machine sur la sortie d'erreur.
- `four-signals` [2782a39f]: Un module déclaré est absent si son entrée manque, s'il est désactivé, s'il vient d'un autre projet ou si son dossier n'existe pas.
- `absent-module-named` [2188877f]: Quand un module déclaré manque, vous recevez un court message avec sa source et comment l'installer. La sortie principale ne change pas.
