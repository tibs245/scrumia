# Consulter un rôle [d2a8042a]

- `serves` [3cdadd30]: L'agent sait quand poser une question à un rôle, au lieu de deviner ou de vous la renvoyer.
- `origin` [d3fdb6b8]: Lors d'un tri de tickets, la plupart des blocages venaient d'une question qu'un rôle aurait réglée en trois minutes.
- `when-a-role-is-consulted` [0e74a9cd]: Un rôle permanent est consulté dans quatre cas seulement : règle floue, absente ou contredite, changement qui déborde, contrat d'interface en cause, question bloquant plusieurs tickets.
- `a-condition-not-an-invitation, every-entry-point` [9f80ff12]: La même condition vaut pour l'affinage, l'exécution et la relecture, et les règles la citent, jamais comme « quand c'est utile ».
- `the-report-says-who-was-asked` [60b6315d]: Chaque rapport dit qui a été consulté et où la réponse est notée, ou pourquoi personne n'était requis. Un rapport muet n'est pas conforme.
- `unreachable-is-reported` [3bad1fde]: Un rôle injoignable est signalé en nommant le manque, sans être remplacé en silence par un agent général.
- `asked-once` [6244e613]: Une question qui bloque plusieurs tickets n'est posée qu'une fois. Les tickets suivants citent la réponse, sans la redemander.
- `refinement-asks-the-owner` [5137fc97]: Quand un affinage est bloqué par une question d'un rôle, la réponse est sur le ticket, ou le rapport nomme le rôle injoignable.
- `none-consulted-says-why` [ef632b0a]: Un affinage sans consultation nomme les rôles qu'il aurait pu consulter et la condition qui ne s'appliquait pas.
- `execution-reuses-the-answer` [8ced34e7]: Une exécution réutilise la réponse déjà notée sur le ticket, sans la redemander, ou dit pourquoi elle ne tient plus.
- `review-names-what-ran` [7b1a32b5]: Si un rôle est injoignable pour la relecture, la pull request le dit et nomme le remplaçant, jamais présenté comme le rôle.
- `one-consultation-per-pass` [f9e9b358]: Deux tickets d'un même passage bloqués par un même domaine ne consultent le rôle qu'une fois, le second citant la réponse.
