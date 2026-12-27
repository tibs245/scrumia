# On the site, an arrival effect never costs the content

- icon: sparkles

## Why

- `protects`: Visitors with a poor connection, an old browser, scripts turned off or discomfort with movement. They would face an empty area where the text should be, with no way to bring it back, all for a decorative effect.

## Scope

- `controls-that-need-script` (out): A control that only a script can make work stays hidden without one. `feature/site-composer` says which of its controls do, and on what condition.

## Rules

- `nothing-waits-for-a-script`: No content is hidden by CSS that only JavaScript can un-hide. What arrives is hidden only under the class `.js` on the root; without it (no JavaScript, a failed script, an old browser, `prefers-reduced-motion: reduce`) nothing matches, and everything is drawn in its resting state from the first frame.
- `gate-before-first-paint`: `.js` is set by the inline script of `site/templates/partials/head.html`, the only code that runs before first paint, and only when `IntersectionObserver` exists and reduced motion is not asked for.
- `hidden-state-expires`: `.js` proves that a script able to un-hide is running, not that `motion.js` will arrive: the connection can drop before the deferred file. So the stylesheet that hides also un-hides, with a delayed `unhide` animation, because a timeout inside `motion.js` would never run. Any future rule that hides content carries the same expiry.
