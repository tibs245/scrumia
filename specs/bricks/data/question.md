# A parked question

- icon: message-circle-question-mark
- uses: constraint/refused-with-its-reason (thing = "a question", store = "the inbox")
- impact: 3
- usage: 2

## Why

- `serves`: The person who has something to decide while an agent works: they get enough to answer later without rereading the session, and see whether the work is waiting on them.
- `origin`: It came with the first session mod, tried so that a model could set aside a decision belonging to the person instead of stopping the session on it. `docs/adr/0026`

## Data

- `number` [BR-q3]: Questions are numbered in the order they are parked, per project. A question removed leaves its number unused.

### content: What a question says

- `context`: The situation it arises from. Mandatory, non-empty text.
- `linked-ticket`: Optional free text naming the ticket the decision belongs to.
- `question`: The question itself. Mandatory, non-empty text.
- `impact`: What changes depending on the answer. Mandatory, non-empty text.

### choice: Answers and urgency

- `blocks` [BR-q1]: Mandatory boolean: true when part of the work cannot proceed without the answer, false when the work can go on.
- `suggested-answers` [BR-q1]: Mandatory: one to six non-empty texts, and optionally one recommended, which is copied from them.

## Rules

- `older-shape` [BR-q15] answers `reliability`: A question stored in an older shape, without the blocking mark, still shows, as one that can wait.

### lines: Where lines may break

- `single-lines` [BR-q17] answers `security`: The question, the linked ticket, every suggested answer and the recommendation are single lines: a line break or any control character in one of them refuses the call, with a reason naming the field. They are copied as they are beside the person's answer, so a line break would let the model write a line that passes for that answer.
- `several-lines` [BR-q17]: Context and impact are only drawn in the pane and may span several lines.

## Criteria

- `parked-in-order` (nominal) [AC-1, BR-q1, BR-q3] proves `number`: Given a question carrying every part of its shape, when the model parks it, then parks another, then each is accepted and numbered one after the other. Test: parks a question and numbers them in order.
- `malformed-refused` (limit) [AC-2, BR-q1] proves `suggested-answers`, `blocks`, `constraint/refused-with-its-reason.nothing-stored`: Given a call with no suggested answers, an empty list, more than six, a question that is not text, no blocking mark, or a recommendation outside the suggested answers, when the model parks it, then the call is refused with a reason naming the fault, and the inbox shows no question. Test: a malformed call is refused with its reason (six cases); six options are accepted, seven are refused.
- `older-shape-shows` (limit) [AC-16, BR-q15] proves `older-shape`: Given a question stored in the older shape, when the pane is opened and narrowed to the blocking ones, then it shows in the whole view and not in the blocking one. Test: a question stored without isBlocking still draws, as one that can wait.
- `line-break-refused` (limit) [AC-60, BR-q17] proves `single-lines`: Given a call whose question, linked ticket, one suggested answer or recommendation holds a line break, or whose question or ticket holds a control character, when the model parks it, then the call is refused with a reason naming the field, and nothing is stored. Test: a single-line field refuses a line break or a control character, naming the field (question, ticket, an options entry, recommended alone, a control character in the question, a unicode line separator in the ticket).
- `long-context-accepted` (nominal) [AC-61, BR-q17] proves `several-lines`: Given a call whose context and impact hold line breaks, when the model parks it, then it is accepted and numbered. Test: a multi-line context and impact are accepted.
