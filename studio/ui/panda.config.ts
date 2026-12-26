import { readFileSync } from "node:fs";
import { defineConfig } from "@pandacss/dev";
import { globalCss } from "./src/ui/global";

/** The vocabulary stays in design/tokens.css: Panda only learns its names, so a value is written once. */
const names = [
  ...new Set(
    [...readFileSync(new URL("../../design/tokens.css", import.meta.url), "utf8").matchAll(/^\s+--([a-z0-9-]+):/gm)].map((m) => m[1]!),
  ),
];
const TYPE_SIZES = /^text-(xs|sm|base|md|lg|xl|2xl|3xl|statement|display|hero)$/;
const group = (prefix: RegExp, keep = (n: string) => n.replace(prefix, "")) =>
  Object.fromEntries(names.filter((n) => prefix.test(n)).map((n) => [keep(n), { value: `var(--${n})` }]));
const COLOURS = /^(ground|surface|border|text|accent|human|agent|ok|area-|kind-|way-|sky)/;

export default defineConfig({
  preflight: false,
  presets: ["@pandacss/preset-base"],
  removeUnusedTokens: true,
  include: ["./src/**/*.{ts,tsx}"],
  outdir: "styled-system",
  jsxFramework: "react",
  conditions: {
    hover: "&:hover:not(:disabled)",
    focusVisible: "&:focus-visible",
    disabled: "&:disabled",
    checked: "&:has(:checked)",
    placeholder: "&::placeholder",
    current: "&[aria-current]",
    pressed: "&[aria-pressed=true]",
    unpressed: "&[aria-pressed=false]",
    expanded: "&[aria-expanded=true]",
    open: "&[open], &[data-state=open]",
    closed: "&[data-state=closed]",
    highlighted: "&[data-highlighted]",
    before: "&::before",
    first: "&:first-child",
    last: "&:last-child",
    empty: "&:empty",
    dyslexic: "[data-font=opendyslexic] &",
    tight: "@container main (max-width: 860px)",
  },
  theme: {
    keyframes: { arrive: { from: { opacity: "0" } }, slide: { from: { opacity: "0", translate: "24px 0" } } },
    breakpoints: { md: "861px", lg: "1101px", xl: "1240px" },
    tokens: {
      colors: {
        ...group(COLOURS, (n) => n),
        transparent: { value: "transparent" },
        current: { value: "currentColor" },
        done: { value: "color-mix(in oklab, var(--ok) 12%, var(--surface))" },
      },
      spacing: { ...group(/^space-/), 0: { value: "0" }, tight: { value: "var(--space-tight)" } },
      sizes: { ...group(/^space-/), full: { value: "100%" } },
      fontSizes: group(TYPE_SIZES, (n) => n.replace("text-", "")),
      fonts: group(/^font-/),
      fontWeights: group(/^weight-/),
      lineHeights: group(/^leading-/),
      letterSpacings: group(/^tracking-/),
      radii: { ...group(/^radius-/), 0: { value: "0" } },
      durations: group(/^dur-/),
      easings: group(/^ease-/),
      shadows: group(/^elev-/),
    },
  },
  globalCss,
});
