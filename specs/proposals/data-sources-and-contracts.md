# Show the data, the contracts, and who depends on whom

- state: undecided
- reason: In a repository that holds several apps, one contract is provided by one app and used by several, and a change to it reaches all of them. Nothing shows it today. Proposed: a contract is written by hand at design time, in words that name no technology: what is sent, what is received, the refusals, and examples that are its criteria. It names the data it carries, whose fields and relations are drawn. It says which app provides it and which features use it. What it is made with (REST, GraphQL) is a choice of the project, kept outside the specs, from which a standard file can be produced. One view then says, for a contract, a data or a feature, what is touched with it, where the work is hard, and which dependencies go round in a circle.
- question: Does the mock-up shown on 2026-12-27 say what you need?
- touches: feature/studio-map
- touches: feature/studio-analysis
- touches: feature/composed-specs
