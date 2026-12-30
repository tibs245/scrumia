# A fielded comment is found by its tokens

- icon: fingerprint-pattern
- params: record, substance, terms, token
- impact: 2
- usage: 2

## Why

- `serves`: Someone looking back over the whole project, at a sprint's end or in a retrospective: they can gather every record of one sort, on tickets and on pull requests, such as departures from the chosen model or review verdicts, without opening them one by one.
- `origin`: Pull request descriptions were once the only trace of repeated departures from the chosen model, and nobody counted them. The record moved to a comment on the ticket, searchable across the project.

## Rules

- `why-a-comment`: {record} is neither a label nor a Projects v2 field. A label can be queried and carries no {substance}, which is what matters; a field moves the record into board-side state, against the documented composition of `docs/adr/0009`. A comment carries the {substance}, lives beside the ticket, survives the executor and reuses a carrier the project already writes to.
- `trust-the-token`: Across the project, {record} is recognised by {token}, not by its prefix alone: the prefix matches prose about such records as readily as the records.
- `qualifier-never-folded`: `--match comments` is a flag of its own and never optional. Folded into the query string (`in:comments ...`), `gh` sends the whole rest of the string as the qualifier's value; GitHub discards what it cannot parse and answers with every issue of the repository, exit code 0, no warning.
- `full-page-is-not-the-end` answers `observability`: A search that returns as many results as its limit may lack some. It is reported as incomplete, and asked again by period (`--created`) until no part reaches the limit.

## Technical

- `read-one-ticket`: For one record: `gh issue view <n> --json comments` where it is kept on the ticket, `gh pr view <n> --json comments` where it is kept on the pull request.
- `search-the-project`: Across the project, two searches: `gh search issues --repo <owner>/<repo> --limit 1000 --match comments {terms}`, then the same with `gh search prs`. The two terms are ANDed.
- `pull-requests-too`: `gh search issues` never returns a pull request, and one kind of record is left there: the verdict of a role. One search alone gives a list that looks whole.
- `limit-is-asked-for`: Without `--limit`, `gh` stops at 30 results and says nothing.

## Criteria

- `found-without-opening-tickets` (limit) [AC-11, AC-18] proves `why-a-comment`, `trust-the-token`, `qualifier-never-folded`: Given issues across the project carrying {record} on different tickets, when {record} is searched by its tokens, then the matching issues are returned by a search over comment text, without enumerating a board or opening each issue; a term matching nothing returns nothing, and a search that returns the whole repository fails. Test: none automated. Run the search on tokens known to be present, then on one known to be absent.
- `on-both-carriers` (limit) proves `pull-requests-too`, `limit-is-asked-for`: Given {record} on tickets and on pull requests, more than 30 in all, when the project is searched, then every one is returned, whichever it sits on. Test: none automated. Compare the count of each search with the total GitHub gives for the same terms.
- `limit-reached` (limit) proves `full-page-is-not-the-end`: Given a search that returns exactly 1000 results, when it is reported, then the report says some may be missing, or names the periods it was split into. Test: none automated. Read the report.
