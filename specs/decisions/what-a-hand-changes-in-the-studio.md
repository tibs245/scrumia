# What can be changed by hand in the studio?

- situation: Someone reads a constraint in the studio and sees that one word is wrong. Until now they opened the file, or asked an agent. What may they do from the page itself?
- state: settled-by-person
- answer: every-sentence-in-place
- impact: high
- domain: product
- moment: design
- about: feature/studio-editing
- settled: 2026-12-27
- said: Identifier la plupart des données éditables et permettre d'avoir des vues « édition » pour éditer à la main les détails de chaque partie. Pour les parties composables, il faudrait absolument un Combobox qui permet de rechercher et sélectionner une règle, contrainte, contrat, AC existant pour le lier. Et s'il n'existe pas, avoir une possibilité de la créer facilement et rapidement de manière ergonomique.
- other-words: Could a person correct a typo on screen, skipping the files and any assistant?
- other-words: Is there a form where each rule's fields are edited, linking existing items to it?
- other-words: Peut-on corriger directement dans la page un mot erroné sans ouvrir de fichier ?
- other-words: Faut-il passer par un fichier ou un assistant pour retoucher une règle affichée ?

## Why

- Whoever sees the mistake is the best placed to correct it, at the moment they see it.
- Searching before writing is what keeps one rule from being written twice.

## Context

- The studio already writes a few things: a picture, an answer, an idea approved. Everything else about a brick was read only.
- Agents write the same files, sometimes at the same time.

## Options

- `every-sentence-in-place`: Each part has its fields, and one search links what exists or makes what does not.
  - for: Nobody needs to know the format of the files.
  - against: One more way for the specs to change, which has to respect what agents write meanwhile.
- `the-text-of-the-file`: One large text field with the file as it is.
  - for: Everything can be changed, at once.
  - against: One has to know the format, and a small mistake breaks the file.
- `ask-an-agent`: The page prepares a request, an agent writes.
  - for: Nothing new to learn.
  - against: Slow and costly for one word.
