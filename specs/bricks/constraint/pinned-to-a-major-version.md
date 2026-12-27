# The rules are pinned to a major version of the library

- icon: pin
- params: source
- impact: 2
- usage: 2

## Why

- `protects`: A team on another major version would be told that sound code is wrong, or follow advice its library no longer accepts, without knowing why. With the version written down, they see at once whether the rules are meant for them.

## Rules

- `pin-beside-the-citation` answers `maintainability`: The plugin's README cites {source} and names beside it the major version the rules were written against.
- `drifted-is-rewritten` [BR-3] answers `maintainability`: A rule whose citation has drifted is rewritten against the pinned version.
