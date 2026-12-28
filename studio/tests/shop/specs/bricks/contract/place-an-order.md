# Place an order

- icon: handshake
- uses: contract/check-the-stock
- effect: changes
- provided: api
- called: web, mobile

## Why

- `serves`: The customer sends what is in their basket. They get back an order to pay, or the reason why it is refused.

## Sends

- `customer` (identifier): The number of the customer.
- `lines` (list of data/basket-line, 1 to 100): What is in the basket.
- `discount-code` (text, 4 to 12, optional): A code they were given.

## Receives

- `order` (data/order): The order, to be paid.

## Refusals

- `out-of-stock`: An article is no longer there in the quantity asked for.
- `code-expired`: The discount code is no longer valid.

## Criteria

- `two-articles` (nominal): Given 2 coffees at 4.00 in stock, when the order is placed, then the answer is an order `to-pay` whose total is 8.00. Test: `places_an_order_of_two_articles`.
- `last-one-gone` (limit): Given an article with 0 in stock, when it is ordered, then it is refused with `out-of-stock` and nothing is written. Test: none automated. Ordered by hand from two windows.
- `old-code` (limit): Given a code that ended yesterday, when the order is placed with it, then it is refused with `code-expired`. Test: `refuses_an_expired_code`.
