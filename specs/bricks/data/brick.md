# A brick

- uses: constraint/names-not-numbers

## Data

- `file`: One Markdown file, `specs/bricks/<kind>/<name>.md`. The kind is `constraint`, `data`, `mechanism` or `feature`.
- `head`: A title, then optional lines: `params` the names it asks for, `uses` one brick it includes with a value for each of that brick's parameters, `sketch` a drawing of its screen.
- `facts`: One line each under a section: a name, an optional case, the identifiers it used to have, then the text. One line per fact keeps two branches that touch two facts from conflicting on a reflowed paragraph.
- `sections`: Why, Rules, Screen, Contract, Data, Technical, Criteria. A reader asks for the ones they need; an absent section says there is nothing to say.

## Rules

- `nothing-outside-the-format`: A line the tool cannot place is an error. It would be served to nobody, and lost when an approval rewrites the file.
- `a-feature-says-why`: A feature has at least one Why and one criterion.
- `a-criterion-can-fail`: A criterion describes a situation that can turn out false, and names the test that proves it.
- `no-ticket`: A brick cites no ticket: the tracker holds those.

## Criteria

- `read-and-written-unchanged` (nominal): Given a well-formed brick, when it is read then written, then the file is identical. Test: `a_brick_survives_being_read_and_written`.
- `loose-sentence-refused` (limit): Given a sentence outside a fact, when the specs are checked, then it is an error naming the line. Test: `a_line_outside_the_format_is_an_error`.
- `incomplete-feature-refused` (limit): Given a feature with no Why or no criterion, when the specs are checked, then each is an error. Test: `a_feature_needs_a_why_and_a_criterion`.
