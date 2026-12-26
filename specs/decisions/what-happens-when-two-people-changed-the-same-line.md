# What happens when two people changed the same line?

- situation: You reword a rule while someone else rewords it too. You ask to receive their work. Do you choose here which wording stays?
- state: settled-by-agent
- answer: say-and-stop
- impact: medium
- domain: product
- moment: design
- about: feature/studio-branches.conflicts-are-settled-elsewhere
- settled: 2026-12-26

## Why

- Nothing is lost by stopping. Choosing between two texts well takes a screen of its own, and it is not known yet how often this happens.

## Context

- Each rule stands on its own line, so this only happens when both touched the same rule.

## Options

- `say-and-stop`: The studio names the files and changes nothing. Someone settles it with another tool.
  - for: Nothing can be damaged from here.
  - against: Someone who does not know git needs help that day.
- `choose-here`: The studio shows both texts and lets one choose.
  - for: Everything stays in one place.
  - against: Much more to build and to get right.
