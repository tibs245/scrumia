# Which unit tests run before a ticket is reviewed?

- situation: A ticket changes only the website. Before it is reviewed, do we also run the quick tests of the other applications?
- state: settled-by-person
- answer: own-answer
- impact: low
- domain: technical
- moment: development
- about: constraint/test-levels-by-moment.at-gate-1
- about: constraint/test-levels-by-moment.gate-1-runs-unit-and-impacted
- settled: 2026-12-27
- by: tibs245
- said: Chosen in the studio: Tous ceux des fonctionnalités / scope touché. On essaye de testé tout ceux pertinents. En évitant de faire des tests non concernés.
- other-words: If only one site changed, must every app's checks execute before a colleague looks?
- other-words: Is it enough to verify just the application my edit affects during each rebase?
- other-words: Pour une modification du site seul, faut-il lancer les contrôles des autres applications ?
- other-words: Peut-on se limiter aux vérifications de l'application modifiée avant la relecture ?

## Why

- A person chose it: Chosen in the studio: Tous ceux des fonctionnalités / scope touché. On essaye de testé tout ceux pertinents. En évitant de faire des tests non concernés.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- The rule says all unit tests; its own criterion says those of the touched app.

## Options

- `the-touched-app`: All those of the app the ticket touches.
  - for: Fast enough to run at every rebase.
  - against: A break in another app is found only at the end of the sprint.
- `all-apps`: All those of the project.
  - for: Nothing breaks elsewhere unseen.
  - against: Slower with each app added, for a rare catch.
- `own-answer`: Tous ceux des fonctionnalités / scope touché. On essaye de testé tout ceux pertinents. En évitant de faire des tests non concernés.
