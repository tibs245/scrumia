import { useId, useMemo, useRef, useState } from "react";
import { css } from "styled-system/css";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Screen } from "~/lib/types";
import { Icon } from "~/ui/Icon";
import { H3 } from "~/ui/text";
import { type Box, usePlaces } from "~/ui/wires";
import { ScreenBox } from "./ScreenBox";

/** The shortest way between two boxes, bent enough to be told from its neighbours. */
function curve(a: Box, b: Box) {
  if (Math.abs(a.y - b.y) < 8) return `M${a.x},${a.bottom} C${a.x},${a.bottom + 34} ${b.x},${b.bottom + 34} ${b.x},${b.bottom + 2}`;
  const down = b.y > a.y;
  const [y1, y2] = down ? [a.bottom, b.top - 2] : [a.top, b.bottom + 2];
  const mid = (y1 + y2) / 2;
  return `M${a.x},${y1} C${a.x},${mid} ${b.x},${mid} ${b.x},${y2}`;
}

type Band = { key: string; title: string; says?: string; some: Screen[] };
function useBands(): Band[] {
  const { screens, bricks } = useProject();
  const all = [...screens.values()];
  const anywhere = (s: Screen) => bricks.get(s.id)?.reached === "anywhere";
  const at = (depth: number) => all.filter((s) => s.depth === depth && !anywhere(s));
  const further = [...new Set(all.filter((s) => !anywhere(s) && s.depth).map((s) => s.depth!))].sort((a, b) => a - b);
  const written = all.some((s) => s.depth != null);
  return [
    { key: "0", title: t("Where people arrive"), says: t("The first screens they see."), some: at(0) },
    { key: "anywhere", title: t("Opened from anywhere"), says: t("The menu or the search leads there."), some: all.filter(anywhere) },
    ...further.map((d) => ({ key: `${d}`, title: d === 1 ? t("One step away") : t("{n} steps away", { n: d }), some: at(d) })),
    {
      key: "lost",
      title: written ? t("Nothing leads there") : t("The screens"),
      some: all.filter((s) => s.depth == null && !anywhere(s)),
    },
  ].filter((b) => b.some.length);
}

/** Every screen at once. The moves are many: only those of the screen pointed at are drawn. */
export function ScreensMap() {
  const { screens } = useProject();
  const bands = useBands();
  const [on, setOn] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const { at } = usePlaces(ref, screens.size);
  const lit = on ? screens.get(on) : undefined;
  const joined = useMemo(
    () =>
      lit
        ? [
            ...[...new Set(lit.to.map((x) => x.id))].map((to) => ({ from: lit.id, to })),
            ...lit.from.filter((f) => f !== lit.id && !lit.to.some((x) => x.id === f)).map((from) => ({ from, to: lit.id })),
          ]
        : [],
    [lit],
  );
  const near = new Set(joined.flatMap((l) => [l.from, l.to]));
  return (
    <div ref={ref} className={css({ position: "relative", display: "grid", gap: "4" })} data-screens-map="">
      <svg
        aria-hidden="true"
        className={css({
          position: "absolute",
          inset: "0",
          width: "full",
          height: "full",
          zIndex: 2,
          overflow: "visible",
          pointerEvents: "none",
        })}
      >
        <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 Z" className={css({ fill: "accent" })} />
        </marker>
        {joined.map(({ from, to }) => {
          const [a, b] = [at.get(from), at.get(to)];
          return (
            a &&
            b && (
              <path
                key={`${from} ${to}`}
                d={curve(a, b)}
                markerEnd={`url(#${id})`}
                className={css({ fill: "none", stroke: "accent", strokeWidth: "2" })}
              />
            )
          );
        })}
      </svg>
      {bands.map(({ key, title, says, some }) => (
        <section key={key} data-depth={key} className={css({ display: "grid", gap: "2" })}>
          <H3>
            {title}{" "}
            <small className={css({ color: "text-soft", fontFamily: "body", fontWeight: "body" })}>
              {plural(some.length, "screen")}. {says}
            </small>
          </H3>
          <div
            className={css({
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(200px, 100%), 1fr))",
              gap: "3",
              _dyslexic: { gridTemplateColumns: "repeat(auto-fill, minmax(min(250px, 100%), 1fr))" },
            })}
          >
            {some.map((s) => (
              <ScreenBox
                key={s.id}
                id={s.id}
                data-stop={s.id}
                data-lit={(on !== s.id && near.has(s.id)) || undefined}
                data-far={(lit && on !== s.id && !near.has(s.id)) || undefined}
                onPointerEnter={() => setOn(s.id)}
                onPointerLeave={() => setOn(null)}
                onFocus={() => setOn(s.id)}
                onBlur={() => setOn(null)}
                className={css({ "&[data-lit]": { borderColor: "accent" }, "&[data-far]": { opacity: "0.45" } })}
              >
                {!s.to.length && (
                  <span
                    title={t("Dead end: it leads nowhere")}
                    className={css({ display: "grid", placeItems: "center", color: "text-soft" })}
                  >
                    <Icon name="circle-dashed" />
                  </span>
                )}
              </ScreenBox>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
