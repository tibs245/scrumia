# Réunir les rôles [2aadf5aa]

- `### roster` [45c52159]: Qui peut être appelé: D'où vient la liste des rôles et qui y figure.
- `### findings` [0059069e]: Quand les listes divergent: Les problèmes qu'on vous signale au lieu de les cacher.
- `### bringing-up` [38562985]: Réunir votre équipe: Ce qui se passe quand vous appelez l'équipe, ou la réglez à nouveau.

- `serves` [c4eef41f]: Vous savez quels relecteurs le projet a vraiment, et aucun ne manque sans que vous le sachiez.
- `origin` [00ae3705]: Le module de design a apporté son propre rôle, que le responsable n'aurait pas vu avec une seule liste.
- `contribution` [c45d73ae]: Chaque module déclare dans sa fiche les rôles qu'il offre au projet, et leur union forme la liste.
- `enablement` [c58abad1]: Le projet fixe ses rôles dans ses réglages, chacun activé ou non, avec le module qui le fournit.
- `three-states` [1d83d9c9]: Un rôle est coupé, activé avec son module, ou activé sans lui. Ce dernier cas est le pire : un relecteur annoncé n'existe pas.
- `both-lists-must-agree` [bdbdc64d]: Un rôle n'est convoqué que s'il est activé, qu'un module le fournit, et que son module d'origine en fait partie.
- `empty-extends-is-a-finding` [b40a70f0]: Un rôle listé sans aucun module qui le fournit est signalé, jamais convoqué en silence.
- `offered-not-enabled-stays-down` [6050fbec]: Un rôle offert mais non activé reste coupé. Il n'est mentionné que si une question touche son domaine.
- `enabled-not-offered-is-a-finding` [58a1f351]: Un rôle activé qu'aucun module ne fournit est signalé comme lacune, car il n'a aucune définition à lire.
- `wrong-source-is-a-finding` [051a913a]: Un rôle dont le module d'origine ne figure pas parmi ses fournisseurs est signalé, jamais corrigé en silence.
- `installed-not-just-declared` [ddfa213d]: Le module de chaque rôle activé doit être installé, sinon la commande d'installation est donnée.
- `convening-is-not-a-sprint` [2dde17fa]: Convoquer les rôles ne lance aucun sprint et ne déplace aucune carte. Chacun se présente, puis la main vous revient.
- `restart-after-install` [baaa6de9]: Un module de rôles juste installé ou mis à jour exige un redémarrage : sans lui, les rôles restent introuvables.
- `convened-without-a-sprint` [6c4b2801]: Sur demande, les rôles activés se présentent, sans lancer de sprint ni déplacer de carte.
- `contribution-is-listed` [2fe724c8]: Chaque rôle déclaré par un module figure dans la liste, avec son nom, son type, son résumé et ses fournisseurs.
- `row-without-source-reported` [4380f6a4]: Un rôle sans module fournisseur est signalé, jamais omis de la liste en silence.
- `enabled-without-contribution` [529cd482]: Un rôle activé que nul module ne fournit est signalé dans le compte rendu, jamais omis en silence.
- `source-mismatch-not-convened` [b6bad087]: Si le module d'origine ne correspond pas, le rôle n'est pas convoqué et le désaccord est signalé.
- `convened-when-all-three-agree` [9bf87a17]: Un rôle n'est convoqué que si ses trois indications concordent. Sans module d'origine, il est signalé.
- `module-absent-is-a-gap` [7b0404b5]: Un rôle activé dont le module manque est signalé comme lacune, avec la commande d'installation à lancer.
- `restart-is-named` [8cafe0af]: Un module de rôles juste installé ou mis à jour exige un redémarrage : sans lui, la réponse le dit.
- `reconfiguration-keeps-foreign-roles` [1e59ed2a]: Régler à nouveau l'équipe laisse tel quel un rôle venu d'un autre module, et l'affiche actif.
