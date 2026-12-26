# A fielded comment is found by its tokens

- icon: fingerprint-pattern
- params: record, substance, terms, token

## Why

- `serves`: Someone looking back over the whole project, at a sprint's end or in a retrospective: they can gather the records of one sort left on tickets, such as departures from the chosen model or review verdicts, without opening tickets one by one.
- `origin`: Pull request descriptions were once the only trace of repeated departures from the chosen model, and nobody counted them. The record moved to a comment on the ticket, searchable across the project.

## Rules

- `why-a-comment`: {record} is neither a label nor a Projects v2 field. A label can be queried and carries no {substance}, which is what matters; a field moves the record into board-side state, against the documented composition of `docs/adr/0009`. A comment carries the {substance}, lives beside the ticket, survives the executor and reuses a carrier the project already writes to.
- `trust-the-token`: Across the project, {record} is recognised by {token}, not by its prefix alone: the prefix matches prose about such records as readily as the records.
- `qualifier-never-folded`: `--match comments` is a flag of its own and never optional. Folded into the query string (`in:comments ...`), `gh` sends the whole rest of the string as the qualifier's value; GitHub discards what it cannot parse and answers with every issue of the repository, exit code 0, no warning.

## Technical

- `read-one-ticket`: For one ticket: `gh issue view <n> --json comments`.
- `search-the-project`: Across the project: `gh search issues --repo <owner>/<repo> --match comments {terms}`. The two terms are ANDed.

## Criteria

- `found-without-opening-tickets` (limit) [AC-11, AC-18]: Given issues across the project carrying {record} on different tickets, when {record} is searched by its tokens, then the matching issues are returned by a search over comment text, without enumerating a board or opening each issue; a term matching nothing returns nothing, and a search that returns the whole repository fails. Test: none automated. Run the search on tokens known to be present, then on one known to be absent.
