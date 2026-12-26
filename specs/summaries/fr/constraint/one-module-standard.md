# Le même niveau d'exigence pour chaque module [642c216c]

- `same-artefact-everywhere, no-sense-of-location` [419e9e4c]: Un module est le même objet partout, et le contrôle juge l'arbre reçu sans jamais demander où il se trouve.
- `no-local-tier` [77b2a606]: Hors marketplace, la même norme s'applique, sans niveau local ni variante allégée. Un module qui échoue sur la marketplace échoue aussi dans un projet.
- `no-exemption-for-the-owner` [f4cd88a2]: Tous les modules de la marketplace sont contrôlés, y compris le contrôle et l'audit eux-mêmes. Un défaut relevé sur eux est signalé comme ailleurs.
