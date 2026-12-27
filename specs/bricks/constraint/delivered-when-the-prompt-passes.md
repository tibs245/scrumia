# Delivered only once the prompt went through

- icon: mail-check
- params: carried
- impact: 3
- usage: 2

## Why

- `protects`: If a message is refused on its way, what it carried is lost without anyone being told: the person believes the agent received it, and the agent works without it. Sent twice, it would be handled as something new.
- `origin`: A review of the first questions inbox. That version ticked answers off before knowing whether the message had gone through; the correction promised no lost answer.

## Rules

- `counted-after` (essential) [BR-q10, BR-i8] answers `reliability`: {carried} counts as delivered only once the prompt carrying it went through; a prompt refused further down leaves it to the next one.
- `once` (essential) [BR-q9, BR-i8] answers `reliability`: {carried} is delivered once.
