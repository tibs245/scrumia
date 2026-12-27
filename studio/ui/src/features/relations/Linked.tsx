import { type CSSProperties, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";

/** From one brick to another; `far` when a third one stands between, `round` when it closes a circle. */
export type Edge = { from: string; to: string; far?: boolean; round?: boolean; says?: string };
export type Bound = {
  "data-node": string;
  "data-on"?: string;
  onPointerMove: () => void;
  onPointerLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
};

/** Everything tied to a node, up and down, however far. */
function tiedTo(id: string, edges: Edge[]) {
  const on = new Set([id]);
  const follow = (at: string, near: "from" | "to", far: "from" | "to") =>
    edges.forEach((e) => {
      if (e[near] === at && !on.has(e[far])) {
        on.add(e[far]);
        follow(e[far], near, far);
      }
    });
  follow(id, "from", "to");
  follow(id, "to", "from");
  return on;
}
function curve(box: DOMRect, a: DOMRect, b: DOMRect) {
  const y = (r: DOMRect) => r.top + r.height / 2 - box.top;
  const same = Math.abs(a.left - b.left) < 2;
  const [from, to] = a.left > b.left ? [b, a] : [a, b];
  const [x1, x2] = [from.right - box.left, (same ? to.right : to.left) - box.left];
  const bend = same ? 36 : (x2 - x1) / 2;
  const d = `M${x1},${y(from)} C${x1 + bend},${y(from)} ${same ? x2 + bend : x2 - bend},${y(to)} ${x2},${y(to)}`;
  return { d, x: (x1 + x2) / 2 + (same ? bend * 0.75 : 0), y: (y(from) + y(to)) / 2 };
}

const wires = css({
  position: "absolute",
  inset: "0",
  width: "full",
  height: "full",
  pointerEvents: "none",
  overflow: "visible",
  "@container main (max-width: 860px)": { display: "none" },
  "& path": {
    fill: "none",
    stroke: "border-strong",
    strokeWidth: "1.75",
    opacity: "0.75",
    transition: "opacity var(--dur-1) var(--ease-move)",
  },
  "& [data-far]": { strokeDasharray: "5 6" },
  "& path[data-round]": { stroke: "var(--kind-red)", strokeWidth: "2.5", strokeDasharray: "8 6", opacity: "1" },
  "[data-lit] > &": { "& path": { opacity: "0.12" }, "& path[data-on]": { stroke: "accent", strokeWidth: "2.5", opacity: "1" } },
});
/** On the middle of its line, whose colour it hides so that it can be read. */
const label = css({
  position: "absolute",
  zIndex: 1,
  translate: "-50% -50%",
  py: "tight",
  px: "2",
  borderRadius: "sm",
  bg: "ground",
  fontSize: "sm",
  fontWeight: "medium",
  whiteSpace: "nowrap",
  pointerEvents: "none",
  "@container main (max-width: 860px)": { display: "none" },
});
const faint = css({ "& path": { strokeWidth: "1", opacity: "0.45" } });

/** Draws a line per tie, and lights up everything tied to the node under the pointer or the keyboard. */
export function Linked({
  edges,
  className,
  quiet,
  style,
  children,
}: {
  edges: Edge[];
  className: string;
  quiet?: boolean;
  style?: CSSProperties;
  children: (bind: (id: string) => Bound) => ReactNode;
}) {
  const map = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<(ReturnType<typeof curve> | null)[]>([]);
  const [lit, setLit] = useState<string | null>(null);
  const on = useMemo(() => (lit ? tiedTo(lit, edges) : null), [lit, edges]);

  // Only the browser knows where the nodes ended up: the lines follow its layout.
  const draw = useCallback(() => {
    const at = map.current;
    if (!at) return;
    const box = at.getBoundingClientRect();
    const nodes = new Map([...at.querySelectorAll<HTMLElement>("[data-node]")].map((n) => [n.dataset.node!, n.getBoundingClientRect()]));
    setLines(
      edges.map((e) => {
        const [a, b] = [nodes.get(e.from), nodes.get(e.to)];
        return a && b ? curve(box, a, b) : null;
      }),
    );
  }, [edges]);
  useEffect(() => {
    const watch = new ResizeObserver(draw);
    watch.observe(map.current!);
    return () => watch.disconnect();
  }, [draw]);

  const bind = (id: string): Bound => ({
    "data-node": id,
    "data-on": on?.has(id) ? "" : undefined,
    // Not pointerenter: scrolling under a still pointer would take the light from the keyboard.
    onPointerMove: () => setLit(id),
    onPointerLeave: () => setLit(map.current?.querySelector<HTMLElement>("[data-node]:focus-visible")?.dataset.node ?? null),
    onFocus: () => setLit(id),
    onBlur: () => setLit(null),
  });
  return (
    <div
      ref={map}
      className={cx(css({ position: "relative", display: "grid", alignItems: "start" }), className)}
      style={style}
      data-lit={lit ? "" : undefined}
      data-map=""
    >
      <svg className={cx(wires, quiet && faint)} aria-hidden="true">
        {edges.map(
          (e, i) =>
            lines[i] && (
              <path
                key={`${e.from} ${e.to}`}
                d={lines[i].d}
                data-far={e.far ? "" : undefined}
                data-round={e.round ? "" : undefined}
                data-on={on?.has(e.from) && on.has(e.to) ? "" : undefined}
              />
            ),
        )}
      </svg>
      {edges.map(
        (e, i) =>
          e.says &&
          lines[i] && (
            <span key={`${e.from} ${e.to}`} className={label} style={{ left: lines[i].x, top: lines[i].y }}>
              {e.says}
            </span>
          ),
      )}
      {children(bind)}
    </div>
  );
}

export const node = css({
  position: "relative",
  zIndex: 1,
  display: "flex",
  alignItems: "center",
  gap: "3",
  width: "full",
  minHeight: "12",
  py: "2",
  px: "3",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "md",
  bg: "surface",
  textAlign: "left",
  textDecoration: "none",
  lineHeight: "snug",
  cursor: "pointer",
  transition: "opacity var(--dur-1) var(--ease-move), border-color var(--dur-1) var(--ease-move)",
  _hover: { borderColor: "accent" },
  "&[data-on]": { borderColor: "accent" },
  "[data-lit] &": { "&:not([data-on])": { opacity: "0.4" } },
  "& small": { display: "block", color: "text-soft", fontSize: "sm" },
});
export const column = css({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "5",
  alignContent: "start",
  minWidth: "0",
});
