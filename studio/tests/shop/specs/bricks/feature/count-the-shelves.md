# Count the shelves

- icon: warehouse
- area: Stock
- uses: data/article
- reached: anywhere
- implemented: api, mobile
- debt: The count of a shelf is not yet kept when the network is lost.

## Why

- `value`: The shop knows what is left.

## Rules

- `the-shelf-is-right`: When the shop and the screen disagree, what is on the shelf wins.

## Criteria

- `corrected` (nominal) proves `the-shelf-is-right`: Given 5 written and 4 on the shelf, when 4 is entered, then 4 is what customers see. Test: `corrects_the_stock`.
