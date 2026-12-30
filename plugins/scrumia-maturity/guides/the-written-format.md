# What is written in a brick

All of it is optional. A brick with none of it is complete as far as this module is concerned,
and `scrumia spec check` never asks for it. It checks only that what is written is well formed.

Three things can be written.

## Two lines in the head

`- impact: 4` says how bad it is when the brick fails, `- usage: 3` how much it is used. Each goes
from 1 to 4. A person decides them. [What the numbers mean](how-levels-are-computed.md).

## The aspect a rule answers

Before its colon, a rule names the aspect it answers. So does the title of a group, for each of
its rules:

```markdown
- `token-expires` answers `security`: A token expires after an hour.

### refused answers `errors`: When a payment is refused
```

A rule may answer several: `` answers `security`, `personal-data` ``. A criterion and a reason to
exist answer none.

## The section `Assessment`

The last section of the file. At most one line per aspect: its name, its status, a colon, the
reason, then the levels when somebody assessed them.

| Status | What it says | Reason |
|---|---|---|
| `treated` | The spec answers it | Optional, but the line then needs a level |
| `ignored` | Left out on purpose: a proof of concept, too costly, nothing to do it with yet | Required |
| `irrelevant` | Beside the subject, useless, or a risk too low. Counts as treated | Required |

- An aspect that rules already answer needs a line only to carry its risk.
- An aspect with neither a mark nor a line was not looked at. That is not a mistake.
- The levels come last: `Impact 2, probability 1.`, or only one of them.
- Saying an aspect is ignored or not relevant while a rule of the same brick answers it is shown as
  incoherent. The check says nothing of it.
- The line `confirmed` is written by `scrumia-maturity confirm <brick> <who>`, never by hand.

[`templates/assessment.md`](../templates/assessment.md) holds these lines, to fill. Remove those of
the aspects your project switched off, and those you have nothing to say of.

## A filled example

`specs/bricks/feature/pay-at-the-till.md`:

```markdown
# Pay at the till

- icon: store
- area: Orders
- uses: constraint/one-payment
- impact: 4
- usage: 3

## Why

- `value`: For a customer in a hurry: they pay, take their receipt and leave.

## Rules

- `price-shown`: The price shown is the price paid.
- `own-till` answers `security`: A cashier opens only the till they were given. Anyone else is refused, and the attempt is kept.

### refused answers `errors`: When a payment is refused

- `says-why`: The customer reads why in one sentence.
- `basket-kept`: The basket stays as it was, so they can pay another way.

## Criteria

- `wrong-till` (limit) proves `own-till`: Given a cashier in front of a till that is not theirs, when they open it, then it stays closed and the attempt is kept. Test: none automated, tried by hand on two tills.
- `card-refused` (limit) proves `says-why`, `basket-kept`: Given a card with no money left, when the customer pays, then they read why it was refused and the basket has not changed. Test: none automated, tried by hand with a test card.

## Assessment

- `security` (treated): Probability 2.
- `errors` (treated): The words were read by two cashiers. Impact 2, probability 2.
- `performance` (ignored): One shop and one till for now. Impact 2, probability 1.
- `personal-data` (irrelevant): Nothing is kept about the customer: the bank holds the card.
- `confirmed`: A. Person, 2027-01-05. feature/pay-at-the-till@a89be9c8, constraint/one-payment@62304280.
```

It includes `specs/bricks/constraint/one-payment.md`:

```markdown
# One payment for one basket

- icon: receipt
- impact: 4

## Why

- `protects`: A customer pays once. Without it, a till that starts again takes the money twice.

## Rules

- `paid-once` answers `reliability`: A basket already paid is never paid again, even when the till stops before the receipt is printed.

## Assessment

- `reliability` (treated): Probability 2.
```

What is read from it, with these six aspects switched on:

| Aspect | Read as | Spec risk |
|---|---|---|
| `security` | Treated, by `own-till` | 4 × 2 = 8, the impact being the brick's |
| `errors` | Treated, by the group `refused` | 2 × 2 = 4, the line giving its own impact |
| `reliability` | Treated, by `constraint/one-payment` | That brick's, shown under its name |
| `performance` | Ignored on purpose: one accepted gap | 2 × 1 = 2 |
| `personal-data` | Not relevant | None |
| `accessibility` | Nobody looked: one not analysed | Unknown |

The highest spec risk of the feature is 8. The confirmation holds as long as neither text changes.
