import { defineGlobalStyles } from "@pandacss/dev";

const HUES = {
  teal: "kind-teal",
  red: "kind-red",
  blue: "kind-blue",
  ink: "kind-ink",
  violet: "area-violet",
  gold: "area-gold",
  pink: "area-pink",
  green: "area-green",
  slate: "area-slate",
};
const hues = Object.fromEntries(Object.entries(HUES).map(([name, token]) => [`[data-hue=${name}]`, { "--hue": `var(--${token})` }]));

/** Only what no component can own: the elements themselves, the reader's typeface, and the hues. */
export const globalCss = defineGlobalStyles({
  // What is being written is not left under the bar that saves it.
  "html:has([data-save])": { scrollPaddingBottom: "160px" },
  "*, *::before, *::after": { boxSizing: "border-box" },
  // A Mac would pull the page beyond its ends, and the menu with it.
  html: { colorScheme: "var(--color-scheme)", overscrollBehavior: "none" },
  "[data-font=mono], [data-sample=mono]": { "--font-body": "var(--font-mono)", "--font-display": "var(--font-mono)" },
  "[data-font=opendyslexic], [data-sample=opendyslexic]": {
    "--font-body": '"OpenDyslexic", sans-serif',
    "--font-display": "var(--font-body)",
    "--tracking-tight": "0",
  },
  "[data-font=system], [data-sample=system]": { "--font-body": "system-ui, sans-serif", "--font-display": "var(--font-body)" },
  "[data-sample=standard]": { "--font-body": '"Source Sans 3", sans-serif' },
  ...hues,
  body: {
    margin: "0",
    background: "ground",
    color: "text",
    fontFamily: "body",
    fontWeight: "body",
    fontSize: "base",
    lineHeight: "body",
    overflowWrap: "break-word",
  },
  "h1, h2, h3, h4, p, ul, ol, dl, dd, pre, blockquote, fieldset": { margin: "0", padding: "0" },
  "ul, ol": { listStyle: "none" },
  a: { color: "inherit", textUnderlineOffset: "3px", textDecorationColor: "border-strong" },
  code: { fontFamily: "mono", fontSize: "sm", overflowWrap: "anywhere" },
  small: { fontSize: "sm" },
  table: { width: "100%", borderCollapse: "collapse" },
  "button, input, textarea, select": { font: "inherit", color: "inherit" },
  summary: { listStyle: "none", cursor: "pointer" },
  "summary::-webkit-details-marker": { display: "none" },
  ":focus-visible": { outline: "2px solid var(--accent)", outlineOffset: "2px" },
  "main:focus, [role=dialog]:focus": { outline: "none" },
  "::details-content": { transition: "opacity var(--dur-1) var(--ease-move)" },
  "details:not([open])::details-content": { opacity: 0 },
  // A drawing is dark pencil on white paper, whoever drew it: by night, light pencil on the page itself, hues kept.
  ":root[data-theme=dark] iframe": { filter: "invert(1) hue-rotate(180deg)", mixBlendMode: "screen" },
  "@media (prefers-color-scheme: dark)": {
    ":root:not([data-theme=light]) iframe": { filter: "invert(1) hue-rotate(180deg)", mixBlendMode: "screen" },
  },
  "@media (prefers-reduced-motion: reduce)": { "*": { transition: "none !important", animation: "none !important" } },
  "[data-motion=off] *": { transition: "none !important", animation: "none !important" },
});
