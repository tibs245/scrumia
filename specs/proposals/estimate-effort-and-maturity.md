# Estimate effort and maturity

- state: undecided
- reason: Size alone does not say how much work a feature is, nor how solid its specification is. Counting gives indications; a grade needs a scale somebody chose.
- question: Which maturity scale is meant: the one with traceability and reuse, whose reference is still to be found?
- other-words: How could the studio show how big a feature is and how well it is written?
- other-words: Can we score a spec's completeness without pretending to predict the days of work?
- other-words: Comment indiquer la taille d'une fonctionnalité et la solidité de sa spécification ?
- other-words: Peut-on juger la qualité d'un cahier des charges sans inventer une durée de travail ?

## Changes

- add `feature/studio-analysis.effort` in Screen: Effort is shown as what it is made of: criteria to satisfy, features a change reaches, questions still open. No number of days is computed.
- add `feature/studio-analysis.maturity` in Screen: Maturity is shown criterion by criterion on the chosen scale, traceability and reuse among them, each with the count it comes from.
- add `feature/studio-analysis.maturity-is-explained` in Criteria (nominal): Given a feature on the scale, when its maturity is opened, then every level it does not reach says which count is missing.
