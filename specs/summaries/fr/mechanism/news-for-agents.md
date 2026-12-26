# Prévenir les agents au travail de ce qui a changé [0d07c42c]

- `names-only` [0c47b197]: Le message nomme les décisions changées, chacune en bref, et les règles ajoutées, reformulées ou retirées, par leur nom. Il dit comment lire chacune, sans autre texte.
- `computed, nothing-is-said` [d75ea276]: Il est calculé entre un commit donné et les spécifications d'aujourd'hui, sans liste tenue à la main. Sans changement, il le dit en une ligne.
- `narrowed-to-a-feature` [5c88548b]: Restreint à une fonctionnalité, il garde ce qui la touche ou touche une brique qu'elle inclut, depuis le commit de départ de l'agent.
- `only-what-changed` [f83b20d0]: Une décision tranchée et une règle reformulée depuis un commit sont toutes deux nommées, sans le texte de la règle ni les inchangées.
- `only-what-concerns` [5e58117b]: Restreint à une fonctionnalité, le message dit qu'aucun changement ne la concerne quand seule une brique non incluse a changé.
