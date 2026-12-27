# How each level is computed

The levels help a person choose where to look. None of them holds anything back.

## The spec risk

**Spec risk = impact × probability.** Each goes from 1 to 4, so the risk goes from 1 to 16.
0 means unknown. It is never shown or sorted as a low risk.

Only the numbers are fixed. These words help to choose one:

| | Impact: how bad it is if it goes wrong | Probability: how likely it is |
|---|---|---|
| 1 | Hardly noticed | Hard to imagine |
| 2 | Annoying, and there is another way | Possible |
| 3 | Someone cannot do what they came for | Likely |
| 4 | Money, data or trust is lost | Expected, or already seen |

- The `impact` of the brick is used for each of its aspects. An impact on the line of an aspect
  takes its place.
- The probability has no default. Without one, the risk is unknown.
- `usage`, and the number of features a brick reaches, are shown beside the risk to help judge
  its probability. They are not in the calculation.
- This is not the `risk/*` label of a ticket, which says what a mistake in that work would cost.

The highest risk of a brick is the highest of its own aspects. The risks of a brick it includes
are shown apart, under that brick's name. Bugs do not change it.

## What counts as not analysed

- An aspect switched on that nobody looked at.
- An aspect treated or ignored on purpose whose risk is unknown.

An aspect that is not relevant is never one of them. Nor is one that only an included brick
answers: its risk is that brick's.

## Accepted gaps

The aspects ignored on purpose, counted beside the debt and never added to it. An impact and a
probability on one of them tell whether it is worth coming back to.

## To be read again

`scrumia-maturity confirm` keeps the fingerprint of the brick and of each brick it includes.
When one of those texts changes, the brick is to be read again. Changing only an assessment does
not ask for it.

## Stability

Stability is of a feature. It counts the bugs that name it, created in the last 120 hours, open
or closed. One closed as not planned or as a duplicate does not count.

| Bugs | Stability |
|---|---|
| None | Stable |
| 1 | To watch |
| 2 | Not stable |
| 3 or more | Unstable |
| Any, one of them with a spec risk of 9 or more | Unstable |
| The tickets could not be read | Unknown, with the reason |

A bug carries its levels on two lines of its ticket, `Impact: 3` and `Probability: 2`, on the
same scale. They are optional: a bug without them counts, at an unknown risk. The template is
[`templates/bug.md`](../templates/bug.md).
