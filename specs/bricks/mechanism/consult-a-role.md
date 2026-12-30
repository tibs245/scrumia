# Consulting a role

- icon: message-circle
- impact: 3
- usage: 3

## Why

- `serves`: An agent refining, building or reviewing a ticket knows when to put a question to a standing role, instead of guessing or passing it straight to the person.
- `origin`: One refinement pass showed it: most tickets sent back as blocked were waiting on a question that a role would have answered in three minutes.

## Rules

- `when-a-role-is-consulted`: A role is consulted when any of these holds, and this is the entire condition: a business rule is ambiguous, missing or contradicted by two written statements; the change reaches beyond one feature or one app, the rule it changes being read elsewhere; an interface contract changes, or two apps disagree on what it says; the same question blocks several tickets, in which case one consultation serves them all.
- `a-condition-not-an-invitation`: The skills that route to a role state this condition and never invite one "when useful": an invitation without a trigger is a role never called, and the question is then answered on taste or carried to the human. Anything narrower becomes a list of exceptions, anything broader an invitation again.
- `every-entry-point`: The same condition holds for refinement, for execution and for review, not only for the skill that touches a ticket first.
- `the-report-says-who-was-asked` answers `observability`: A refinement report, an execution's pull request description and a review's verdict each state which roles were consulted, their answers and where each answer is recorded, or that no role was needed and which condition made the call. A report silent on this has not met the rule, whether or not a role was asked.
- `unreachable-is-reported` answers `reliability`, `errors`: A role that cannot be reached (its agent type does not resolve, its module is not installed, the question is outside every declared role) is reported as such, and the report names the gap instead of substituting a general agent in silence.
- `asked-once`: A question that blocks several tickets is asked once. The first ticket that meets the condition consults the role; later ones cite the answer, and an execution reads it from the ticket it is closing and does not ask again.

## Criteria

- `refinement-asks-the-owner` (nominal) [AC-17] proves `when-a-role-is-consulted`, `every-entry-point`, `unreachable-is-reported`: Given a refinement whose blocker is a question a role owns (a business rule is ambiguous, the change reaches beyond one feature, two written statements contradict, or the same question blocks several tickets), when the refinement completes, then the role was consulted and its answer is on the ticket, or the report names the role as unreachable and the gap that made it so. Test: none automated. Checked by reading the ticket and the report.
- `none-consulted-says-why` (limit) [AC-18] proves `the-report-says-who-was-asked`: Given a refinement that completes without consulting any role, when its report is written, then it names the roles it could have consulted and which condition did not apply; a report silent on the question fails. Test: none automated. Checked by reading the report.
- `execution-reuses-the-answer` (nominal) [AC-19] proves `asked-once`: Given a ticket whose refinement consulted a role and recorded the answer on it, when the execution runs and the same question still conditions the change, then the execution references that answer and does not ask again, or its report names the reason the answer no longer holds. Test: none automated. Checked by reading the ticket and the report.
- `review-names-what-ran` (limit) [AC-20] proves `unreachable-is-reported`: Given a pull request whose role review could not be reached (the agent type did not resolve, the module was not installed, or the question lies outside every declared role), when the pull request is marked ready, then its description names the role as unreachable and what ran in its place, a general agent handed the role's definition being named as such and never as the role. Test: none automated. Checked by reading the pull request.
- `one-consultation-per-pass` (limit) [AC-21] proves `asked-once`: Given two tickets of the same refinement pass blocked on the same role's domain, when the first ticket's refinement convenes the role and records the answer, then the second references it, and the role is convened once across the pass, not once per ticket. Test: none automated. Checked by reading both tickets.
