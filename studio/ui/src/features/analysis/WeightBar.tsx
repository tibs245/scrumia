import { type ChartPoint, defineChart } from "@tanstack/charts";
import { barX } from "@tanstack/charts/bar";
import { Chart } from "@tanstack/charts/react/tooltip";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { portal } from "@tanstack/charts/tooltip/portal";
import { type ReactNode, useMemo } from "react";
import { css } from "styled-system/css";
import { number, plural, t } from "~/lib/language";

/** One section of a bar: what it is called, what that means, and how many words it holds. */
export type Segment = { key: string; name: ReactNode; label: string; says: ReactNode; words: number; colour: string; icon: ReactNode };
type Placed = Segment & { from: number; to: number };

export const share = (n: number, total: number) => {
  const percent = (100 * n) / Math.max(1, total);
  return percent > 0 && percent < 1 ? t("under 1 %") : `${Math.round(percent)} %`;
};
/** Worn by the content: the chart leaves its own box bare as soon as it is given one. */
const card = css({
  display: "grid",
  gap: "2",
  maxWidth: "min(360px, 80vw)",
  py: "3",
  px: "4",
  bg: "surface-raised",
  color: "text",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "md",
  boxShadow: "2",
  fontFamily: "body",
  fontSize: "base",
  lineHeight: "snug",
});

const About = ({ s, total }: { s: Segment; total: number }) => (
  <div className={card} data-tip="">
    <b className={css({ display: "flex", alignItems: "center", gap: "2" })}>
      {s.icon}
      <span>{s.name}</span>
    </b>
    <span className={css({ fontFamily: "display", fontWeight: "strong", fontSize: "lg", lineHeight: "1.2" })}>
      {plural(s.words, "word")}{" "}
      <small className={css({ fontFamily: "body", fontWeight: "body", color: "text-soft" })}>
        {t("{share} of the whole", { share: share(s.words, total) })}
      </small>
    </span>
    <span className={css({ color: "text-soft", fontSize: "sm" })}>{s.says}</span>
  </div>
);

/** The words of a feature, section after section. Pointing at one says what it is. */
export function WeightBar({
  segments,
  scale,
  height,
  on,
  onPoint,
  onPick,
  quiet,
}: {
  segments: Segment[];
  scale: number;
  height: number;
  on?: string | null;
  onPoint?: (key: string | null) => void;
  onPick?: (key: string) => void;
  quiet?: boolean;
}) {
  const total = segments.reduce((n, s) => n + s.words, 0);
  const definition = useMemo(() => {
    let at = 0;
    const placed = segments
      .filter((s) => s.words)
      .map((s): Placed => {
        const from = at;
        at += s.words;
        return { ...s, from, to: at };
      });
    return defineChart({
      marks: [
        barX(placed, {
          x1: (s) => s.from,
          x2: (s) => s.to,
          y: () => "words",
          key: (s) => s.key,
          fill: (s) => s.colour,
          stroke: () => "var(--surface)",
          strokeWidth: 2,
          radius: 3,
        }),
      ],
      scales: { x: { scale: scaleLinear().domain([0, Math.max(1, scale)]) }, y: { scale: () => scaleBand() } },
      guides: false,
      margin: 0,
      svgAnimation: true,
      tooltip: { use: tooltip, portal, placement: ["top", "bottom"], offset: 10 },
    });
  }, [segments, scale]);
  const keyOf = (p: ChartPoint<Placed> | null) => p?.datum.key ?? null;
  return (
    <div data-bar="" data-on={on ?? undefined} className={css({ width: "full", minWidth: "0", cursor: "default" })}>
      <Chart
        definition={definition}
        height={height}
        tabIndex={quiet ? -1 : 0}
        ariaLabel={segments.map((s) => `${s.label}: ${number(s.words)}`).join(", ")}
        onFocusChange={(p) => onPoint?.(keyOf(p as ChartPoint<Placed> | null))}
        onSelect={(p) => {
          const key = keyOf(p as ChartPoint<Placed> | null);
          if (key) onPick?.(key);
        }}
        renderTooltipBody={({ points }) => {
          const s = points[0]?.datum as Placed | undefined;
          return s && <About s={s} total={total} />;
        }}
      />
    </div>
  );
}
