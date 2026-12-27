# What holds for a work item under any form

- icon: clipboard-list
- impact: 2
- usage: 4

## Why

- `protects`: A team that changes tracker would lose the way its tickets are written. And whoever picks up a ticket could no longer tell what was asked when it was opened, if today's rules had silently replaced those of the time.
- `origin`: Settled in August 2026: the form used to live inside the tracker's module, so a project could not keep one and change the other.

## Scope

- `level-is-declared-elsewhere` (out) [BR-9]: The form reads the level and does not define it: the module that owns the work items' vocabulary does, and says how.
- `classification-meaning-is-elsewhere` (out): A work item carries a measure of reach and a measure of risk; what each level of them means is specified in `feature/execution-policy`.
- `flow-is-elsewhere` (out): Where a work item is in its flow (columns, cards, transitions), and what is a ticket and what is a discussion, is specified in `feature/github-tracking`.
- `shipping-is-elsewhere` (out): How the change reaches the default branch (branches, isolation, the reviewable proposal) is specified in `feature/dev-flow`.
- `no-legal-rubric` (out): A form processes no personal data and mandates no legal rubric. A project that needs one contributes it through a rule of its own module, which owns the subject.

## Rules

- `tracker-renders` [BR-1] answers `maintainability`: The form states what a work item contains; the module filling the tracker slot renders it on its own tool (templates, labels, sub-issues) and defines none of it.
- `kept-as-written` [BR-5]: What is written into a work item stays as written. A rule that changes does not reach the items already open: bringing them into line is work someone decides to do, on the items they choose, and it leaves its own trace.
- `composed-by-the-modules` [BR-6] answers `maintainability`: A work item carries a definition of ready and a definition of done, and the form writes the content of neither. Each module the project runs contributes what it requires before work starts in its territory and before work is called finished, so two apps with different modules get different lists without a second form.
- `two-levels` [BR-9]: A work item is either a unit of value to be split or a piece of work to be executed. One form covers both: the level is a condition on the contributed rules, since ready to be split and ready to be started are not the same thing. There are two values and no more, or the form diverges again from underneath.
- `level-is-declared`: The level of a work item is declared. It is not inferred from having children, which do not exist yet when the item is written.
- `no-branch-name`: A form states no branch name: a name a tool derives and a human can mistype has one failure mode and no benefit.

## Criteria

- `lists-come-from-the-modules` (nominal) [AC-7] proves `composed-by-the-modules`: Given two apps of one project whose module lists differ, when the definition of ready is composed for a work item of each, then the two lists differ by exactly the rules those modules contribute, and the form module carries neither list in its own files. Test: none automated. Compose both lists and compare them.
- `not-recomputed` (limit) [AC-10] proves `kept-as-written`: Given an open issue written under a set of rules, when one of those rules changes, then the issue's body is unchanged and nothing marks it out of date on its own. Test: none automated. Change a rule and read an open issue.
- `other-level-not-reached` (limit) [AC-13] proves `two-levels`, `level-is-declared-elsewhere`: Given a contributed rule whose condition names one level, when the rules are assembled for a work item of the other level, then that rule is absent, and the level was read from the module that owns it, not decided by the form. Test: none automated. Assemble the rules for each level.
