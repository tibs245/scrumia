# Writes go through one queue

- icon: list-end
- params: store, things, owner
- impact: 3
- usage: 3

## Why

- `protects`: The person who relies on the list. When an agent records several entries at once, each write could erase the one before it: an entry would vanish without a message, and nobody would know to look for it.
- `origin`: The review of the first version of the questions inbox refused it as long as a question could be lost. The queue was the fix, then the two other session tools took it up.

## Scope

- `one-process` (out) [BR-q13, BR-i4, BR-r8]: Two processes writing the same {owner} at the same instant are not protected.

## Rules

- `nothing-lost` [BR-q13, BR-i4, BR-r8] answers `reliability`: Writes to {store} go through one queue, so {things} at the same moment are all kept.

## Assessment

- `reliability` (treated): The scope says two processes writing at the same moment are not protected. Probability 2.
