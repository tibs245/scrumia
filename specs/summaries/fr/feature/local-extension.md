# L'extension propre au projet [eabfe505]

- `value` [a8052675]: Un projet ajoute ses propres règles sans copier tout ScrumIA, et continue de recevoir les mises à jour.
- `measure` [49331ce1]: Mesurable : une seule déclaration doit suffire pour qu'un module soit pris en compte.
- `most-needs-are-smaller-than-a-module, home-of-what-fits-no-shape` [b56ca4e2]: La plupart des ajouts sont plus petits qu'un module. Ce qui n'entre dans aucune des trois formes relève de cette fonctionnalité.
- `extended-without-a-module` [be138903]: Un projet n'ayant que des éléments locaux est correctement étendu, et rien ne lui prête un module mal formé. Son dossier de configuration n'est pas un module.
- `precedence-is-elsewhere` [50ab56a4]: La place d'une consigne locale face à celle d'un module, et laquelle l'emporte, relève de la fonctionnalité sur les modules choisis par le projet.
- `claims-stay-true-for-a-clone, declared-absence` [580ea284]: Ce que dit le `CLAUDE.md` du projet reste vrai pour qui copie le projet sans vos fichiers locaux. Un module qu'il ne peut pas obtenir est signalé absent, et cela seul ne casse rien.
- `the-cost-of-a-shared-checkout` [e475d6da]: Ce qui est dans le projet part avec lui. Un dossier partagé reste sur votre machine : vous ne pouvez pas transmettre cette partie.
- `a-clone-is-told-and-works` [bf1f2724]: Un clone qui ne trouve pas un module partagé le signale comme absent, et les registres s'affichent sans lui, sans échec.
- `only-local-material` [8182f21d]: Un projet n'ayant que des consignes locales est bien étendu : elles apparaissent, et aucun constat ne parle de module manquant ou mal formé.
- `a-directive-needs-no-installation` [7fe7e96a]: Une consigne ajoutée à un registre apparaît sans module à créer, versionner ni installer.
- `contract-roots-are-not-local-material, contract-roots-beside-a-directive` [ba6e5ea9]: Des racines de contrat sont rapportées par les contrats qui les déclarent, jamais comme éléments locaux, avec ou sans consigne, et aucun constat ne les juge mal formées.
- `the-bound-and-its-exclusion` [d69dff36]: Les règles des éléments locaux nomment les trois formes et excluent le contenu du projet déclaré par le contrat d'un autre module.
- `same-verdict-from-two-locations` [312467b7]: Un module gardé dans le projet est jugé exactement comme s'il était publié.
