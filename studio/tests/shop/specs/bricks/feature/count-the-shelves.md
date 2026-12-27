# Count the shelves

- icon: warehouse
- area: Stock
- uses: data/article
- reached: anywhere

## Why

- `value`: The shop knows what is left.

## Criteria

- `corrected` (nominal): Given 5 written and 4 on the shelf, when 4 is entered, then 4 is what customers see. Test: `corrects_the_stock`.
