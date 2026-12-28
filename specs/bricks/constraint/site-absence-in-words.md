# On the site, an absence is shown and said in words

- icon: text-cursor-input
- params: thing, words
- impact: 2
- usage: 3

## Why

- `protects`: A visitor would take a gap for an oversight, or never notice it, and so expect something ScrumIA does not do. Someone who cannot make out a dashed line would miss the message altogether.
- `origin`: It follows from ScrumIA's position on what is missing: agents are told so and say it, instead of improvising. The site has to make that visible. `design/components/slot-index/spec.md`

## Rules

- `never-left-out`: {thing} is shown, never omitted: a missing row says "we forgot", a stated absence says "we decided".
- `said-in-words` answers `accessibility`: {thing} reads `{words}`. A dashed line may reinforce the words and is never the only signal, because a stroke style alone is not perceivable to everyone.
