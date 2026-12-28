# How precise is a type in a contract?

- situation: A contract says that an order holds a quantity. The app sends 1000000, the server expected a small number, and the order is refused. What must the contract have said?
- state: settled-by-person
- answer: strict-with-limits
- impact: high
- domain: product
- moment: design
- about: data/field-type
- about: data/contract
- settled: 2026-12-27
- said: Bien prendre en compte une liste d'ENUM lié à leur contrainte. On peut s'inspirer de PgSQL pour être stricte. DATE, DATETIME, ENUM exact, taille des nombres, longueur des chaînes. Au niveau technique il pourra assouplir ou inversement selon la tech utilisée et les possibilités. Mais cela permet de s'accorder sur les différents types de données.
- other-words: Should each field in an agreement state its maximum length, range and allowed choices?
- other-words: Must every number and text field in an interface spec declare its size limits?
- other-words: Faut-il préciser la longueur maximale et les bornes de chaque champ dans le contrat ?
- other-words: Faut-il écrire la taille maximale des nombres et des textes, ou laisser chacun deviner ?

## Why

- Each side guesses what is not written, and they do not guess the same.
- A limit is quick to write when the thing is designed, and long to find once data exist that break it.

## Context

- The types take after those of PostgreSQL, the strictest most people know, without its names: a contract names no technology.
- The least that is asked: a text its length, a whole number its limits, a decimal its limits and its decimals, a choice its exact list, a list how many it holds, a moment its time zone. A field is there unless it says `optional`.

## Options

- `strict-with-limits`: Every type says its limits, and leaving one out is an error.
  - for: Nothing is left to guess, and the limits become tests.
  - against: Whoever designs has to decide limits they may not have thought of.
- `types-alone`: Text, number, date, and no limit.
  - for: Quick to write.
  - against: The two sides each choose their limits, and find out when it breaks.
- `limits-when-known`: The limits are welcome, and a missing one is a warning.
  - for: One starts without knowing everything.
  - against: A warning stays, and the guess is made anyway.
