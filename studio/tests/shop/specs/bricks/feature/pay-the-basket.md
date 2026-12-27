# Pay the basket

- icon: shopping-cart
- area: Sale
- uses: contract/place-an-order
- uses: contract/announce-a-payment
- reached: start
- implemented: web, mobile
- impact: 4
- usage: 4

## Why

- `value`: The customer pays for what they chose, in one go.

## Screen

- `total-in-sight`: The total stays in sight while the basket is long.
- `one-press-counts` answers `reliability`: The button takes the first press and says it is at work: the next ones do nothing.

## Criteria

- `paid-once` (limit) proves `one-press-counts`: Given a basket, when the button is pressed twice, then one order is placed. Test: `one_order_for_two_presses`.

## Assessment

- `duplication` (treated): The price and the order are described once, and included here.
- `observability` (ignored): Nobody is told yet when payments stop arriving. The shop looks at the list each evening. Impact 4, probability 3.
- `accessibility` (treated): Tried with the keyboard alone and with a screen reader. Impact 3, probability 2.
- `maintainability` (irrelevant): The bank changes its side once a year, and says so months before.
- `confirmed`: Ana Martin, 2026-12-27. feature/pay-the-basket@b7bd38b7, contract/place-an-order@6b57923b, data/basket-line@9cdbb0a0, data/order@7bc87fa0, data/customer@ebca1aec, data/line@fed8f36b, data/article@8595819b, data/amount@1a996991, data/order-state@8cb377d0, contract/check-the-stock@3c029f96, contract/announce-a-payment@65967015.
