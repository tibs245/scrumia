# Un champ et son type [18bbb12d]

- `### types` [14c2ab11]: Les types possibles: Textes, nombres, choix, dates et autres données.
- `### limits` [7da7c45a]: Les limites communes: Ce qu'il faut dire pour que personne ne devine.

- `serves` [b9961158]: Qui construit un côté connaît la taille de chaque nombre, la longueur de chaque texte et chaque valeur possible, sans avoir à demander.
- `origin` [cc6e63e9]: D'un champ nommé quantité, personne ne pouvait dire si c'était un petit nombre, un grand ou un nombre à virgule.
- `line` [619e0147]: Un champ tient en une ligne : son nom, son type avec ses limites, et ce que c'est.
- `text-type, integer-type, decimal-type` [f644e900]: Un texte a une longueur minimale et maximale. Un nombre entier a un minimum et un maximum, qui disent s'il est petit, normal ou grand. Un nombre à virgule dit aussi combien de chiffres il garde après la virgule.
- `choice-type` [0a3fb3ac]: Un choix donne la liste exacte de ses valeurs. Une liste qui sert à plusieurs endroits est écrite une seule fois.
- `time-types, plain-types` [815572cc]: Il y a un jour, une heure, un moment avec son fuseau horaire, un oui ou non, et un identifiant.
- `other-data` [a818daf5]: Un champ peut contenir une autre donnée, ou une liste avec le moins et le plus qu'elle peut contenir.
- `marks` [5bc4abb0]: Un champ est toujours présent, sauf s'il se dit facultatif. Il peut aussi dire qu'il est unique.
- `limits-are-mandatory, missing-limit-refused` [8f8536e9]: Une limite oubliée est une erreur, et le message montre comment l'écrire.
- `no-technology` [52b7166e]: Ces types n'appartiennent à aucune technologie. Qui construit peut en assouplir ou en resserrer un en le sachant ; ce qui est échangé garde les limites écrites ici.
- `same-thing-same-limits, other-limits-are-said` [5abe2f87]: La même chose a partout les mêmes limites, ou un autre nom. Une différence est signalée.
- `no-file-nor-pattern` [4d644465]: Aucun type ne dit un fichier, ni la forme d'un texte comme une adresse mail. Une phrase et un exemple le disent.
- `each-type-with-its-limits` [9649dedb]: Chaque type est lu avec ses limites.
- `told-in-words` [4a88edd3]: Le studio dit un type en quelques mots, dans la langue de la personne.
- `said-in-words` [8ef4cca6]: Le studio dit chaque type et ses limites en quelques mots de votre langue.
