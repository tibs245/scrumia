# Check the composition when a session starts

- state: later
- reason: A module enabled without a restart contributes nothing, in silence. It waits for a session hook that can report without blocking.
- touches: mechanism/composition-check
- other-words: Why does a newly enabled plugin do nothing until I reopen the editor?
- other-words: Can the editor warn me at launch when an extension was switched on but isn't active?
- other-words: Une extension activée sans redémarrage reste-t-elle muette, sans aucun message ?
- other-words: Faut-il un avertissement au lancement pour signaler une extension inactive ?
