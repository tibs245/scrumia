# La fiche d'un module [3475dbe7]

- `serves` [83010189]: Un seul fichier vous donne le nom, la version et le contenu d'un module.
- `origin` [744dce63]: ScrumIA s'appuie sur les extensions de Claude Code, qui apportent ce fichier.
- `the-file` [c5dd273b]: La fiche d'un module est le fichier `.claude-plugin/plugin.json`, qu'il livre lui-même.
- `always-present` [05ee9839]: Toute fiche porte un nom, une version et une description.
- `publication-fields, other-conditional-fields` [72f9a650]: Les champs `repository`, `homepage`, `author`, `license` et `keywords` n'existent que si le module a de quoi les remplir.
- `component-fields` [4969327b]: Un champ de composant n'existe que si le module le livre, et `types` nomme le fichier qui déclare chaque nom ajouté.
- `only-what-the-schema-defines` [4b6c76ab]: La fiche ne porte que les champs du schéma, qui fait seul foi. Une clé inventée est refusée, comme un champ conditionnel rempli au passage.
