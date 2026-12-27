# What is a contract between two apps written in?

- situation: A shop and a mobile app both send orders to the same server. Who says what an order holds: a file written before the code, or one the server's code produces? And does that file speak of REST or GraphQL?
- state: settled-by-person
- answer: by-hand-and-neutral
- impact: high
- domain: product
- moment: design
- about: feature/composed-specs
- settled: 2026-12-27
- said: Écrit à la main, comme un contrat dès la conception. De cette manière ce contrat peut servir pour la documentation et comme test / critère d'acceptance. On ne doit pas avoir de dépendances directes avec une technique ou technologie dans les specs. Les contrats doivent être indépendants.
- other-words: Should a shop's order agreement be drafted manually or produced from the server code?
- other-words: Do we need an OpenAPI-style file, or can a plain-words description serve both sides?
- other-words: Faut-il rédiger à la main la description des échanges entre l'application et le serveur ?
- other-words: Doit-on utiliser un format standard comme GraphQL, ou décrire les commandes en mots simples ?

## Why

- The specs must be enough to build the project again on another technical base.
- Written at design time, one contract is the documentation, and its examples are the tests of whoever provides it and of whoever calls it.

## Context

- An OpenAPI or GraphQL file names a technology: it can be produced from the contract, never the other way round.

## Options

- `by-hand-and-neutral`: Written by hand at design time, in words that name no technology.
  - for: It outlives a change of technology, and both sides can start from it.
  - against: Someone keeps it true, which its examples verify.
- `standard-file-by-hand`: An OpenAPI or GraphQL file, written by hand.
  - for: Many tools read it already.
  - against: The specs depend on that technology.
- `from-the-code`: Produced by the code of the server.
  - for: Nothing to write.
  - against: It describes what was done, not what was agreed.
