# L'étiquette de taille [c7f2a18e]

- `### test` [2c0bf17e]: Jusqu'où ça porte: Les questions qui donnent sa taille à un ticket.
- `### surfaces` [85b466a5]: Où le test apparaît: Chaque endroit qui explique une taille dit la même chose.

- `serves` [cb939f7d]: La taille d'un ticket se lit pareil pour tous : qui consulter, quel modèle choisir.
- `origin` [4a586544]: L'ancien test classait tout changement de spécification comme grand, et il fallait sans cesse le corriger.
- `scope-label` [37071814]: Le manager pose l'étiquette `scope/*` à l'affinage, de S à XL, selon trois questions vérifiables.
- `blast-radius` [0d51d3f0]: La portée d'une règle, c'est jusqu'où d'autres fonctionnalités ou applications la consomment.
- `reach-not-medium` [98503b02]: La deuxième question regarde la portée d'une règle, jamais l'endroit du fichier modifié.
- `a-spec-file-moved-is-not-reach` [697ad5b5]: Modifier des fichiers de spécification ne suffit pas à passer en L, si aucune règle consommée ailleurs ne change.
- `one-test-for-every-reader` [133dd0b5]: Le test appartient à l'axe : deux lecteurs s'en servent, et la relecture finale suit le diff, pas l'étiquette.
- `stated-here-adopted-by-the-adr` [3e843348]: Le test est écrit ici, et la décision le reprend sans le reformuler. Le modifier serait lui-même un changement L.
- `surfaces-point-to-the-owner` [a3ddc51d]: Chaque endroit qui explique une taille reprend ce test, dit où il est défini et ne le reformule pas.
- `surfaces-let-the-labeller-decide` [46f9d809]: Une surface doit permettre de décider sans ouvrir le renvoi : la clause exacte, ou les conditions, jamais une variante.
- `narrowest-surface-sets-the-wording` [11f7ecb6]: La surface la plus étroite, une étiquette GitHub de cent caractères, impose la forme courte. On retire des mots, jamais une condition ni le renvoi.
- `unconsumed-spec-change-stays-below-l` [45eec905]: Un ticket qui ne change qu'une spécification, sans règle consommée ailleurs, n'est pas mis en L pour cette seule raison.
- `consumed-rule-reaches-l` [ba1abb4a]: Un ticket qui change une règle consommée ailleurs passe en L, quel que soit le nombre de lignes.
- `both-readers-same-reading` [3a129fe9]: Les deux lecteurs de l'étiquette lisent le test de la même façon, sans le reformuler.
- `every-surface-applies-the-test` [7d377e34]: Chaque surface qui explique une taille reprend le test mot pour mot, avec le renvoi à son propriétaire.
