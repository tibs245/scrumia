# Prévenir les agents au travail de ce qui a changé [0d07c42c]

- `serves` [ecbf9ab4]: Un agent déjà au travail apprend ce qui a changé depuis son départ, sans tout relire.
- `origin` [d4b0b31b]: Plusieurs agents travaillent en même temps : une réponse peut changer ce qu'un autre écrit.
- `names-only` [74836e98]: Le message nomme les décisions changées, chacune en bref, les règles et les inclusions qui ont bougé, les chemins entre écrans, et les nouvelles idées, à ne pas construire. Il dit comment lire chacune, sans autre texte.
- `computed, nothing-is-said` [d75ea276]: Il est calculé entre un commit donné et les spécifications d'aujourd'hui, sans liste tenue à la main. Sans changement, il le dit en une ligne.
- `narrowed-to-a-feature` [5c88548b]: Restreint à une fonctionnalité, il garde ce qui la touche ou touche une brique qu'elle inclut, depuis le commit de départ de l'agent.
- `only-what-changed` [f83b20d0]: Une décision tranchée et une règle reformulée depuis un commit sont toutes deux nommées, sans le texte de la règle ni les inchangées.
- `only-what-concerns` [5e58117b]: Restreint à une fonctionnalité, le message dit qu'aucun changement ne la concerne quand seule une brique non incluse a changé.
