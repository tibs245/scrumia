# La page de présentation d'un module [0a9d5388]

- `### always-there` [0f8c18ef]: Les parties toujours présentes: Les quatre choses que dit chaque page de module.
- `### when-needed` [ec443685]: Les parties selon le besoin: Quatre parties présentes seulement si le module a quelque chose à dire.
- `### writing` [0ffb022b]: L'écrire et la juger: Pour qui est la page, son ordre et sa longueur.

- `serves` [adf14003]: Avant d'adopter un module, vous voyez ce qu'il fait et ce qu'il refuse.
- `name-and-paragraph, what-it-answers, what-it-refuses, what-it-ships` [8c1ab873]: Toujours présents : le nom suivi d'un paragraphe, la question à laquelle il répond, ce qu'il refuse, ce qu'il livre.
- `settings-it-reads, what-it-expects-to-find` [a49ff920]: Les réglages lus et les besoins extérieurs sont facultatifs : leur absence dit qu'il n'en a aucun.
- `decisions` [7d86e8a1]: Les décisions ne figurent que si le module en livre. Leur absence dit qu'il n'en livre aucune.
- `not-shipped-yet` [ee154d98]: Ce qui est décrit mais pas encore livré doit être dit. Son absence affirme que le module est complet.
- `for-who-has-not-adopted-it` [d6fe0ef0]: Chaque module a un README pour qui hésite à le lancer, et non pour l'agent qui l'exécute.
- `not-the-contract` [ce6b5362]: Le README ne remplace ni ne répète le contrat `SKILL.md`, qui s'adresse à l'agent.
- `one-order` [3e8dc4d2]: Les sections suivent l'ordre fixé, car on compare les modules par position. Seules les facultatives varient.
- `eighty-lines-is-a-prompt-to-look` [bdfb69c2]: Au-delà d'environ quatre-vingts lignes, le texte relève des compétences ou de la documentation. C'est un signal à vérifier, pas une règle.
- `omitted-section-is-read` [9c625dc2]: Savoir si une partie facultative manque à tort relève de l'audit, car l'arbre du module ne le dit pas.
- `no-readme` [296ff04f]: Un module sans README reçoit un constat, même s'il a un contrat `SKILL.md`.
- `required-section-missing, wrong-order` [d8092357]: Une partie obligatoire absente, ou dans le mauvais ordre, donne un constat qui le nomme.
- `optional-sections-omitted` [55c2c1e7]: Un README avec les quatre parties obligatoires et sans les facultatives ne reçoit aucun constat.
- `needed-section-omitted` [5de84068]: L'audit signale un module qui lit des réglages sans la partie qui les décrit, mais pas un module qui n'en lit aucun.
- `past-eighty-lines` [e9ffa5f2]: Au-delà de la limite de lignes, l'audit juge ce que font ces lignes, jamais leur nombre.
