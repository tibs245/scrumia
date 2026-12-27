import { Fragment, useId, useMemo, useRef } from "react";
import { css } from "styled-system/css";
import { type Aside, type Line, laid, type Stop, WAYS, type Way } from "~/features/journeyWays";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { chose } from "~/lib/preferences";
import type { Detour, Journey } from "~/lib/types";
import { Icon } from "~/ui/Icon";
import { Spec } from "~/ui/text";
import { type Box, path, usePlaces } from "~/ui/wires";
import { ScreenBox, screenName } from "./ScreenBox";

/** A sample of the line itself, so that the key reads without its colour. */
function Sample({ way }: { way: Way }) {
  const w = WAYS[way];
  return (
    <svg width="44" height="12" aria-hidden="true" className={css({ flex: "none" })}>
      <path d="M2,6 H32" fill="none" stroke={w.colour} strokeWidth="3" strokeDasharray={w.dash} strokeLinecap="round" />
      <path d="M32,1 L42,6 L32,11 Z" fill={w.colour} />
    </svg>
  );
}
const told = css({ display: "inline-flex", alignItems: "center", gap: "2", fontWeight: "strong", fontSize: "sm" });
export const WayName = ({ way }: { way: Way }) => (
  <span className={told} style={{ color: WAYS[way].colour }}>
    <Icon name={WAYS[way].icon} />
    {t(WAYS[way].name)}
  </span>
);
export const Key = () => (
  <ul className={css({ display: "flex", flexWrap: "wrap", rowGap: "2", columnGap: "6" })} data-key="">
    {(Object.keys(WAYS) as Way[]).map((way) => (
      <li key={way} className={css({ display: "inline-flex", alignItems: "center", gap: "2" })}>
        <Sample way={way} />
        <WayName way={way} />
      </li>
    ))}
  </ul>
);

/** What makes one leave the main way, in the colour of where it leads. */
const When = ({ d, wide }: { d: Detour; wide?: boolean }) => (
  <p className={cx(told, css({ alignItems: "start", lineHeight: "snug" }))} style={{ color: WAYS[d.way].colour }}>
    <Icon name={WAYS[d.way].icon} className={css({ flex: "none", mt: "0.15em" })} />
    <span>
      <Spec>{d.when}</Spec>
      {wide && !d.back && <span className={css({ fontWeight: "body" })}> {t("It ends there.")}</span>}
    </span>
  </p>
);

/** From one box to the next: along the row, down to a detour, or back up from it. */
function route(l: Line, a: Box, b: Box): [number, number][] {
  if (l.turn === "leaves")
    return [
      [a.x + 14, a.bottom],
      [a.x + 14, b.y],
      [b.left, b.y],
    ];
  if (l.turn === "rejoins") {
    const x = b.x - 14;
    if (Math.abs(a.x - b.x) < 2)
      return [
        [x, a.top],
        [x, b.bottom],
      ];
    return x > a.right
      ? [
          [a.right, a.y],
          [x, a.y],
          [x, b.bottom],
        ]
      : [
          [a.x, a.bottom],
          [a.x, a.bottom + 14],
          [x, a.bottom + 14],
          [x, b.bottom],
        ];
  }
  return [
    [a.right, a.y],
    [b.left, b.y],
  ];
}

const COLUMN = 132;
/** OpenDyslexic is wider: no word is cut in two for want of room. */
const WIDE = 160;
/** Under this width, the name of a screen goes below its picture. */
const ROOMY = 190;
const GAP = 34;
/** The whole journey at once: the main way on the first row, what leaves it below. */
function Spread({ j, id, at }: { j: ReturnType<typeof laid>; id: string; at: Map<string, Box> }) {
  return (
    <>
      <svg
        aria-hidden="true"
        className={css({ position: "absolute", inset: "0", width: "full", height: "full", overflow: "visible", pointerEvents: "none" })}
      >
        <defs>
          {(Object.keys(WAYS) as Way[]).map((way) => (
            <marker key={way} id={`${id}${way}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" fill={WAYS[way].colour} />
            </marker>
          ))}
        </defs>
        {j.lines.map((l) => {
          const [a, b] = [at.get(l.from), at.get(l.to)];
          return (
            a &&
            b && (
              <path
                key={`${l.from} ${l.to}`}
                d={path(route(l, a, b))}
                fill="none"
                stroke={WAYS[l.way].colour}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={WAYS[l.way].dash}
                markerEnd={`url(#${id}${l.way})`}
                data-way={l.way}
                data-turn={l.turn}
              />
            )
          );
        })}
      </svg>
      {j.asides.map((x) => (
        <div
          key={x.d.name}
          style={{ gridColumn: `${x.col + 1} / span ${x.span}`, gridRow: x.row * 2 }}
          className={css({ position: "relative", zIndex: 1, alignSelf: "end", pt: "4" })}
        >
          <span className={css({ display: "inline-block", bg: "surface" })}>
            <When d={x.d} wide />
          </span>
        </div>
      ))}
      {j.stops.map((s) => (
        <Placed key={s.key} s={s} />
      ))}
    </>
  );
}
const Placed = ({ s }: { s: Stop }) => (
  <ScreenBox id={s.at} data-stop={s.key} style={{ gridColumn: s.col + 1, gridRow: s.row * 2 + 1, borderColor: WAYS[s.way].colour }}>
    {s.last && <Arrived />}
  </ScreenBox>
);
const Arrived = () => (
  <span
    title={t("The goal is reached")}
    className={css({
      display: "grid",
      placeItems: "center",
      pl: "1",
      "[data-tight] &": { position: "absolute", top: "2", right: "8", height: "8" },
    })}
  >
    <Icon name="goal" className={css({ color: "var(--way-expected)", fontSize: "lg" })} />
  </span>
);

/** Without the room for a row: the main way goes down, and what leaves it stands under the screen it leaves. */
function Down({ j }: { j: ReturnType<typeof laid> }) {
  const m = useProject();
  const main = j.stops.filter((s) => s.row === 0);
  const back = (x: Aside) => j.lines.find((l) => l.turn === "rejoins" && l.from.startsWith(x.d.name))?.to;
  return (
    <ol className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" })}>
      {main.map((s, i) => (
        <Fragment key={s.key}>
          {i > 0 && (
            <li aria-hidden="true" className={css({ color: "var(--way-expected)", pl: "4", lineHeight: "1" })}>
              <Icon name="arrow-down" />
            </li>
          )}
          <li className={css({ display: "grid", gap: "2" })}>
            <ScreenBox id={s.at} data-stop={s.key} style={{ borderColor: WAYS.Expected.colour }}>
              {s.last && <Arrived />}
            </ScreenBox>
            {j.asides
              .filter((x) => x.col === s.col + 1)
              .map((x) => {
                const to = main.find((y) => y.key === back(x));
                return (
                  <div
                    key={x.d.name}
                    className={css({ display: "grid", gap: "2", ml: "5", pl: "3", pb: "2", borderLeft: "3px" })}
                    style={{ borderLeft: `3px ${x.d.way === "Failure" ? "dotted" : "dashed"} ${WAYS[x.d.way].colour}` }}
                  >
                    <When d={x.d} />
                    {j.stops
                      .filter((y) => y.row === x.row && y.col >= x.col && y.col < x.col + x.span)
                      .map((y) => (
                        <ScreenBox key={y.key} id={y.at} data-stop={y.key} style={{ borderColor: WAYS[y.way].colour }} />
                      ))}
                    <small style={{ color: WAYS[x.d.way].colour }}>
                      {to ? t("Then back to: {name}", { name: screenName(m, to.at) }) : t("It ends there.")}
                    </small>
                  </div>
                );
              })}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

export function Diagram({ j }: { j: Journey }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const plan = useMemo(() => laid(j), [j]);
  const { width, at } = usePlaces(ref, plan);
  const wide = chose("font") === "opendyslexic";
  const column = wide ? WIDE : COLUMN;
  const spread = width >= plan.cols * column + (plan.cols - 1) * GAP;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={t("The ways of “{name}”", { name: j.title })}
      data-tight={(spread && (wide || (width + GAP) / plan.cols - GAP < ROOMY)) || undefined}
      data-diagram={spread ? "spread" : "down"}
      className={css({ position: "relative", minWidth: "0", "&[data-diagram=spread]": { display: "grid", rowGap: "2", pb: "4" } })}
      style={spread ? { gridTemplateColumns: `repeat(${plan.cols}, minmax(${column}px, 220px))`, columnGap: GAP } : undefined}
    >
      {spread ? <Spread j={plan} id={id} at={at} /> : <Down j={plan} />}
    </div>
  );
}
