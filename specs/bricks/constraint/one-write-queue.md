# Writes go through one queue

- icon: list-end
- params: store, things, owner

## Rules

- `nothing-lost` [BR-q13, BR-i4, BR-r8]: Writes to {store} go through one queue, so {things} at the same moment are all kept.
- `one-process` [BR-q13, BR-i4, BR-r8]: Two processes writing the same {owner} at the same instant are not protected.
