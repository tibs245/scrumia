import { type RefObject, useCallback, useLayoutEffect, useState } from "react";

export type Box = { left: number; right: number; top: number; bottom: number; x: number; y: number };

/** Where each `data-stop` of a drawing ended up, and the room there is. Only the browser knows: the lines follow its layout. */
export function usePlaces(ref: RefObject<HTMLElement | null>, drawn: unknown) {
  const [seen, setSeen] = useState<{ width: number; at: Map<string, Box> }>({ width: 0, at: new Map() });
  // biome-ignore lint/correctness/useExhaustiveDependencies: what is drawn changes where things are.
  const look = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const from = el.getBoundingClientRect();
    const at = [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((n): [string, Box] => {
      const r = n.getBoundingClientRect();
      const [left, top] = [r.left - from.left, r.top - from.top];
      return [n.dataset.stop!, { left, top, right: left + r.width, bottom: top + r.height, x: left + r.width / 2, y: top + r.height / 2 }];
    });
    setSeen({ width: from.width, at: new Map(at) });
  }, [ref, drawn]);
  useLayoutEffect(() => {
    look();
    const watch = new ResizeObserver(look);
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [look, ref]);
  return seen;
}

/** Straight runs joined by round corners, through these points. */
export function path(points: [number, number][], round = 10) {
  const [start, ...rest] = points;
  let d = `M${start}`;
  for (const [i, p] of rest.entries()) {
    const next = rest[i + 1];
    if (!next) return `${d} L${p}`;
    const before = points[i]!;
    const toward = (to: [number, number]): [number, number] => {
      const [dx, dy] = [to[0] - p[0], to[1] - p[1]];
      const r = Math.min(round, Math.hypot(dx, dy) / 2);
      return [p[0] + Math.sign(dx) * r, p[1] + Math.sign(dy) * r];
    };
    d += ` L${toward(before)} Q${p} ${toward(next)}`;
  }
  return d;
}
