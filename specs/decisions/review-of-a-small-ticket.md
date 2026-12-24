# Is a small ticket reviewed when it touches what the product does?

- state: open
- answer: the-diff-decides
- impact: high
- domain: process
- moment: review
- about: mechanism/role-review.small-label-business-diff
- about: mechanism/role-review.state-not-required

## Why

- The label is a guess made before the work; the diff is what was really done.

## Context

- Converting the former specs put side by side two sentences that disagree. Both were kept, because choosing is not a conversion's to do.
- One rule sends a `scope/S` ticket to the business role when its diff touches the product's specs. Another derives `not_required` from the label alone, whatever the diff.

## Options

- `the-diff-decides`: Yes: the files it changes decide, and the label only when they touch no spec.
  - for: A change to the product never goes by unseen because of a wrong label.
  - against: Some small tickets cost one more review.
- `the-label-decides`: No: the small label is enough to skip the review.
  - for: Known before starting, and cheaper.
  - against: A mislabelled ticket changes the product and nobody reads it.
