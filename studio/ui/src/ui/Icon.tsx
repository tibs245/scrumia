import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { ICONS } from "~/lib/window";

const box = css({
  flex: "none",
  display: "inline-grid",
  placeItems: "center",
  width: "1.25em",
  height: "1.25em",
  "& svg": {
    width: "100%",
    height: "100%",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
});
const solid = css({
  display: "grid",
  placeItems: "center",
  width: "1.3em",
  height: "1.3em",
  lineHeight: "1",
  "& svg": { width: "100%", height: "100%", fill: "currentColor", fillRule: "evenodd" },
});

/** Drawn from what the studio ships only, never from a spec. */
const drawn = (inner: string) => ({ __html: `<svg viewBox="0 0 24 24">${inner}</svg>` });
// biome-ignore-start lint/security/noDangerouslySetInnerHtml: the shapes come from icons.json, packed with the studio
export const Icon = ({ name, className }: { name: string; className?: string }) => (
  <span className={cx(box, className)} aria-hidden="true" dangerouslySetInnerHTML={drawn(ICONS[name] ?? "")} />
);
export const Solid = ({ path }: { path: string }) => (
  <span className={solid} aria-hidden="true" dangerouslySetInnerHTML={drawn(`<path d="${path}"/>`)} />
);
// biome-ignore-end lint/security/noDangerouslySetInnerHtml: the shapes come from icons.json, packed with the studio
export const Sign = ({ text }: { text: string }) => (
  <span className={solid} aria-hidden="true">
    {text}
  </span>
);
