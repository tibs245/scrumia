# Du Kotlin naturel [535880ff]

- `the-lane` [3c229dfe]: Le domaine Kotlin donne six familles de règles au projet, sans dépendre d'autre module Kotlin. Chaque famille a au moins un cas qui peut échouer.
- `fills-the-implementation-slot` [c4552c01]: Pour du Kotlin pur, le domaine remplit aussi l'emplacement d'implémentation JVM et Android. Un projet Kotlin Multiplatform Mobile prend un autre module à cet emplacement.
- `no-paradigm-dependency, no-multiplatform-dependency, no-build-dependency` [97c1351b]: Chaque règle s'énonce en Kotlin pur, sans supposer la programmation fonctionnelle, Kotlin Multiplatform ni Gradle.
- `dependency-is-a-finding` [45319903]: Une règle qui a besoin de l'un de ces trois sujets pour être comprise est un constat sur le domaine, pas sur votre projet.
- `val-by-default` [0472a28e]: Un `var` qui porte l'invariant est refusé, et `val` reste le choix par défaut.
- `proof-before-the-double-bang` [eb57c954]: `!!` est refusé sans preuve locale énoncée, et `?` couvre toute valeur qui peut être absente.
- `structured-concurrency` [e0a358b1]: La concurrence reste structurée, l'annulation n'est jamais avalée, et les `Dispatchers` sont injectés.
- `class-chosen-by-shape` [bbc9eb36]: Une classe se choisit selon sa forme : `data class` pour les enregistrements, `sealed class` pour les ensembles fermés, `value class` pour les enveloppes d'une seule valeur.
- `top-level-by-default` [b7ea5abb]: Une fonction sans état partagé se déclare au premier niveau, et un `companion object` ne porte que l'état de sa classe.
- `private-by-default` [58659c06]: `private` par défaut, `internal` pour la frontière du module, `public` seulement pour une surface publiée.
- `grounded-on-the-documentation` [3a30c94a]: Chaque règle s'appuie sur la documentation officielle de Kotlin, pas sur des articles ni des tutoriels.
- `canonical-source` [3d897bbd]: Les règles de référence vivent dans le module Kotlin. Cette brique dit seulement ce que le projet refuse.
- `var-assigned-once` [6ff58aaa]: Un `var` affecté une seule fois fait l'objet d'un constat, sauf s'il sert de compteur ou se réaffecte dans une boucle.
- `double-bang-without-proof` [31c8a13a]: Un `!!` posé sans preuve juste avant fait l'objet d'un constat, sauf sur une valeur que le test a construite.
- `unstructured-concurrency-found` [13c4143d]: Un `GlobalScope.launch` hors démarrage, un `runCatching` sur un appel suspendu, un `collect` hors `launch` ou un `Dispatchers` codé en dur fait l'objet d'un constat.
- `class-shape-found` [b7946286]: Une méthode écrite à la main que `data class` aurait générée, ou un discriminant en texte, fait l'objet d'un constat.
- `stateless-companion-found` [e8edd53a]: Un `companion object` sans état, ou un `object` pris pour un singleton, fait l'objet d'un constat.
- `visibility-too-wide-found` [74309778]: Une déclaration trop ouverte, comme un `public` ajouté pour un test, fait un constat, sauf sur une surface publiée.
