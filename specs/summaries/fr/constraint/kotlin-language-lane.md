# Du Kotlin naturel [535880ff]

- `### writing` [b3e717a6]: Écrire le code Kotlin: Les habitudes refusées quand on écrit du Kotlin.
- `### coverage` [020c97ea]: Ce que couvre le module: Ce que le module apporte et d’où viennent ses règles.
- `### standalone` [090c8f41]: Fonctionner tout seul: Le module n’a jamais besoin d’un autre pour être compris.

- `protects` [e3818ddf]: Sans elle, du code Kotlin accepté aujourd'hui plante plus tard, et l'équipe doit apprendre des outils inutiles pour elle.
- `origin` [ffddc616]: La documentation officielle de Kotlin, seule source citée par ces règles.
- `the-lane` [be4da617]: Le module Kotlin donne six familles de règles, pour écrire et relire le code. Chaque famille a un cas qui peut échouer.
- `fills-the-implementation-slot` [f3110bdb]: Pour du Kotlin pur, un projet désigne ce module comme sa façon d’écrire le code. Des modules compagnons peuvent l’affiner.
- `multiplatform-elsewhere` [53ac7eb7]: Le code partagé entre plusieurs plateformes relève d’un autre module Kotlin.
- `build-elsewhere` [4a190f50]: La façon d’assembler le programme relève du module Gradle.
- `no-paradigm-dependency, no-multiplatform-dependency, no-build-dependency` [db173035]: Chaque règle s'énonce en Kotlin pur, sans supposer la programmation fonctionnelle, Kotlin Multiplatform ni Gradle.
- `dependency-is-a-finding` [45319903]: Une règle qui a besoin de l'un de ces trois sujets pour être comprise est un constat sur le domaine, pas sur votre projet.
- `val-by-default` [0472a28e]: Un `var` qui porte l'invariant est refusé, et `val` reste le choix par défaut.
- `proof-before-the-double-bang` [eb57c954]: `!!` est refusé sans preuve locale énoncée, et `?` couvre toute valeur qui peut être absente.
- `structured-concurrency` [e0a358b1]: La concurrence reste structurée, l'annulation n'est jamais avalée, et les `Dispatchers` sont injectés.
- `class-chosen-by-shape` [bbc9eb36]: Une classe se choisit selon sa forme : `data class` pour les enregistrements, `sealed class` pour les ensembles fermés, `value class` pour les enveloppes d'une seule valeur.
- `top-level-by-default` [b7ea5abb]: Une fonction sans état partagé se déclare au premier niveau, et un `companion object` ne porte que l'état de sa classe.
- `private-by-default` [58659c06]: `private` par défaut, `internal` pour la frontière du module, `public` seulement pour une surface publiée.
- `grounded-on-the-documentation` [3a30c94a]: Chaque règle s'appuie sur la documentation officielle de Kotlin, pas sur des articles ni des tutoriels.
- `canonical-source` [3d897bbd]: Les règles de référence vivent dans le module Kotlin. Cette brique dit seulement ce que le projet refuse.
- `var-assigned-once` [2aa99cf9]: Un `var` affecté une seule fois fait l'objet d'un constat, sauf s'il sert de compteur ou se réaffecte dans une boucle.
- `double-bang-without-proof` [ebae0e85]: Un `!!` posé sans preuve juste avant fait l'objet d'un constat, sauf sur une valeur que le test a construite.
- `unstructured-concurrency-found` [beba3c99]: Un `GlobalScope.launch` hors démarrage, un `runCatching` sur un appel suspendu, un `collect` hors `launch` ou un `Dispatchers` codé en dur fait l'objet d'un constat.
- `class-shape-found` [3d427ebe]: Une méthode écrite à la main que `data class` aurait générée, ou un discriminant en texte, fait l'objet d'un constat.
- `stateless-companion-found` [eb4d27a8]: Un `companion object` sans état, ou un `object` pris pour un singleton, fait l'objet d'un constat.
- `visibility-too-wide-found` [50184d4c]: Une déclaration trop ouverte, comme un `public` ajouté pour un test, fait un constat, sauf sur une surface publiée.
