# On the site, an effect never costs the content

- icon: sparkles
- impact: 3
- usage: 3

## Why

- `protects`: Visitors with a poor connection, an old browser, scripts turned off or discomfort with movement. They would face an empty area where the text should be, with no way to bring it back, all for a decorative effect.

## Scope

- `controls-that-need-script` (out): A control that only a script can make work stays hidden without one. `feature/site-composer` says which of its controls do, and on what condition.

## Rules

- `nothing-waits-for-a-script` answers `reliability`, `accessibility`: No content is hidden by CSS that only JavaScript can un-hide. What arrives is hidden only under the class `.js` on the root; without it (no JavaScript, a failed script, an old browser, `prefers-reduced-motion: reduce`) nothing matches, and everything is drawn in its resting state from the first frame.
- `gate-before-first-paint`: `.js` is set by the inline script of `site/templates/partials/head.html`, the only code that runs before first paint, and only when `IntersectionObserver` exists and reduced motion is not asked for.
- `hidden-state-expires` answers `reliability`: `.js` proves that a script able to un-hide is running, not that `motion.js` will arrive: the connection can drop before the deferred file. So the stylesheet that hides also un-hides, with a delayed `unhide` animation, because a timeout inside `motion.js` would never run. Any future rule that hides content carries the same expiry.
- `scroll-only-moves` answers `accessibility`: What follows the scroll (a picture straightening, a line being drawn) is only moved, never hidden or faded, and nothing is said by it. A browser that knows nothing of `animation-timeline` draws the resting state.
- `plays-once` answers `accessibility`: Nothing loops, blinks or starts again: an effect plays once, or follows what the reader does. No button to stop it is then needed.
- `decoration-is-silent` answers `accessibility`: An effect that carries no information (the light under the pointer, the names around the mascot) is out of reach of a screen reader, takes no click and is the same for whoever does not see it.

## Criteria

- `still-when-asked` (a11y) proves `nothing-waits-for-a-script`, `scroll-only-moves`, `plays-once`: Given a reader who asked for less movement, when any page is opened, then no animation runs and everything is visible. Test: `tools/test_site_motion.js`.
- `complete-without-scripts` (limit) proves `nothing-waits-for-a-script`, `hidden-state-expires`: Given a browser with JavaScript off, when any page is opened, then no element of the content is transparent. Test: `tools/test_site_motion.js`.
- `ends-by-itself` (a11y) proves `plays-once`, `decoration-is-silent`: Given a reader with no preference, when any page has been open for a few seconds, then no animation of it repeats, and the names around the mascot are hidden from a screen reader. Test: `tools/test_site_motion.js`.

## Assessment

- `reliability` (treated): Each new rule that hides content has to carry its own way back, written by hand. Probability 2.
