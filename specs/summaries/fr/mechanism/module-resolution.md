# Comment un module déclaré devient un dossier [6479e55a]

- `serves` [c1ac97ec]: Seuls les modules choisis par votre projet s'appliquent, même si la machine en a d'autres.
- `origin` [4cf820d7]: On lit les modules installés sur la machine, et le projet dit lesquels tournent.
- `reachable-and-run` [4d3b359c]: Déclarer ne suffit pas : le système décide ce qui est accessible, la configuration ce qui tourne. Un module déclaré et désactivé est signalé comme absent, non comme erreur.
- `undeclared-is-dropped` [6078f23a]: Un module installé sur la machine mais absent de la configuration est écarté : ce projet ne l'exécute pas.
- `finding-is-elsewhere` [c7548420]: Hors champ : la recherche des dossiers, et le cas de zéro ou de deux réponses, sont décrits ailleurs.
- `never-cached` [bc73641b]: Les modules présents sont relus à chaque appel, jamais mis en cache. La configuration dit lesquels tournent.
- `retired-shape-said` [654cae2d]: La clé `modules` seule est lue, sans avertissement. Les anciennes formes le sont avec un avertissement de migration.
- `empty-composition-named` [5b140c02]: Une configuration qui ne déclare rien le dit, au lieu de rester muette.
- `retired-list-holds-bare-names` [9ecdc0c1]: Un nom nu n'est pas une déclaration sous `modules`, mais l'ancienne liste `extends` en portait, et la résout encore.
- `path-is-load-bearing` [18c86ed2]: Le harnais ajoute le dossier bin de chaque module activé au PATH, sans que le module ait à publier un exécutable.
- `app-of-a-file` [247da1c3]: Un fichier appartient à l'application dont le chemin est le plus long et qui le contient.
