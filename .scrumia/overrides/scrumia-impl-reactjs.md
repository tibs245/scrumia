# scrumia-impl-reactjs in this project

`studio/ui` is the only React code here, and it has no server: the page is drawn in a
Tauri window, or opened as one file. What the module says of Server Components, of
`'use client'` and of the route segment does not apply.

In their place:

- Data comes from the Rust engine through `studio/ui/src/lib/queries.ts`, and from nowhere
  else. In the exported file, it comes from the page itself.
- A write is a mutation of that same file. It names what it may have changed.
- A form uses TanStack Form, not a form action.

Everything else the module says stands.
