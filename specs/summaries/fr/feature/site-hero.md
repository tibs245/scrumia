# Le haut de la page d'accueil [2e0a2050]

- `### words` [0a3a3e66]: Ce qu'on lit d'abord: Les premiers mots de la page et leur disposition.
- `### actions` [7d99ae3e]: Boutons et chiffres: Les deux boutons et les trois nombres.
- `### mascot` [ca6e75a3]: L'arrivée de la mascotte: Comment la petite mascotte apparaît.

- `value` [3eeea4f9]: Un nouveau visiteur comprend vite ce qu'est ScrumIA, et reste au lieu de partir.
- `search-result` [ddaa6943]: Les moteurs de recherche montrent aussi le titre et la phrase d'introduction, avant toute visite.
- `measure` [3a8941be]: Pas mesuré aujourd'hui, ni dans les moteurs de recherche ni sur la page.
- `only-the-hero` [fd9607b3]: Cette fonctionnalité ne fait que le haut de la page d'accueil. Ce qui suit, et l'en-tête, relèvent d'autres fonctionnalités.
- `counts-are-computed` [8516c4bd]: Les trois chiffres sont comptés à chaque construction, jamais tapés à la main. Un chiffre qui ne compte rien fait échouer la construction.
- `no-actor-colour` [683c3e82]: Le haut de page n'utilise que l'accent, le texte et les fonds, jamais les couleurs des humains ou des agents. Il ne devance pas la règle des couleurs d'acteurs.
- `one-state` [66f2bc1a]: Le haut de page n'a ni état vide, ni chargement, ni erreur : il s'affiche tel que construit, ou pas du tout.
- `reading-order` [f81a1c5f]: En haut de la page d'accueil, dans les deux langues, l'ordre est : surtitre, titre, accroche, boutons, Hop, chiffres.
- `copy` [4ce0a764]: Un surtitre, un titre sur trois lignes en très grand, puis une seule phrase d'accroche. Le tout est du texte simple, sans composant.
- `authored-breaks` [dfc96dba]: Les retours du titre sont écrits à la main, dans les deux langues, sans réglage automatique. Après un changement, revérifiez-les.
- `no-emphasised-word` [594c9e17]: Si les trois parties du titre pèsent autant, aucun mot n'est mis en avant. Le bouton plein reste alors le seul accent.
- `headline-agrees-with-the-page` [d1739c8a]: Le titre ne décrit pas les modules d'une façon qu'une section plus bas contredit. Il se vérifie contre les sections qui les décrivent.
- `two-controls` [85aff344]: Deux boutons : un bouton plein pour commencer, un bouton discret pour télécharger le studio. Un écran n'a qu'un bouton plein, pas un par section.
- `hop` [df949cec]: Hop s'affiche ici à sa taille par défaut, pour la première fois sur le site, selon ses règles de conception.
- `ring-first` [0f52d4fb]: L'anneau est visible dès la première image. Le surtitre, le titre et l'accroche n'apparaissent qu'après lui, jamais avant.
- `hop-arrives-once` [66185008]: L'arrivée de Hop ne se joue qu'une fois, seulement quand le script tourne, et ne boucle jamais. La boucle est réservée aux aperçus.
- `renders-with-its-breaks` [a68c515f]: Les pages d'accueil construites ne gardent aucun marqueur non rempli, et les retours du titre tombent au même endroit à toute largeur.
- `one-filled-control` [d927e9bc]: Un seul bouton plein figure dans le haut de page, et aucun autre élément visible n'a la couleur d'accent pleine.
- `counts-match-the-page` [95eb9b22]: Les trois chiffres égalent les modules, les lignes d'emplacements et les moments humains affichés sur la page.
- `arrival-plays-once` [347d11bb]: Avec JavaScript et sans mouvement réduit, l'anneau est visible dès la première image, Hop s'anime une fois, et le texte suit.
- `assembled-without-motion` [0c1fb849]: Sans JavaScript ou avec mouvement réduit, Hop et les six noms sont déjà en place, et rien ne bouge.
- `no-actor-colour-spent` [f8a34c8c]: Aucun élément du haut de page ne prend la couleur des humains ou des agents, ni leurs fonds.
- `headline-matches-the-sections` [3645ca61]: Le titre n'affirme rien que les sections suivantes démentent.
- `slots-dock` [61c889a2]: Les noms des six emplacements prennent place autour de Hop, une seule fois. Un lecteur d'écran les saute : il les lit plus bas.
