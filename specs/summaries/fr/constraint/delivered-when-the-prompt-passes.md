# Livré seulement une fois le message passé [1fc4c582]

- `protects` [b98afc0f]: Sans elle, un message refusé fait perdre ce qu'il portait, et vous croyez que l'agent l'a reçu.
- `origin` [a0aea202]: Une relecture de la première boîte à questions : elle cochait les réponses avant de savoir si le message était passé.
- `once, counted-after` [5c858718]: Ce qui accompagne votre message est livré une seule fois. Si le message est refusé, cela part avec le suivant.
