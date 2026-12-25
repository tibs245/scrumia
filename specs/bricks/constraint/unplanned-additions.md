# What to do with something nobody asked for

- icon: circle-plus

## Rules

- `look-first`: Before adding anything the ticket does not ask for, look whether it was already thought of. What was declined or postponed is not built.
- `needed-by-a-criterion`: A criterion of the ticket cannot be met without it: build it, and say so in the pull request.
- `real-risk`: Leaving it out leaks data, loses data or stops the service: stop and ask the person.
- `already-a-rule`: The project's rules already require it: it is not an addition, apply them.
- `a-shortcut-taken`: Something was knowingly left worse than it should be: open a technical debt ticket that says what will force it to be repaid.
- `everything-else`: Write an undecided proposal and carry on with the ticket. The idea keeps the benefit of the doubt without entering the product unseen.
