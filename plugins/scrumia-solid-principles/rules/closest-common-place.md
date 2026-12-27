# Each element lives at the closest common place of its users

*Refusal.* A file stored somewhere other than where its users are: reached from a neighbouring branch, or left above the only folder that needs it.

## What is refused

An element uses only what is beside it, below it, what a parent shares, or what is generic. Everything else is a reach into another branch:

```
features/
  cart/price.ts          used by cart/ and by checkout/
  checkout/Total.tsx     imports ../cart/price      refused: a neighbour's own file
```

The opposite is refused too: an element left higher than its users.

```
features/
  format-price.ts        used by checkout/ alone    refused: it is checkout's
  checkout/Total.tsx     imports ../format-price
```

## What is written instead

Needed by two places, an element moves up to their closest common parent. Needed by one alone, it goes down into it.

```
features/
  price.ts               shared by cart/ and checkout/
  checkout/format-price.ts
```

Moving it again later is normal: a new user takes it up, a lost one lets it go down. `scrumia-place <the app's folder>` says when and where. Run it after adding, moving or removing an import.

A generic element (design system, utils, anything planned to serve everyone) stays where it is, however many use it. That is a choice, not an accident: its folder is named in this module's `generic` setting. A generic element that imports a feature's file is reported through that file: cut the import before moving the file up for it.

The folder that puts the application together (its entry, its routes) opens every part once. Name it in the `assembles` setting: its use of a part says nothing of where that part lives. What it holds itself follows the rule like the rest.

## Why

The place of a file then says who depends on it. A change inside a folder stays inside it, deleting a feature deletes what only it needed, and nobody builds on a neighbour's detail without saying so by moving it.
