# What shows without a tracker

The tracker is optional. It is read for one thing: the stability of a feature.

| | Without a tracker |
|---|---|
| Aspects, reasons, spec risks, accepted gaps | The same: they are written in the specs |
| Who confirmed, and what to read again | The same |
| Stability | Unknown, with the reason. Never stable |

The reason is one of these:

- the project composes no tracker, and no module publishes `scrumia-board`;
- the tracker could not read the tickets: no access, no network, no repository;
- there are too many tickets and only some were read. Bugs already found still count, and only a
  feature with none is unknown;
- nobody asked yet. The studio reads the tickets when you ask it to, and `scrumia-maturity --no-bugs`
  leaves them alone.

Another tracker can take this place by publishing a `scrumia-board` that answers
`bugs --recent` in the same form:

```json
{"ok": true, "since": "2027-01-01T10:00:00Z", "truncated": false,
 "bugs": [{"number": 12, "title": "Paid twice", "url": "https://example.org/12",
           "features": ["feature/pay-at-the-till"], "impact": 3, "probability": null}]}
```

When it cannot read them, it answers `{"ok": false, "error": "why"}`.
