# Pay the basket

- icon: shopping-cart
- area: Sale
- uses: contract/place-an-order
- uses: contract/announce-a-payment
- reached: start
- implemented: web, mobile

## Why

- `value`: The customer pays for what they chose, in one go.

## Screen

- `total-in-sight`: The total stays in sight while the basket is long.
- `one-press-counts`: The button takes the first press and says it is at work: the next ones do nothing.

## Criteria

- `paid-once` (limit) proves `one-press-counts`: Given a basket, when the button is pressed twice, then one order is placed. Test: `one_order_for_two_presses`.
