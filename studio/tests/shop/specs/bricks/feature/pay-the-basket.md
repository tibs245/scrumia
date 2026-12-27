# Pay the basket

- icon: shopping-cart
- area: Sale
- uses: contract/place-an-order
- uses: contract/announce-a-payment
- reached: start

## Why

- `value`: The customer pays for what they chose, in one go.

## Screen

- `total-in-sight`: The total stays in sight while the basket is long.

## Criteria

- `paid-once` (limit): Given a basket, when the button is pressed twice, then one order is placed. Test: `one_order_for_two_presses`.
