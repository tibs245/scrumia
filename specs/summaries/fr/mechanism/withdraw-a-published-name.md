# Comment un module retire ce qu'il a publié [dbdcf120]

- `### renaming` [c10f787c]: Renommer ou supprimer: Les étapes avant qu'un ancien nom cesse de marcher.
- `### whole-module` [4463f695]: Retirer un module entier: Ce qui se passe quand un module s'en va pour de bon.
- `### warnings` [1f9cb426]: Comment le projet est prévenu: Les moments où vous êtes averti.

- `serves` [54b3f221]: L'auteur d'un module peut renommer ou retirer des choses, et les projets qui l'utilisent sont prévenus à temps.
- `origin` [09ccc197]: Rien ne disait ce qu'un nouveau numéro de version promettait à un projet déjà utilisateur.
- `dependency-check-elsewhere` [c3202b10]: Pas traité ici : ce que la vérification des dépendances dit d'un module retiré.
- `unpublished-is-free` [7e909c71]: Un module peut renommer ou supprimer ce qu'il ne partage pas. Ce qu'il partage garde son ancien nom pendant plusieurs versions publiées.
- `release-n-renames` [d91760a9]: À la version N, les deux noms marchent et le nouveau est préféré. Le journal range l'ancien sous `Deprecated` et dit quand il partira, sans numéro.
- `release-n-plus-one-keeps, release-n-plus-two-may-remove` [99b4a9e6]: À N+1, les deux noms marchent encore. Retirer l'ancien est possible en N+2 ou plus, avec un signal de rupture.
- `withdrawing-the-module-itself` [bc22d52c]: Un module retiré n'a qu'une version de préavis : la dernière porte le signal de rupture et annonce son retrait.
- `told-at-update, told-at-install` [aa624f99]: Le journal prévient à la mise à jour de la marketplace et à l'installation, deux étapes séparées, jamais en continu.
- `told-at-first-use` [76a8d5fc]: Si vous avez sauté une version et utilisez un nom disparu, cela échoue dès le premier usage. Le message donne le module, la version et le nouveau nom.
- `withdrawal-told-by-absence` [cd9feb3f]: Un module retiré l'annonce dans la liste de ses changements, lue une fois. Ensuite, son absence sert d'avis.
- `never-is-not-an-answer` [e9df278e]: Un projet est toujours prévenu d'une majeure ou d'un retrait : lire le journal fait partie de la mise à jour.
- `withdrawal-checked-by-hand` [ff3a05df]: Aucun contrôle automatique ne vérifie un retrait : le signal, le journal et la fiche se relisent à la main.
- `removed-too-early` [09765f70]: Un ancien nom retiré dès N ou N+1 est refusé : la fenêtre dure deux versions publiées.
- `deprecation-names-its-end` [63b1c0f8]: Une dépréciation qui ne nomme pas la version qui la retire est incomplète.
- `never-updated-never-told, last-release-never-taken` [a0eaf889]: Un projet qui n'a pas pris la dernière version ne reçoit aucun avis et ne casse pas : c'est voulu.
- `skipped-release-still-told` [74fdf141]: Un projet qui saute N et installe N+2 lit les deux entrées, car le journal est cumulatif.
- `removed-name-fails-by-name` [48ae8cec]: Un projet qui utilise encore un nom retiré échoue au premier usage, en nommant le module, la version et le remplacement.
- `withdrawal-at-the-last-release, withdrawal-is-not-a-rename` [b2add791]: La dernière version d'un module retiré doit porter le signal de rupture et annoncer un retrait, non un renommage.
- `dependency-check-says-so` [51c665d0]: Après un retrait, un projet qui a mis sa copie à jour voit la vérification échouer. Elle nomme le module, sa source et l'action à faire.
