# Ce qu'une brique dit de sa maturité [6669dfcd]

- `serves` [d8c4c645]: Qui écrit une spécification note de la même façon ce qui a été pensé, écarté ou jamais regardé.
- `reason` [3b8e2a9e]: Un aspect laissé de côté exprès ou sans objet dit pourquoi. Sans objet compte comme traité.
- `levels` [caae3e69]: Une brique peut donner son impact et son usage, de 1 à 4. Une personne les écrit, ou un agent après son accord.
- `marked-rule` [88f6f838]: Une règle peut dire à quel aspect elle répond.
- `marked-section` [004577c7]: Un groupe de règles peut répondre à un aspect : chacune de ses règles y répond alors.
- `assessment` [5758daea]: Une ligne par aspect dit traité, laissé de côté ou sans objet, la raison et le risque. Sans règle ni ligne, il n'est pas encore regardé.
- `confirmation` [cc47f59e]: Une ligne garde qui a confirmé, quel jour, et quelle version de chaque brique.
- `bug-lines` [d2c66931]: Un ticket de bug nomme sa fonctionnalité et donne un impact et une probabilité. Sans eux, il compte avec un risque inconnu.
- `assessment-template` [3c09f1b3]: Le modèle pour une brique porte l'impact, l'usage et une ligne à remplir par aspect allumé.
- `bug-template` [06cd4a0e]: Le modèle d'un ticket de bug le marque comme bug et demande l'impact, la probabilité, ce qui s'est passé et la fonctionnalité.
