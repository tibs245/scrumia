# Check the composition when a session starts

- state: later
- reason: A module enabled without a restart contributes nothing, in silence. It waits for a session hook that can report without blocking.
- touches: mechanism/composition-check
