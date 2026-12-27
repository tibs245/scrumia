# Is a small ticket reviewed when it touches what the product does?

- situation: Someone fixes a detail in ten minutes. Does a second reader have to look at it before it goes in?
- state: settled-by-person
- answer: own-answer
- impact: high
- domain: process
- moment: review
- about: mechanism/role-review.small-label-business-diff
- about: mechanism/role-review.state-not-required
- settled: 2026-12-25
- said: Cela dépends de l'impact et du niveau d'évidence je pense. Si c'est de l'UX basique, de la sécurité ou du tech c'est facilement déductible sans trop d'impact. Si cela impact le métier cela nécessite une relecture
- other-words: Must a tiny fix affecting users get a colleague's look before merging?
- other-words: Is a minor-change tag enough to skip a peer check, or should the content decide?
- other-words: Un petit correctif touchant le métier doit-il être relu par un autre ?
- other-words: Faut-il une seconde lecture pour une retouche rapide qui modifie le comportement visible ?

## Why

- A person chose it: Cela dépends de l'impact et du niveau d'évidence je pense. Si c'est de l'UX basique, de la sécurité ou du tech c'est facilement déductible sans trop d'impact. Si cela impact le métier cela nécessite une relecture

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- One rule sends a `scope/S` ticket to the business role when its diff touches the product's specs. Another derives `not_required` from the label alone, whatever the diff.

## Options

- `the-diff-decides`: Yes: the files it changes decide, and the label only when they touch no spec.
  - for: A change to the product never goes by unseen because of a wrong label.
  - against: Some small tickets cost one more review.
- `the-label-decides`: No: the small label is enough to skip the review.
  - for: Known before starting, and cheaper.
  - against: A mislabelled ticket changes the product and nobody reads it.
- `own-answer`: It depends on the impact and on how obvious the change is: basic UX, security or technical work with little impact is not reviewed; anything that touches the business is.
