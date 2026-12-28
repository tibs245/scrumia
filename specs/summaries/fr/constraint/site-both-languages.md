# Sur le site, chaque texte existe dans chaque langue [95be8fec]

- `protects` [cbf8e346]: Sans elle, il manque du texte dans une langue, et l'équipe traduit des phrases que personne ne voit.
- `origin` [f6d2563c]: Au début, un texte inutilisé donnait un simple avertissement. L'un d'eux est resté là sans que personne le voie.
- `shared-strings-not-checked-for-leftovers` [21210131]: Hors champ : le contrôle des textes inutilisés s'arrête aux textes de page. Les textes communs n'y sont pas contrôlés, exprès, car le constructeur en lit certains directement.
- `same-keys-in-every-language` [6f2fc944]: Les textes sont chargés par le même chemin dans chaque langue. Une clé présente dans une langue et absente d'une autre fait échouer la construction.
- `leftover-string-fails` [8b9bc400]: Un texte de page qu'aucun modèle ne lit fait aussi échouer la construction, dans quelque langue que ce soit.
