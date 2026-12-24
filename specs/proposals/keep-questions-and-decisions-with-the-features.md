# Keep the questions and the decisions with the features

- state: undecided
- reason: Questions come up while designing, building and reviewing, and an agent often settles them alone. The answer then sinks in a conversation or a ticket, and nobody can list what is still open, what a person decided and what no person ever saw. The questions inbox carries an answer back to the session; it keeps nothing.
- question: A decision kept in the specs folder is versioned and reviewed with the code, so the whole team sees it. Is that right for every question, or do some stay personal?
- touches: feature/questions-inbox
- touches: data/github-deviation-record

## Changes

- create `data/decision`: A question, and what was decided
- add `data/decision.file` in Data: One file each in `specs/decisions/`, so two branches that add one never conflict. It holds the question, the choices considered, the answer when there is one, and why.
- add `data/decision.who-settled-it` in Data: Four states: open, settled by a person, settled by an agent alone, and overturned. The name of whoever settled it goes with it, and an agent never signs for a person.
- add `data/decision.sorted-by` in Data: It names the features or the rules it concerns, its domain (product, UX, security, technical, data, legal), its impact if it is wrong (low, medium, high), whether it blocks, and the moment it came up: design, development or review.
- add `data/decision.priority-is-computed` in Rules: The order in which to answer follows from what is written: blocking first, then impact, then how many features it reaches. Nobody maintains a second scale.
- create `feature/decision-register`: The register of questions and decisions
- use `feature/decision-register` -> data/decision
- add `feature/decision-register.value` in Why: For the person responsible for the product: they see in one place what waits for them and what was chosen without them, and can overturn it before it is built upon.
- add `feature/decision-register.an-agent-writes-its-choices` in Rules: An agent that settles something the specs do not say writes it down when it does so, with what it set aside. It asks instead of choosing when the impact is high or the domain is security or legal.
- add `feature/decision-register.a-person-confirms-or-overturns` in Rules: A person may confirm what an agent settled alone, or overturn it. Overturning says which features to look at again.
- add `feature/decision-register.the-rule-goes-in-the-spec` in Rules: Once settled, what the product does is written in the brick; the decision keeps the why and what was set aside. A choice of structure for the whole project remains an ADR.
- add `feature/decision-register.sorted-and-found` in Screen: One view lists them, open ones first, narrowed by state, domain, impact or feature. The drawer of a feature shows its own, and the quick search finds them.
- add `feature/decision-register.settled-alone-stands-out` in Screen: What an agent settled alone and no person has seen is marked as such everywhere it shows, and counted in what waits for a person.
- add `feature/decision-register.unseen-choice-is-counted` in Criteria (nominal): Given a decision settled by an agent alone, when the studio opens, then it is among what waits for a person until someone confirms or overturns it.
- add `feature/decision-register.agent-cannot-sign-for-a-person` in Criteria (limit): Given an agent recording a decision, when it gives a person as the one who settled it without words that person typed, then it is refused.
