# Let a module own releases

- state: later
- reason: Nothing enforces the versioning rule today. A module answering a `release` question would derive versions from the commits and refuse a withdrawal without its window.
- touches: feature/release-versioning
- touches: mechanism/withdraw-a-published-name
- other-words: Should a plugin decide version numbers itself, based on the commit history?
- other-words: Could an extension handle versioning questions and block removal before its grace period?
- other-words: Un paquet peut-il calculer lui-même ses numéros de version à partir des commits ?
- other-words: Faut-il laisser chaque extension gérer ses publications et refuser un retrait prématuré ?
