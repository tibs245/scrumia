# Quel module s'occupe de quel sujet [9d7f78ba]

- `### refining` [142b3c27]: Ajouter des bonnes pratiques: Un module qui en améliore un autre est un module comme les autres.
- `### paradigm` [4db85e5e]: Des règles pour tout langage: Certains modules ne gardent que des règles vraies dans tout langage.
- `### typed-effects` [db14708b]: Décrire les effets de bord: Ce que couvre le module des effets, et ce qu'il laisse aux autres.
- `### screens` [b2625ddf]: Design web et Android: Deux modules de design, un pour chaque sorte d'écran.

- `protects` [373202ea]: Sans elle, deux modules se contredisent, et une équipe suit des conseils faits pour un autre langage.
- `origin` [5c6453ff]: Recopiées pour chaque langage, les bonnes pratiques auraient fini par se contredire. Elles ont donc leurs propres modules.
- `refining-module-is-ordinary` [286d4924]: Un module qui en affine un autre se déclare comme les autres, à côté du module d'implémentation. Aucun réglage ne le met à part.
- `refining-module-owes` [aa8038dc]: Il affine un point nommé du contrat, fonctionne seul et donne des règles pour écrire le code. Il peut ajouter d'autres outils, dit quels réglages il lit et ne se classe jamais.
- `paradigm-in-every-language` [3e47a979]: Un module de paradigme ne garde que des règles valables partout. Une règle propre à un langage est mal placée : elle passe à son module, avant fusion.
- `paradigm-stands-alone` [95b953e1]: Un module de paradigme s'active seul, sans autre module nécessaire à ses règles. Il se fusionne indépendamment des autres modules.
- `paradigm-names-no-language` [118472f7]: Un module de paradigme ne nomme ni type, ni mot-clé, ni bibliothèque d'un langage. Le faire est une dérive, signalée comme règle mal placée.
- `typed-effects` [913c7e9d]: Le module des effets rend explicite qu'une fonction décrit un effet sans l'exécuter. Ce principe vaut quelle que soit l'approche choisie, qui s'y ajoute sans le remplacer.
- `typed-effects-boundary` [96b50457]: Le module des effets se déclare comme les autres. Son README renvoie le paradigme, la concurrence et les statuts HTTP vers d'autres modules.
- `typed-effects-approaches` [e0f9e483]: Prendre le module des effets apporte les règles des quatre approches. Chaque règle ne compte que pour le code qui suit son approche.
- `typed-effects-library-agnostic` [01b3c4b8]: La référence est citée par son adresse web, jamais importée : le module ne dépend d'aucune bibliothèque.
- `web-design-lane` [49591c56]: Le module de conception web fournit identité, jetons et composants aux interfaces web. Ses jetons sont des variables CSS. Ses décisions ne visent que le web.
- `material-design-lane` [75078dc6]: Le module Material 3 couvre Android et Kotlin multiplateforme : jetons, composants, thèmes, accessibilité. Il fixe les seuils de toucher, de contraste et de description.
- `design-lanes-never-mix` [af80913e]: Les deux domaines de conception ne partagent aucun vocabulaire. Emprunter un terme à l'autre domaine est refusé, des deux côtés.
- `which-design-lane` [d2e5312a]: Un projet Android prend le module Material 3, un projet web celui de conception web. Les deux ensemble restent deux domaines indépendants.
- `vocabulary-check` [62169f6f]: Le module de paradigme vérifie son vocabulaire à chaque intégration continue. Il ignore son README et la ligne de pied qui cite les langues vérifiées.
- `language-token-refused` [fe4cb20f]: Un mot propre à un langage ajouté à une règle fait échouer le contrôle, qui le nomme. La réécriture avant fusion se vérifie à la relecture.
