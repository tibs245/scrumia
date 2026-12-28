# Announce a payment

- icon: bell
- effect: changes
- provided: web
- called: api

## Why

- `serves`: The page the customer is looking at says that the payment went through, without being reloaded.

## Sends

- `order` (identifier): The number of the order.
- `result` (one of accepted | refused): What the bank answered.

## Criteria

- `accepted` (nominal): Given an order to pay, when its payment is accepted, then the page says so. Test: `shows_the_payment`.
