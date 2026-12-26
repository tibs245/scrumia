# Une sélection qui apporte tous ses modules [4fd41a29]

- `one-key-for-a-stack` [7142c635]: Une sélection toute prête réunit des modules sans les dupliquer. Son module central apporte les règles qui n'existent que lorsque la pile est là.
- `ships-like-any-module` [451187c5]: Elle se livre comme tout module : sa référence, ses consignes, son README, son journal et une ligne de cette spécification.
- `brings-its-satellites` [4b698be0]: Elle liste dans ses dépendances les modules qu'elle amène. L'installer installe ces modules, et la déclarer les déclare.
- `pivot-does-not-run` [833484be]: Son module central n'ouvre aucun registre, ne fournit aucun rôle, ne publie aucun exécutable et ne s'exécute pas.
- `dissociated-by-paths` [e91c7cf8]: Les seuls fichiers montrent la séparation : aucun module amené ne désigne le module central, et celui-ci n'en désigne aucun.
- `kotlin-multiplatform-preset` [e6ae7bef]: La première sélection vise les projets Kotlin Multiplatform Mobile. Ils reçoivent les règles du module central et des six modules amenés, déclarées une seule fois.
- `satellites-own` [0bf00695]: Chaque module amené garde son sujet : le langage Kotlin, l'outil Gradle, HTTP, l'interface Material 3, les effets et le paradigme fonctionnel.
- `pivot-owns-the-kmp-shaped` [97b3cc9d]: Le module central ne possède que ce qui est propre à Kotlin Multiplatform : les `expect` et `actual`, les jeux de sources, CocoaPods et l'interop Swift.
- `pivot-or-satellites-alone` [b8e832ab]: Aucun module amené n'exige le module central, et aucun ordre n'est imposé. Un module amené garde toutes ses règles sans lui.
- `pivot-registers` [7c88ba77]: Le module central apporte des règles aux registres `implement`, `review` et `find-spec`, jamais à `init`. La liste des registres reste la même.
- `pivot-rows-beside-the-satellites` [5440c3cd]: Le tableau d'implémentation liste les règles du module central, puis celles de chaque module amené, dans l'ordre déclaré.
- `one-line-is-enough` [58c32eb2]: Une application qui ne déclare que la sélection voit les règles des six modules amenés sous leur nom. Les autres tableaux ne changent pas.
- `one-install-is-enough` [e76c39d4]: Dans un projet qui n'a rien installé, installer la sélection installe et active aussi les six modules amenés.
- `satellites-without-the-pivot` [9d71d98e]: Un projet qui ne déclare que les six modules amenés garde leurs règles inchangées, sans celles du module central.
- `duplicates-no-satellite-rule, visible-from-paths-alone` [b3bc379f]: Aucune règle du module central ne reprend celle d'un module amené, et toute reprise est un point à relever. Les chemins ne mènent pas d'un module à l'autre.
- `requires-no-satellite, paths-stay-in-the-pivot` [0f880e4b]: Le module central n'exige aucun module amené, et chacun de ses chemins de lecture reste dans son propre dossier.
- `register-list-unchanged` [6b159d24]: Le module central apporte des règles à `implement`, `review` et `find-spec`, sans ouvrir `init`, et la liste des registres ne change pas.
- `six-families-present` [cf660a10]: Les six familles de règles du module central sont chacune une consigne complète : un nom, un type, une condition et une lecture vers un fragment autonome.
