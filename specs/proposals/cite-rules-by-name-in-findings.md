# Cite rules by name in what the audits print

- state: undecided
- reason: The audits print numbers such as `compound-components/BR-1`, which point at another rule than the one broken, and `modular-composition/BR-17` means two rules. Three implementation specs also describe contribution fields that the shipped files no longer use.
- question: Is changing what an audit prints a breaking change for the projects that read it?
- touches: feature/compound-components
- touches: feature/form-management
- touches: feature/html-css-and-accessibility
- touches: feature/runtime-validation
- touches: constraint/kotlin-language-lane
- other-words: Why do the reports show codes like BR-1 rather than a readable label?
- other-words: Would switching the report text to plain labels break tools that parse today's output?
- other-words: Pourquoi les rapports affichent-ils des numéros de règle plutôt que leur intitulé ?
- other-words: Changer le libellé des messages d'erreur casse-t-il les outils qui les lisent ?
