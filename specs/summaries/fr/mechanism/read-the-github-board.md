# Le tableau se lit avec un filtre, jamais en entier [a7eb6aad]

- `through-scrumia-board` [52b8ad56]: Jamais d'appel direct à `gh project` : par défaut, il rend trente éléments sans avertir. La commande du module lit le tableau et signale toute troncature.
- `filter-not-a-bigger-limit` [b1c792e3]: Une lecture se restreint par jalon, par statut ou par requête. Monter la limite ne sert qu'une fois : le tableau la dépasse vite.
- `subtract-not-drop` [05220b34]: Ce qu'une lecture retire des colonnes arrive dans un groupe à part, nommé et compté. Une lecture qui renvoie silencieusement moins que le tableau mentirait.
- `discussion-subtracted-once` [28cdee37]: Les tickets étiquetés `discussion` sont retirés dans la lecture du tableau, et non dans chaque lecture, qui pourraient l'oublier.
- `fallback-says-so` [56e1cb92]: Sans tableau joignable ou configuré, la lecture de statut se replie sur une liste de tickets, sans l'étiquette, et le dit. C'est le seul cas où un lecteur retire lui-même.
- `label-before-state` [6fdcbf35]: L'étiquette `discussion` se regarde avant l'état. Une discussion réglée se ferme sans pull request, et paraîtrait sinon un travail abandonné.
- `settled-is-searched-in-issues` [22b5bf19]: Le travail réglé sort des lectures du tableau, où une recherche reviendrait vide. Le module publie donc une recherche des tickets, ouverts et fermés, qui nomme sa source.
- `closed-without-pr-group` [8d6578dd]: Un ticket fermé hors de `Done` quitte sa colonne et rejoint un groupe à part, compté en tête. Fermé dans `Done`, il reste une fusion normale.
- `three-groups` [2d04869c]: Colonnes, fermés sans pull request et discussions se partagent la réponse sans recouvrement, et les totaux ne changent pas. Qui ne lit que les colonnes obtient le travail seul.
- `short-read-confirmed` [e24204ca]: Une lecture filtrée et non vide est refaite, avec des pauses, jusqu'à ce que deux résultats successifs concordent, dans une limite de tentatives. Sa sortie ne change pas.
- `state-in-one-call` [1ab9bde6]: L'état des tickets est demandé en un seul appel groupé, et non un appel par élément.
- `empty-filtered-read-is-suspect` [a3c25113]: Un filtre sans résultat sur un tableau non vide est marqué suspect. « Rien à faire » ne se conclut jamais sans ce signal.
- `short-read-after-a-write` [de8e3826]: Une lecture faite juste après des déplacements de cartes, trop courte, se distingue d'une lecture au repos et n'est pas présentée comme complète.
- `past-the-page-size-is-partial` [ca5b9aa5]: Un tableau plus grand que la page lue sans filtre est dit tronqué, avec le nombre renvoyé. Aucun consommateur ne le présente comme le tableau entier.
- `card-found-through-its-issue, right-board-of-two` [7e084e91]: Une carte se retrouve par le lien de son ticket, sans parcourir le tableau. Si ce ticket figure sur deux tableaux, seule la carte du tableau configuré compte.
- `closed-is-not-in-progress` [11782738]: Un ticket fermé comme « ne sera pas fait » alors que sa carte garde le statut `Ready for dev` n'est pas compté comme travail en cours.
- `discussion-is-not-waiting-work` [cc1a7c1e]: Une discussion ne compte pas comme travail en attente, et les lectures de statut et de prochaine étape ne proposent pas de l'affiner.
- `discussion-still-returned` [4e5053fb]: Lue directement, une discussion est renvoyée dans son groupe à part, comptée là, et les totaux en tiennent compte.
