# A contract between applications

- icon: handshake
- uses: data/field-type
- impact: 3
- usage: 2

## Why

- `serves`: The people who build two sides of one exchange, such as an app and the server it calls. Each starts from the same page, on their own, and the same examples tell both whether they kept to it.
- `origin`: In a repository that holds several apps, what one sends was only written in the code of the other. `specs/decisions/what-a-contract-is-written-in.md`

## Data

### writing: Writing a contract

- `contract-file`: One brick, `specs/bricks/contract/<name>.md`, for one thing that is asked for or announced. The features that rely on it include it.
- `both-sides`: `provided` names the app that answers, `called` those that ask, among the apps of the project.
- `effect`: `reads` when asking twice changes nothing, `changes` otherwise. It decides what one may safely do again after a failure.
- `kind-of-data`: `data/<name>` says one of three things: its `Fields`, for something that has several; its `Values`, for an exact list; or its `type`, for one value that is the same everywhere, such as an amount of money.

### exchange: What is sent and answered

- `sends-and-receives`: Under `Sends`, what the caller gives. Under `Receives`, what comes back when all goes well. Each line is a field with its type.
- `refusals`: Under `Refusals`, each reason to say no: a name the program reads, and what it means for the person.
- `examples`: Its criteria are its examples: given this, when it is asked, then this comes back. Each becomes a test on both sides.

## Rules

- `standard-file-comes-out` answers `contracts`: From the contracts, a file is written for the technology of the project: OpenAPI, or GraphQL. It carries every limit, refusal and example that technology can say. None is written while a contract has an error. It is never read back.

### writing

- `written-before-the-code` (essential) answers `contracts`: A contract is written by hand when the feature is designed, and the code follows it. It is never taken from the code of the side that provides it, which would describe what was done and not what was agreed.
- `names-no-technology` (essential) answers `maintainability`: It names no protocol, no address and no code number. What the project builds it with is one of its settings, kept outside the specs: with another one, not a word of the contract changes.
- `something-can-exist-first`: Two kinds of data that each need the other to be there first could never be made. One of the two fields is optional.

## Criteria

- `nothing-left-to-guess` (limit) proves `effect`, `examples`: Given a contract without its effect, without an example that goes well, or naming a kind of data that does not exist, when the specs are checked, then each is an error; a refusal no example shows is a warning. Test: `a_contract_leaves_nothing_to_guess`.
- `never-first-refused` (limit) proves `something-can-exist-first`: Given an order that must have a customer, and a customer that must have an order, when the specs are checked, then it is an error that shows the way round. Test: `data_that_each_need_the_other_first_can_never_be_made`.
- `openapi-keeps-the-limits` (nominal) proves `standard-file-comes-out`: Given sound contracts, when the OpenAPI file is written, then every length, limit, list and refusal is in it. Test: `the_openapi_file_carries_every_limit`.
- `graphql-says-the-same` (nominal) proves `standard-file-comes-out`: Given the same contracts, when the GraphQL file is written, then the same things have the same names, and the limits it cannot hold are said in words. Test: `the_graphql_file_names_the_same_things`.
- `no-file-from-a-wrong-contract` (limit) proves `standard-file-comes-out`: Given a contract with an error, when a file is asked for, then none is written and what to correct is said. Test: `a_file_is_only_written_from_sound_contracts`.
