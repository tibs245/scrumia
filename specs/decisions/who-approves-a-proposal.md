# Who may approve a proposal?

- situation: A proposal waits, for example a rule about refunds. Once approved, it is a real rule, and agents build it. The skill said that the decision is the person's, but the command let an agent approve without having asked.
- state: settled-by-person
- answer: only-a-person
- impact: high
- domain: product
- moment: design
- about: mechanism/approve-a-proposal.only-a-person-approves
- settled: 2026-12-27
- by: tibs245
- said: Seulement une personne
- other-words: Can an agent say yes to an idea for the product?
- other-words: Who turns an idea into a rule that gets built?
- other-words: Un agent peut-il valider une idée à ma place ?
- other-words: Qui décide qu'une proposition entre dans les specs ?

## Why

- What the product does is decided by people. An agent that proposes and approves would decide alone.

## Context

- The person chose between the two. The agent chose how it is held: the command asks for the person's words, as it already does to settle a decision, and the tickets carry them.

## Options

- `only-a-person`: Only a person. An agent proposes and gives its opinion.
  - for: Nothing enters the product without somebody having wanted it.
  - against: An idea waits until somebody reads it.
- `an-agent-too`: An agent too.
  - for: Small ideas move on without waiting.
  - against: The product can drift without anybody having chosen it.
