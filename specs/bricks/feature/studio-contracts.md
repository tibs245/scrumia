# The studio: contracts and data

- icon: database
- area: Specs and studio
- uses: data/contract
- uses: constraint/computed-never-stored
- leads: feature/studio-map (a contract or a kind of data is read whole)
- leads: feature/studio-editing (a contract or a kind of data is created)
- leads: feature/studio-settings (what the contracts are built with is chosen)
- reached: anywhere
- sketch: sketches/studio-contracts.html
- sizes: half, computer
- implemented: studio
- impact: 2
- usage: 2

## Why

- `value`: For whoever designs or builds an exchange between two apps. They see what is sent, what comes back and what is refused, how the data hold together, and who is concerned, before any code is written.
- `measure`: Not instrumented today; read by asking two people to build each side of one contract without speaking to each other.

## Screen

- `all-contracts`: One card for each contract: what it is for, who calls whom, whether it only reads, and whether every example has its test.
- `contract-page`: A contract reads from top to bottom: why it exists, who provides it and who calls it, what is sent, what comes back, why it may be refused, then its examples. Each example shows once, not again among the criteria. The features that rely on it are named beside.
- `field-line`: A field shows its name, its type, and what it is. What may be absent says so. A kind of data named there opens on a click.
- `drawn-data`: Each kind of data is a card with its fields, tied to those it holds, with the words of the tie: has one, may have one, has several. Each stands after what holds it. The exact lists and the values used everywhere are apart. An area keeps only the data its features use. On a narrow screen the ties are read on the fields.
- `on-the-feature`: The page of a feature shows, folded, the contracts and the data it relies on, with their fields.
- `built-with`: The page says what the contracts are built with here, and where to change it. In the window, the file for that technology is written where the person chooses.

## Criteria

- `limits-are-in-sight` (nominal) proves `contract-page`, `field-line`: Given a contract, when its page is opened, then each field shows its type, each refusal its meaning, and each example whether it has a test. Test: `studio/tests/shop.js`.
- `an-example-is-read-once` (limit) proves `contract-page`: Given a contract, when its page is opened, then an example is not repeated as a criterion further down. Test: `studio/tests/shop.js`.
- `data-of-an-area` (nominal) proves `drawn-data`: Given the drawing of the data, when an area is chosen, then the data none of its features uses are gone. Test: `studio/tests/shop.js`.
- `held-stands-after-holder` (limit) proves `drawn-data`: Given data that hold others, and two that hold each other, when they are drawn, then each stands after what holds it and none is missing. Test: `studio/ui/tests/contracts.test.ts`.

## Assessment

- `personal-data` (irrelevant): It shows the shape of what apps exchange, and keeps nothing about a person.
- `observability` (irrelevant): The person reads the screen, and nothing goes on behind it.
