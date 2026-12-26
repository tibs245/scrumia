import { type ReactNode, useMemo } from "react";
import { css } from "styled-system/css";
import { go } from "~/app/router";
import { cx } from "~/lib/cx";
import { number, plural, rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { Icon } from "~/ui/Icon";
import { Lead, Panel, Part, Titled } from "~/ui/layout";
import { BrickLink } from "~/ui/links";
import { KindSymbol } from "~/ui/Marks";
import { Big, H2, Soft } from "~/ui/text";
import { byOrigin, ORIGINS, originName, originSays } from "./origins";
import { share, WeightBar } from "./WeightBar";

export const Legend = ({ explained }: { explained?: boolean }) => (
  <ul
    className={cx(
      css({ display: "grid", gap: "3" }),
      explained
        ? css({ gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" })
        : css({ gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), max-content))", columnGap: "6" }),
    )}
  >
    {ORIGINS.map((kind) => (
      <li key={kind} className={css({ display: "flex", gap: "2", alignItems: "start" })}>
        <KindSymbol kind={kind} />
        <span>
          <b>{originName(kind)}</b>
          {explained && (
            <>
              <br />
              <span className={css({ color: "text-soft", fontSize: "sm" })}>{originSays(kind)}</span>
            </>
          )}
        </span>
      </li>
    ))}
  </ul>
);

/** What the figures say, so that nobody has to find it in the bars. */
function lessons(m: Model, all: Brick[]): { icon: string; text: ReactNode }[] {
  const { middle } = m.data;
  const heavy = all.filter((b) => b.weight.total > 2 * middle);
  const untested = all.filter((b) => b.weight.criteria && !b.weight.tested);
  const shared = m.data.bricks
    .filter((b) => b.kind !== "feature")
    .map((b) => ({ b, n: m.reached(b).length, words: b.weight.parts[0]?.words ?? 0 }))
    .sort((x, y) => y.n * y.words - x.n * x.words)[0];
  return [
    ...(heavy.length
      ? [
          {
            icon: "weight",
            text: (
              <>
                {rich("{features} weigh more than twice the middle one. The heaviest is {name}.", {
                  features: <Big>{plural(heavy.length, "feature")}</Big>,
                  name: <BrickLink id={heavy[0]!.id} href={`#/analysis/${heavy[0]!.id}`} />,
                })}
              </>
            ),
          },
        ]
      : []),
    ...(shared && shared.n > 1
      ? [
          {
            icon: "share-2",
            text: rich("{name} is the shared brick that weighs the most: {features} bring it in. Shortening it lightens them all.", {
              name: <BrickLink id={shared.b.id} />,
              features: <Big>{plural(shared.n, "feature")}</Big>,
            }),
          },
        ]
      : []),
    {
      icon: "clipboard-check",
      text: untested.length
        ? rich("{features} have criteria and no automated test.", { features: <Big>{plural(untested.length, "feature")}</Big> })
        : t("Every feature that has criteria names an automated test."),
    },
  ];
}

const row = css({
  display: "grid",
  gridTemplateColumns: { base: "minmax(0, 1fr) auto", md: "minmax(180px, 1.1fr) minmax(0, 2fr) 5rem 5.5rem 4.5rem" },
  alignItems: "center",
  rowGap: "1",
  columnGap: "4",
  py: "2",
  borderTop: "1px solid",
  borderTopColor: "border",
  _hover: { bg: "surface-sunken" },
});
const figure = css({ textAlign: "right", fontVariantNumeric: "tabular-nums" });
const later = css({ display: { base: "none", md: "block" } });

function Weighed({ b, scale }: { b: Brick; scale: number }) {
  const m = useProject();
  const segments = useMemo(() => byOrigin(m, b), [m, b]);
  const w = b.weight;
  const of = (n: number, all: number) => t("{n} of {all}", { n, all });
  return (
    <li className={row} data-weighed={b.id}>
      <BrickLink id={b.id} href={`#/analysis/${b.id}`} />
      <div className={css({ gridColumn: { base: "1 / -1", md: "auto" }, gridRow: { base: "2", md: "auto" } })}>
        <WeightBar segments={segments} scale={scale} height={28} quiet onPick={() => go(`#/analysis/${b.id}`)} />
      </div>
      <span className={figure}>{number(w.total)}</span>
      <span className={cx(figure, later)}>{of(w.tested, w.criteria)}</span>
      <span className={cx(figure, later)}>{of(w.checks.filter((c) => c.met).length, w.checks.length)}</span>
    </li>
  );
}

export function AnalysisScreen() {
  const m = useProject();
  const all = useMemo(() => [...m.features].sort((a, b) => b.weight.total - a.weight.total), [m]);
  const scale = Math.max(1, ...all.map((b) => b.weight.total));
  const own = all.reduce((n, b) => n + (b.weight.parts[0]?.words ?? 0), 0);
  return (
    <>
      <Titled title={t("What each feature weighs")}>
        <Lead>
          {t(
            "A feature weighs what has to be read to work on it: its own words, and those of all it includes. The longer it is, the more an agent spends and the more it can miss.",
          )}
        </Lead>
      </Titled>
      <Panel>
        <H2>{t("What stands out")}</H2>
        <ul className={css({ display: "grid", gap: "3" })}>
          {lessons(m, all).map((x) => (
            <li
              key={x.icon}
              className={css({ display: "flex", gap: "3", alignItems: "start", maxWidth: "88ch", "& a": { verticalAlign: "middle" } })}
            >
              <Icon name={x.icon} className={css({ mt: "1", color: "accent" })} />
              <span>{x.text}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Part sign="chart-column" title={t("From the heaviest to the lightest")} n={all.length}>
        <Legend explained />
        <Soft measure>
          {t(
            "Point at a section to know what it is, choose it to open the feature. The middle feature of this project holds {words}; {share} of all that is read is written in the features themselves.",
            {
              words: plural(m.data.middle, "word"),
              share: share(
                own,
                all.reduce((n, b) => n + b.weight.total, 0),
              ),
            },
          )}
        </Soft>
        <ul>
          <li
            className={cx(row, css({ borderTop: "0", color: "text-soft", fontSize: "sm", _hover: { bg: "transparent" } }))}
            aria-hidden="true"
          >
            <span>{t("Feature")}</span>
            <span className={later}>{t("Where its words come from")}</span>
            <span className={figure}>{t("Words")}</span>
            <span className={cx(figure, later)}>{t("Criteria with a test")}</span>
            <span className={cx(figure, later)}>{t("Checks met")}</span>
          </li>
          {all.map((b) => (
            <Weighed key={b.id} b={b} scale={scale} />
          ))}
        </ul>
      </Part>
    </>
  );
}
