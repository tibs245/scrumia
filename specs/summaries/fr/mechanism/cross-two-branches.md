# Comparer deux branches [c0f193a1]

- `serves` [dafd2b93]: Avant de réunir deux branches, vous voyez où leurs specs se contredisent, même quand git se tait.
- `origin` [5f157354]: Deux branches prenaient le même numéro, et git les réunissait sans rien dire.
- `contradiction` [1805aab1]: Deux branches se contredisent : elles reformulent un fait autrement, l'une retire ce que l'autre reformule, un nom reçoit deux textes, ou une fusion casse.
- `read-again` [fe1b7529]: Une modification d'une brique et une modification de ce qui l'inclut peuvent se contredire sans que rien le signale : il faut les lire ensemble.
- `what-it-cannot-see` [ab69d53a]: Deux faits qui se contredisent seulement par le sens passent inaperçus : une personne ou un agent doit les lire.
- `found-on-real-branches, separate-facts-are-quiet` [992521f2]: Deux branches qui reformulent le même fait font échouer le croisement. Des branches qui écrivent des faits distincts se croisent sans rien signaler.
- `found-though-git-merges` [c19a5a37]: Un paramètre ajouté sur une branche, et une brique réinclue sans lui sur l'autre, forment une contradiction même si la fusion passe.
- `two-branches-other-limits` [395c1cc9]: Deux branches qui donnent d'autres limites au même champ sont signalées.
