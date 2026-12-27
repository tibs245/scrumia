# What each aspect asks

Ten subjects a spec may speak of. Each is offered, never asked for: a project keeps the ones it
finds useful. For each, the question, a rule that answers it, and when it is reasonable to say it
is not relevant. That last one always takes a reason.

What the specs already require is no aspect: a reason to exist, criteria, a test for each
criterion, a criterion for each rule.

## `contracts`

What do two apps send each other, and is it written once for both?

- **A rule that answers it**: “The order sent to the kitchen carries its number, its dishes and
  its table. A field the kitchen does not know is refused.”
- **Not relevant**: everything happens in one app, and nothing goes in or out.

## `duplication`

Is each rule written in one place, and included wherever it applies?

- **A rule that answers it**: “Prices are rounded as `constraint/rounded-prices` says, and nowhere
  else.” Including the shared brick is often enough.
- **Not relevant**: the brick has nothing in common with another. `scrumia-spec duplicates <brick>`
  helps to tell.

## `security`

Who may do it, and what happens when someone tries without the right?

- **A rule that answers it**: “Only the manager cancels a paid order. Anyone else is refused, and
  the attempt is kept.”
- **Not relevant**: it shows only what is public, changes nothing and takes nothing in.

## `observability`

When it goes wrong, who finds out, and how?

- **A rule that answers it**: “An order the kitchen has not received after a minute is shown to
  the manager, with the reason.”
- **Not relevant**: the person sees the failure themselves, at once, and nothing goes on behind
  the screen.

## `performance`

How long may it take, and with how much at once?

- **A rule that answers it**: “The list of orders shows within a second, with a thousand orders in
  it.”
- **Not relevant**: it handles a handful of things and nobody waits for it.

## `reliability`

What happens when it stops halfway, or when something it relies on does not answer?

- **A rule that answers it**: “When the network is lost, the order is kept on the phone and sent
  once when it comes back.”
- **Not relevant**: it only reads what is on the machine, and starting again loses nothing.

## `maintainability`

What is likely to change later, and where would one change it?

- **A rule that answers it**: “The VAT rates are in one table that the accountant changes, with the
  day each begins.”
- **Not relevant**: it is meant to be thrown away, and the brick says when.

## `personal-data`

What is kept about a person, why, for how long, and how is it erased? This covers what GDPR asks
of a product; it does not replace legal advice.

- **A rule that answers it**: “The phone number is kept to say the order is ready, and erased the
  next day.”
- **Not relevant**: nothing about a person is kept, shown or sent, identifiers included.

## `accessibility`

Can someone use it with a keyboard, a screen reader or large text?

- **A rule that answers it**: “Every dish is reached and chosen with the keyboard alone, and the
  total is read aloud when it changes.”
- **Not relevant**: it has no screen, and prints nothing a person reads.

## `errors`

When it fails, what does the person read, and what can they do next?

- **A rule that answers it**: “When a card is refused, the customer reads why in one sentence, and
  the basket stays as it was.”
- **Not relevant**: it has no way to fail that a person would meet.

## An aspect of your own

A name and a sentence are enough: see [setting it up](setting-it-up.md#aspects). A good question
can be answered by a rule: “Does each screen stay readable in the dark?” rather than “Dark mode”.
