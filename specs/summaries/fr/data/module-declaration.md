# Comment un projet déclare ses modules [95f43e09]

- `### naming` [45b51f0a]: Écrire le nom d'un module: La forme de la liste du projet.
- `### running` [9438c801]: Quels modules tournent où: Seuls les modules de la liste agissent, chacun dans sa partie du projet.
- `### origin-of-name` [661ea8e2]: Trouver sa provenance: Comment on trouve l'origine d'un nom, et que faire en cas de doute.

- `serves` [651019ea]: Chacun peut lire quels modules un projet utilise, et d'où vient chacun.
- `origin` [2e6a3bb3]: Une simple liste de noms ne disait pas d'où venait un module.
- `modules-mapping` [dad82b2a]: Un projet liste ses modules dans une seule table, chaque clé nommant une source et un module. Chaque application peut avoir sa propre table.
- `three-sources` [f4c74769]: Une source est une place de marché, un dossier partagé par plusieurs projets, ou le dossier propre au projet.
- `keyed-by-source` [cae82093]: Un module est toujours déclaré par sa source et son nom : un nom seul ne déclare rien, et aucun autre champ ne répète l'origine.
- `source-is-established` [30bd7eb0]: Quiconque écrit une clé prend la source dans ce qui rend le module résolvable, jamais dans sa place de marché ni dans un module homonyme.
- `install-marketplace-is-a-cross-check` [b1864d9b]: La place de marché par laquelle un module a été installé ne sert qu'à vérifier : pour un fork, elle écrirait une clé qui ne mène à rien.
- `ambiguous-name-not-written` [7f659873]: Un nom dont l'origine est inconnue ou douteuse est signalé et n'est pas écrit. Une personne tranche.
- `one-call-may-settle` [81f950e1]: Le temps d'une exécution, la copie la plus proche peut être choisie, et on vous le dit à chaque fois. Ce choix n'est jamais enregistré.
- `not-ordered` [5f3b242b]: La table n'a pas d'ordre : le dernier inscrit ne l'emporte pas.
- `named-nowhere-is-inert` [a3779a51]: Un module installé ne fait rien s'il n'est ni dans la liste ni exigé par un module de la liste.
- `key-names-who-runs` [5aba1020]: Une clé dit qui fait tourner un module, jamais ce qu'il apporte : le fichier propre au module le dit.
- `per-app` [08bf0e2a]: Les outils d'une application se déclarent dans sa propre table, et n'atteignent aucune autre application.
- `installed-but-unnamed` [2eb7af0c]: Un module activé mais nommé dans aucune table, générale ou par application, n'ajoute aucune consigne et ne produit ni erreur ni avertissement.
- `one-app-only` [9cc9cc85]: Un module déclaré par une application ne s'applique qu'à elle, et aucune entrée générale ne peut l'ajouter à une autre.
- `sourced-keys-resolve` [bc645501]: Les modules venus d'une place de marché, d'un dossier partagé et du projet se chargent chacun depuis l'endroit que leur clé nomme.
- `bare-name-refused` [3127fd0c]: Un nom de module seul, sans source, est signalé comme non déclaré, et n'est jamais rapproché d'un module installé.
- `migration-establishes-the-source` [6194f9fd]: Quand des noms sans source sont migrés, chacun reçoit la source qui l'établit, et non sa place de marché.
- `migration-leaves-the-unsourced-out` [b2329a93]: Un nom que rien n'établit, ou que plusieurs endroits revendiquent, est signalé et laissé de côté, tandis que tout nom dont la source est connue est écrit.
