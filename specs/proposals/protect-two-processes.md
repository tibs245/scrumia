# Protect two processes writing at the same time

- state: undecided
- reason: A known limit of the three session mods. Two windows on one project can lose a question, a ticket or a sprint. One shared brick changes, so all three follow.
- question: Has it been seen in use, or is it only possible on paper?

## Changes

- change `constraint/one-write-queue.one-process` @694ecfbe: Two processes writing the same {owner} at the same instant are both kept: the second waits for the first.
- add `constraint/one-write-queue.two-processes-kept` in Criteria (limit): Given two processes on the same {owner}, when both write to {store} at the same instant, then both writes are there.
