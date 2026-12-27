# What happens when two people changed the same line?

- situation: You reword a rule while someone else rewords it too. You ask to receive their work. Do you choose here which wording stays?
- state: settled-by-person
- answer: own-answer
- impact: medium
- domain: product
- moment: design
- about: feature/studio-branches.conflicts-are-settled-elsewhere
- settled: 2026-12-27
- said: Chosen in the studio: The conflit is managed with agent directly on chat during the git rebase / git merge. If we have the branche in conflits we can show a warning message / banner with prompt to ask resolution of conflits
- other-words: When teammates rewrite one sentence together, must the app let someone choose the wording?
- other-words: Does the app stop and warn when edits clash, or resolve the clash itself?
- other-words: Quand deux collègues retouchent la même règle, qui tranche la version gardée ?
- other-words: Faut-il que l'outil montre les deux textes et laisse choisir en cas de conflit ?

## Why

- A person chose it: Chosen in the studio: The conflit is managed with agent directly on chat during the git rebase / git merge. If we have the branche in conflits we can show a warning message / banner with prompt to ask resolution of conflits

## Context

- Each rule stands on its own line, so this only happens when both touched the same rule.

## Options

- `say-and-stop`: The studio names the files and changes nothing. Someone settles it with another tool.
  - for: Nothing can be damaged from here.
  - against: Someone who does not know git needs help that day.
- `choose-here`: The studio shows both texts and lets one choose.
  - for: Everything stays in one place.
  - against: Much more to build and to get right.
- `own-answer`: The conflit is managed with agent directly on chat during the git rebase / git merge. If we have the branche in conflits we can show a warning message / banner with prompt to ask resolution of conflits
