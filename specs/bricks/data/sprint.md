# A sprint of the roadmap

- icon: calendar-range
- uses: constraint/refused-with-its-reason (thing = "a sprint", store = "the roadmap")
- uses: data/tracker-columns
- impact: 2
- usage: 2

## Why

- `serves`: The person who hands a session several lots of tickets: for each lot they can read its goal, its tickets, how far it is and what they will be able to try, without rebuilding that from the conversation.

## Scope

- `not-the-sprint-of-dev-flow` (out): It is not dev-flow's sprint, a batch of tickets executed in parallel on a branch of its own (`mechanism/sprint-branch`): a roadmap sprint may never be executed that way, and a batch executed that way need not be on the roadmap.
- `form-not-truth` (out) [BR-r11]: The mod checks the form of the testable list, not its truth. It cannot judge whether a line is really something a person can try; that stays with the agent and the person who reads the card.

## Data

### holds: What a sprint holds

- `name`: Non-empty text that identifies the sprint.
- `order` [BR-r1]: An integer, its place in the roadmap, unique in a project.
- `source` [BR-r1]: A kind (milestone, tickets, column, other) and a non-empty reference in free text.
- `objective` [BR-r1]: Non-empty text: what the sprint is for.
- `testable`: What a person can really try once the sprint is over, not what is merely implemented.
- `tickets` [BR-r1]: A non-empty list, each with an identifier as `data/ticket-row.ticket` says, a title, a description and its board status, no identifier twice in one sprint.
- `state` [BR-r1]: Planned, running or done.
- `overwrite`: Given only when the state disagrees with the tickets, and its one value is `tickets`: the state holds over them, on purpose (`feature/roadmap`).

### recording: Recording a sprint

- `resolved`: The time it was last resolved from its source, stamped by the mod, not given by the agent.

## Rules

### recording

- `a-lot`: A lot is whatever the person asks the session to take into account: a milestone, a list of ticket numbers, a board column, or something else. A sprint here is one such lot, as the roadmap names it. The agent resolves it and records it with its source.
- `order-is-unique` [BR-r1]: A sprint recorded under a new name with the order of another is refused, naming that sprint; recorded under its own name it keeps its order.
- `testable-never-silently-empty` [BR-r2]: The testable list names what a person can try, or is empty together with an explicit statement that nothing is testable, which the pane shows in words. An empty list without that statement is refused, and so is that statement beside a non-empty list.
- `recorded-by-name` [BR-r3]: A sprint recorded under a name that exists replaces it whole; under a new name it is added. Each recording restamps the time.
- `older-shape` [BR-r9] answers `reliability`: A sprint stored in an older shape, with parts missing, still shows what it has and says what it lacks, rather than failing to draw.

## Criteria

- `replaced-by-name` (nominal) [AC-48, BR-r3] proves `recorded-by-name`: Given a sprint recorded, then recorded again under the same name with another objective and state, and a second sprint under another name, when the roadmap is read, then the first sprint shows its latest objective only, and both sprints show. Test: records a sprint, then updates it in place by name.
- `malformed-refused` (limit) [AC-49, BR-r1] proves `constraint/refused-with-its-reason.nothing-stored`, `tickets`: Given a call with no name, an order that is not an integer, a source of unknown kind or empty reference, an empty objective, no testable list, an unknown state, no tickets, a ticket without description, or a ticket twice, when the agent records it, then the call is refused with a reason naming the fault, and the roadmap shows no sprint. Test: a malformed call is refused with its reason and stores nothing (fourteen cases, including those of AC-50 and an empty identifier).
- `nothing-testable-said` (limit) [AC-50, BR-r2] proves `testable-never-silently-empty`: Given an empty testable list without the statement that nothing is testable, then that statement beside a non-empty list, then the statement beside an empty list, when each is recorded, then the first two are refused, and the third is recorded and the pane says in words that nothing is testable. Test: a malformed call is refused with its reason and stores nothing (empty testable list, nothingTestable with a list); a sprint with nothing testable says so in words.
- `older-shape-draws` (limit) [AC-57, BR-r9] proves `older-shape`: Given a sprint stored with only a name, an order and an objective, when the pane is opened, then it draws, saying its source and its testable list are not recorded. Test: a sprint stored in an older shape still draws.
- `same-order-refused` (limit) [AC-71, BR-r1] proves `order-is-unique`: Given a sprint recorded at order 1, when another name is recorded at order 1, then the first name again at order 1, then the second call is refused with a reason naming the first sprint and nothing is stored, and the third replaces the first. Test: two sprints with the same order: the second is refused and the first stays.
