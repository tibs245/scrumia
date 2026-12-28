# Où tourne une exécution [ed606a9e]

- `serves` [434dabbd]: Celui qui lance les tickets choisit où chacun travaille, et l'agent n'ajoute pas de copie de son côté.
- `orchestrator-decides` [fe9d5141]: Celui qui assemble un lot en choisit le mode, et un ticket seul ne décide jamais pour lui-même.
- `sprint-orchestrator, one-layer-creates-the-worktree` [f291e053]: Un sprint choisit le mode et crée les copies de travail, alors que l'exécutant ne les crée jamais et s'arrête si la branche manque.
- `human-orchestrator` [c7de8be3]: Un humain qui lance un seul ticket décide s'il isole le travail, depuis une copie déjà posée sur la branche du ticket.
- `relative-path-from-the-cwd, what-they-create-may-vanish` [424b8a2f]: Une copie de travail se rattache au dossier d'origine, qui peut disparaître : l'essentiel doit être dans un commit.
- `executor-uses-the-tree-it-is-given` [ec2f30e1]: L'exécutant travaille dans la copie qu'on lui donne et n'en crée jamais une seconde, qui l'emboîterait dans elle-même.
- `direct-call-states-its-precondition` [6736d4c0]: Un ticket lancé directement par un humain annonce qu'il lui faut sa branche active, et s'arrête au lieu d'isoler seul.
- `torn-down-tree-loses-nothing` [08a5f84a]: Un commit fait avant une pause survit à la suppression de la copie, mais le travail non validé dans une copie supprimée n'est jamais acquis.
- `one-layer-says-it` [5805156a]: Un seul des deux savoir-faire dit qui crée la copie, et l'autre renvoie à celui-ci sans le répéter.
