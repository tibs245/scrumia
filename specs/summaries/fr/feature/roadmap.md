# La feuille de route [e99586ac]

- `### card` [2d38eb5b]: Ce que montre une carte: L'avancement, les couleurs et les boutons d'un sprint.
- `### disagreement` [69712679]: Quand état et tickets divergent: Ce qui se passe si un sprint est dit fini et que ses tickets ne le sont pas.

- `value` [ae392940]: Vous demandez à une session de prendre des lots de tickets en compte : l'agent les planifie en sprints, et vous lisez dans un volet ce que chacun contient et ce que vous pourrez vraiment essayer à sa fin.
- `measure` [3f8f1353]: Rien n'est mesuré aujourd'hui : on juge la valeur en essayant la feuille de route dans une session.
- `only-what-was-recorded` [63fcc1e6]: La feuille ne lit que les colonnes du tableau, pas l'état des tickets : elle ne garde que ce que l'agent a noté, et le dit. Le suivi GitHub est facultatif.
- `what-it-is-not` [d1e0f974]: Ce n'est ni le tableau ni un outil de planification : aucun plan n'est calculé.
- `progress` [af1b80c2]: La progression est le nombre de tickets terminés sur le total, d'après les seuls statuts que l'agent a notés.
- `possibly-stale` [469cc96b]: Un sprint que l'agent n'a pas noté dans la session en cours est marqué possiblement périmé, même après un rechargement.
- `state-against-tickets` [78a031fb]: Un état qui contredit ses tickets est refusé, sauf si l'agent écrit que l'état l'emporte, avec `overwrite: "tickets"`.
- `overwrite-is-shown` [2f08ad53]: La carte affiche ce choix, avec l'écart. Un sprint plus ancien affiche seulement l'écart.
- `overwrite-has-a-reason-to-be` [56daaaa4]: Sans contradiction, ce choix est refusé : il cacherait la prochaine.
- `cards` [48983111]: Le volet liste les sprints dans l'ordre, en cartes avec état, objectif, essais possibles et tickets. Vous pouvez filtrer par état.
- `status-colours` [174af593]: La colonne terminée est en vert, `Unknown` en rouge, les colonnes après la première et avant elle en orange, et les autres estompées.
- `resolved-time` [3148f3f4]: Chaque sprint affiche sa progression et le moment de sa dernière mise à jour depuis sa source.
- `remove` [c24fe31d]: Vous pouvez retirer un sprint du volet : il disparaît et son numéro d'ordre redevient libre.
- `names` [aa95204f]: Le module est `scrumia-roadmap`, et son outil `mcp__scrumia-roadmap__plan_sprint`.
- `tests` [4288a4e0]: Chaque critère est prouvé par un test, y compris ceux des briques incluses. Un test sur deux surfaces tourne sur le terminal et sur l'application de bureau.
- `card-content, drawn-in-order` [9bbab13d]: Chaque carte montre la source, l'objectif, l'essai possible, la progression et les tickets avec titre et statut. Les sprints suivent leur ordre, non celui d'enregistrement.
- `narrowed-to-a-state, removed` [b24b4ab7]: Filtrer par état n'affiche que les sprints de cet état, et retirer une carte la fait disparaître.
- `stale-mark` [7bb205ff]: Un sprint noté par une session précédente porte la mention possiblement périmé, qui disparaît à son prochain enregistrement.
- `one-project-only, parallel-sprints` [4390303f]: Un projet ne montre pas les sprints d'un autre, et trois enregistrements simultanés donnent trois sprints.
- `done-column-counts` [12f5af6f]: Un statut hors colonnes est refusé avec la liste. `Unknown` passe, et les tickets de la colonne désignée comme terminée comptent comme terminés.
- `default-columns-then-read-again` [ea3ad78d]: Sans tableau lisible, six colonnes par défaut servent et le volet le dit. La lecture recommence à chaque appel.
- `mismatch-refused, overwrite-recorded-and-shown, needless-overwrite-refused, older-mismatch-still-marked` [7d53ab0e]: Une contradiction est refusée sans ce choix, acceptée et affichée avec lui. Sans contradiction, le choix est refusé, et les anciens sprints gardent leur mention.
- `tried-by-a-person` [55cf9016]: Une personne essaie le volet sur chaque surface, et le résultat est noté là où le travail est suivi, avec la surface.
