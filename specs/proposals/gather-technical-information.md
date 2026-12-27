# Gather the technical information in one view

- state: later
- reason: Sensitive data, GDPR, error codes, log formats, events and debugging are declared brick by brick; one view would sum them up for the whole product. Set after the first version of the maturity of the specs, by the person, on 2026-12-27.
- touches: feature/studio-analysis
- other-words: Where can I see all the error codes and log formats of the product at once?
- other-words: Comment voir d'un coup d'œil les données sensibles et les événements déclarés par toutes les specs ?

## Changes

- add `feature/studio-analysis.technical-view` in Screen: A technical view gathers what the bricks declare about sensitive data, GDPR, error codes, log formats, events and debugging. Each is written once, where it belongs, and only shown here.
