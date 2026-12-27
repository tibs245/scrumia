# Order again

- icon: repeat
- area: Sale
- uses: contract/place-an-order
- leads: feature/pay-the-basket (the former basket is taken again)
- reached: anywhere

## Why

- `value`: The customer takes a former order again without looking for each article.

## Screen

- `lines-come-back`: The new basket holds what the former order held.

## Criteria

- `same-lines` (nominal) proves `lines-come-back`: Given a former order, when it is taken again, then the basket holds the same lines. Test: none automated. Compared by eye.
