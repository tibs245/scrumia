# Show the data sources, the contracts, and who depends on whom

- state: undecided
- reason: In a repository that holds several apps, one interface (REST, GraphQL) is provided by one app and used by several, and a change to its contract reaches all of them. Nothing shows it today. Proposed: read the files that exist already (OpenAPI, GraphQL schema, database schema) without copying them; tie each contract to the features that use it, to the app that provides it and to those that call it; show the tables with their types and relations. One view then says, for a feature, what is touched with it, where the work is hard, what could be shared, and which dependencies go round in a circle.
- question: In your projects, is the contract a file written by hand (`openapi.yaml`, `schema.graphql`), or is it generated from the code of the back end?
- touches: feature/studio-map
- touches: feature/studio-analysis
- touches: feature/composed-specs
