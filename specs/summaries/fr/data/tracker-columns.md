# Les statuts sont les colonnes de l'outil de suivi [4d431d4a]

- `serves` [dfaec19d]: Vous lisez les statuts avec les mots de votre propre tableau.
- `origin` [c7c5d0df]: La feuille de route avait ses propres noms de statuts, et une relecture les a remplacés.
- `never-a-written-list` [be4e5837]: Les statuts sont les colonnes configurées du tableau, plus `Unknown`. Un projet avec d'autres colonnes a les siennes.
- `refused-with-the-list` [66eb9300]: Un statut est reconnu sans tenir compte de la casse, et gardé tel que le tableau l'écrit. Un autre est refusé avec la liste des colonnes.
- `done-column` [aaa78a61]: La colonne qui ferme un ticket est celle que `board.flow.done` désigne, sinon la dernière. Jamais un nom écrit dans le module.
- `defaults` [ae2d5505]: Sans colonnes lisibles, six colonnes par défaut, de `Backlog` à `Done`, servent et l'écran dit pourquoi. Avec un autre outil que GitHub, il le nomme et dit où trouver la vraie colonne. Le module ne s'arrête jamais.
- `failure-not-kept` [c94f8a6f]: Seule une lecture réussie est gardée. Après un échec, les défauts servent un seul appel, et le suivant relit.
- `source` [72aa5b33]: Les colonnes viennent du module de suivi GitHub, lues dans les réglages. À défaut, les clés de ses options de tableau.
- `when-read` [92fe3190]: Les colonnes sont lues au démarrage de la session, avant l'outil, pour que son schéma les liste.
