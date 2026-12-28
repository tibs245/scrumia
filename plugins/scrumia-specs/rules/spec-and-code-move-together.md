# Spec and code move together

A behaviour and the spec that describes it change in the same pull request.

What to look for in a review, since the diff alone shows neither:

- **The behaviour changed and no spec did.** Find the rule that owned it: `scrumia-spec find <words>` where specs are composed, the feature's index otherwise. The rule is now false, or the change was not asked for.
- **The spec changed and no code did.** Fine for a rule that was already true and only better said. Otherwise the spec describes something that is not built.
- **The rule is shared.** In composed specs, `scrumia-spec dependents <brick>` names every feature the change reaches. Each must still be true.
- **A criterion moved and its test did not**, or the reverse.
- **A rule moved and the criteria that prove it did not.** In composed specs they name it after `proves`: each must still be able to fail on it.
- **A rule asks for nothing.** One that only says what a brick does not cover goes under `Scope`, marked `(out)`.
- **The feature is built and does not say so.** In composed specs, its head names the app on `- implemented:`, and a gap left on purpose on `- debt:`. A gap this change closes loses its line.
- **The spec tells what it used to say.** It holds the current version only. History lives in git and the tickets, and in the file the contract's `changelog` names when there is one.

What else goes stale with a rule: its summaries, in a project that keeps some, and the prose of other files that restated it.
