# Sur le site, chaque valeur vient des réglages de design [d6b634cc]

- `protects` [ddad65ab]: Une couleur changée une fois change partout, et les deux thèmes restent lisibles et cohérents.
- `origin` [015054af]: Une lueur était écrite à part pour le thème clair et pour le sombre : les deux ne correspondaient plus.
- `values-from-the-tokens` [d443e2ec]: Le site ne dessine aucune couleur, aucun espace ni aucune durée en propre : tout vient des valeurs partagées de conception. Seule exception, la géométrie d'un contrôle qui n'apparaît qu'une fois.
- `derived-not-copied` [81e81bdf]: Une teinte dérivée, comme un voile ou une lueur, se calcule à partir de sa source et ne recopie jamais sa valeur.
- `theme-is-a-token-redefinition` [a2d4c1bb]: Un thème redéfinit les valeurs partagées une seule fois, en clair et en sombre. Aucune section n'écrit rien par thème.
