# L'anatomie d'un module [9e0c6cf4]

- `### files` [e9e88779]: Découper un module en fichiers: Quand un fichier doit en devenir plusieurs, et ce que contient un index.
- `### contents` [6679de55]: Ce qu'un module doit contenir: Ce qu'un module livre, et ce qu'il ne doit jamais livrer.
- `### documents` [05c8c1fe]: Les documents d'un module: Les documents qui voyagent avec le module, et ceux qui peuvent rester dehors.
- `### checking` [e41a9c09]: Qui vérifie quelle règle: Comment un programme et un lecteur se partagent la vérification.
- `### verdict` [64b13412]: Ce que donne le verdict: Ce que le contrôle signale, et ce qu'il ne touche jamais.

- `value` [36089792]: Qui écrit, audite ou modifie un module a besoin d'une forme énoncée, jugée par un verdict qui ne dépend pas d'un relecteur attentif.
- `measure` [f23fd607]: On mesure le nombre de constats sur les modules du dépôt, et combien de contrôles du validateur sont déjà couverts ailleurs.
- `slow-not-silent` [34b915b3]: La panne est lente, pas bruyante : un agent charge toute une compétence pour une phrase, et un défaut part faute de relecteur. Un module peut échouer à toutes les règles et pourtant se composer, d'où le besoin d'un contrôle.
- `the-one-test` [88426423]: Un module est bien fait si un agent trouve la bonne ligne sans charger le reste, et si un défaut ne passe pas faute de relecteur.
- `not-pluggability, not-what-a-change-costs` [9f0bcc9a]: Hors champ : ce qu'un module doit pour être branchable, et ce que coûte un changement, relèvent d'autres fonctionnalités.
- `one-concern-per-file, three-concerns-before-splitting` [956c7f00]: Un fichier répond à une seule question. On ne le découpe qu'à partir d'environ trois sujets distincts, jamais au nombre de lignes.
- `an-index-routes` [9f0a4a66]: Un index dit ce qui existe et quand ouvrir chaque partie, et rien d'autre.
- `carries-the-docs-it-needs, the-modules-copy-runs` [880b610a]: Un document dont une compétence a besoin est livré dans le module, et c'est la copie du module qui tourne.
- `lost-when-unreachable, the-act-not-the-form` [126d27c9]: Un document portant une règle ou une méthode est livré avec le module, sauf une source externe non copiable, citée avec sa licence.
- `one-authority-two-surfaces, both-may-reach-one-rule` [d82cea67]: Un programme tranche ce qu'il peut décider sans lire le sens, et l'audit lit le reste. Une règle peut être partagée, jamais posée deux fois.
- `who-judges-an-outward-reference` [f7f3d7a8]: Le contrôle voit qu'un lien sort du module. L'audit lit si le module a besoin de ce qu'il vise, ou seulement de sa raison.
- `a-consumer-adds-only-its-own` [2c6d866c]: Un appelant n'ajoute que ce que les contrôles ne couvrent pas, et ne refait rien de ce qu'ils couvrent.
- `kept-until-taken` [e62c8eb1]: Une règle qu'un contrôle pourrait trancher reste chez l'appelant, nommée comme telle, jusqu'à ce qu'il la prenne.
- `nothing-is-written` [39bd8663]: Les contrôles n'écrivent rien : ni réparation, ni fichier créé. La création de module le fait, avec un humain devant.
- `nothing-is-ranked, a-finding` [578beae2]: Un constat nomme le module, le fichier et la règle, sans gravité. Il ne signifie pas que le contrôle a échoué.
- `absences-are-rules-too, never-inside-a-module` [06514946]: Une absence se vérifie comme une présence : pas de doublon, de lien cassé, de script manquant ni de nom publié qui ne tourne pas.
- `shipped-data-is-checked` [01afa99a]: Les fichiers de données sont facultatifs. Ceux qui sont livrés se lisent, ne déclarent que ce qui existe et ne contiennent que des briques permises.
- `a-role-ships-its-agent` [3f5b85e3]: Un module qui déclare un rôle permanent livre aussi l'agent de ce rôle.
- `unshipped-role-elsewhere` [1f58bf4a]: Hors champ : un rôle activé qu'aucun module ne livre est signalé quand on réunit l'équipe.
- `four-runs-write-nothing` [d0fbc6c0]: Quatre passages sur un module fautif ne créent, ne réparent ni ne reformatent rien, et chaque second passage redit le premier.
- `the-gate-delegates, what-the-gate-keeps` [9d0bd254]: La porte du marché reprend chaque règle commune à un contrôle sans la vérifier deux fois, et garde seulement ce que personne d'autre n'applique.
- `one-shape-for-both` [41831126]: Les constats du contrôle et de l'audit ont la même forme : module, fichier, règle et une ligne, sans trace de leur origine.
