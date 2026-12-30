# La conception d'un sprint [2cbdd200]

- `### analysis` [23776208]: Étudier le lot: Qui étudie les tickets ensemble, et quand.
- `### page` [85f448f7]: Ce que dit la page: Ce que contient la courte page de préparation.
- `### keeping` [01094abf]: Où garder les décisions: Où les choix sont écrits pour que chacun les retrouve.

- `serves` [5d0eae85]: Vous voyez avant de lancer où les tickets vont se heurter, et les agents suivent les mêmes décisions.
- `origin` [fd0a7edc]: Sur un projet réel, des travaux réussis chacun de leur côté ont cassé une fois réunis.
- `what-it-does-not-prevent` [f323de2c]: Hors sujet : un nom retiré puis repris dans un fichier créé pendant le sprint. Aucune empreinte ne le voit.
- `one-analysis-before-the-sprint` [ebb57c02]: La conception du sprint se fait une fois, entre le lot et le lancement, par les rôles concernés. Les exécutants l'appliquent sans la refaire.
- `footprints-are-the-input, crossed-by-a-tool` [a7afda7e]: Chaque ticket porte une empreinte. L'outil la croise avec le code tel qu'il est aujourd'hui et signale les conflits : il calcule, la conception décide. Si l'outil de suivi ne sait pas le faire, la conception le dit.
- `model-the-project-names` [9609339e]: Le projet choisit le modèle qui écrit la page. Sans choix, le plafond du module s'applique, et la présentation le dit.
- `validated-with-the-batch` [c463bf5c]: Une personne valide le lot et la conception ensemble, au même moment. Le lancement reste sa décision, et la conception n'ajoute aucun contrôle.
- `seams-first, then-one-section-per-app` [47785e01]: La conception ouvre sur ce qui traverse les applications. Puis elle prévoit une section par application, sur les fichiers qu'elle touche.
- `bounded` [7b9f54f9]: La conception nomme des surfaces, un ordre et des décisions partagées, jamais l'intérieur d'un ticket. Une seule page, une seule réunion.
- `sprint-design-stated-once` [66e4027f]: La règle n'est écrite qu'à un seul endroit. Les autres textes y renvoient sans la répéter.
- `durable-decisions-are-spec-edits` [a2cc66f8]: Les décisions durables sont écrites dans les specs, sur la branche du sprint, avant toute copie de travail.
- `the-spec-is-the-record` [291cb8b2]: Une décision écrite seulement dans la page n'est pas prise : la spécification fait foi.
- `the-rest-is-the-draft-pr` [82aec4d6]: Ce qui ne vaut que pour ce sprint, comme son ordre, va dans la pull request du sprint.
- `draft-before-the-first-worktree` [71699730]: Cette pull request s’ouvre en brouillon avant la première copie de travail. L’ouvrir seulement à la fin est un échec.
- `retired-names-are-grepped` [d3ea32a7]: La liste des noms retirés est cherchée dans le code fusionné, comme dernier filet.
- `shown-with-the-batch` [6b6309bc]: Au moment de la validation, le lot et la conception sont montrés ensemble, les jonctions en tête.
- `no-design-or-no-seams` [25aa1c37]: Un lot lancé sans conception, ou avec des sections par application sans jonctions, est un échec.
- `decisions-before-the-first-cut` [37484551]: Les décisions partagées sont enregistrées sur la branche du sprint avant la première copie de travail, et chaque branche part de là.
- `decision-only-in-the-page` [6d9783ff]: Une décision présente dans la page, mais absente des spécifications, est un échec.
- `draft-pr-carries-the-order` [b37927d9]: Avant la première copie de travail, une pull request en brouillon porte l'ordre, les lots fusionnés et les conditions, et ne ferme encore aucun ticket.
- `crossing-reports-and-decides-nothing` [ed13d191]: Le recoupement des empreintes signale une surface disparue ou un retrait encore utilisé, sans rien trancher.
- `missing-footprint-is-said` [98420db4]: Un ticket sans empreinte est signalé comme tel, jamais ignoré.
- `inside-of-a-ticket-sent-back` [3c05492c]: Une ligne qui détaille l'intérieur d'un ticket, sans nommer de surface, d'ordre ni de lot, retourne au ticket.
