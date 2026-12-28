# Check the stock

- icon: package-check
- effect: reads
- provided: api
- called: web

## Why

- `serves`: The customer learns that an article is gone before they fill their basket with it.

## Sends

- `article` (identifier): The reference of the article.
- `quantity` (integer, 1 to 999): How many are wanted.

## Receives

- `available` (yes or no): Whether that many are there.

## Criteria

- `enough-left` (nominal): Given 5 left, when 2 are wanted, then the answer is yes. Test: `says_yes_when_enough_are_left`.
