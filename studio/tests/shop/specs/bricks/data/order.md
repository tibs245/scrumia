# An order

- icon: receipt

## Why

- `serves`: The customer, who finds what they asked for, and the shop, which prepares it.

## Fields

- `number` (identifier, unique): What tells it from the others.
- `customer` (data/customer): Who asked for it.
- `lines` (list of data/line, 1 to 100): What it holds, one line for each article.
- `state` (data/order-state): Where it stands.
- `total` (data/amount): What there is to pay.
- `discount-code` (text, 4 to 12, optional): The code given by the customer.
- `placed-at` (datetime): When it was confirmed.
