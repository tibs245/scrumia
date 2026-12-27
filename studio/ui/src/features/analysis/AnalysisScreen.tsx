import { type ReactNode, useMemo } from "react";
import { css } from "styled-system/css";
import { SaidTwice } from "~/features/Near";
import { SpecRisk } from "~/features/Risk";
import { DebtTag } from "~/features/Stage";
import { cx } from "~/lib/cx";
import { number, plural, rich, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import type { Brick, Stage } from "~/lib/types";
import { go } from "~/router";
import { Icon } from "~/ui/Icon";
import { Lead, Panel, Part, Titled } from "~/ui/layout";
import { BrickLink } from "~/ui/links";
import { KindSymbol } from "~/ui/Marks";
import { STAGES } from "~/ui/states";
import { Big, H2, Soft } from "~/ui/text";
import { AnalysisTabs } from "./AnalysisTabs";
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
                {rich("{features} weigh more than twice what is usual here ({words}). The heaviest is {name}.", {
                  features: <Big>{plural(heavy.length, "feature")}</Big>,
                  words: plural(middle, "word"),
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
        ? rich("{features} have criteria and no automated test: {names}", {
            features: <Big>{plural(untested.length, "feature")}</Big>,
            names: (
              <ul className={css({ display: "flex", flexWrap: "wrap", columnGap: "5", rowGap: "2", mt: "2" })}>
                {untested.map((b) => (
                  <li key={b.id}>
                    <BrickLink id={b.id} />
                  </li>
                ))}
              </ul>
            ),
          })
        : t("Every feature that has criteria names an automated test."),
    },
  ];
}

const row = css({
  display: "grid",
  gridTemplateColumns: { base: "minmax(0, 1fr) auto", md: "minmax(180px, 1.1fr) minmax(0, 2fr) 5rem 5.5rem 4.5rem" },
  _dyslexic: {
    gridTemplateColumns: {
      base: "minmax(0, 1fr) auto",
      md: "minmax(0, 1fr) auto",
      lg: "minmax(220px, 1.1fr) minmax(0, 1.4fr) 5.5rem 7rem 7rem",
    },
  },
  alignItems: "center",
  rowGap: "1",
  columnGap: "4",
  py: "2",
  borderTop: "1px solid",
  borderTopColor: "border",
  _hover: { bg: "surface-sunken" },
});
const figure = css({
  textAlign: "right",
  whiteSpace: "nowrap",
  "[aria-hidden] > &": { whiteSpace: "normal" },
  fontVariantNumeric: "tabular-nums",
});
const later = css({ display: { base: "none", md: "block" }, _dyslexic: { display: { base: "none", lg: "block" } } });
const bar = css({
  gridColumn: { base: "1 / -1", md: "auto" },
  gridRow: { base: "2", md: "auto" },
  _dyslexic: { gridColumn: { base: "1 / -1", lg: "auto" }, gridRow: { base: "2", lg: "auto" } },
});

function Weighed({ b, scale }: { b: Brick; scale: number }) {
  const m = useProject();
  const segments = useMemo(() => byOrigin(m, b), [m, b]);
  const w = b.weight;
  const missed = w.checks.filter((c) => !c.met);
  const of = (n: number, all: number) => t("{n} of {all}", { n, all });
  return (
    <li className={row} data-weighed={b.id}>
      <BrickLink id={b.id} href={`#/analysis/${b.id}`} />
      <div className={bar}>
        <WeightBar segments={segments} scale={scale} height={28} quiet onPick={() => go(`#/analysis/${b.id}`)} />
      </div>
      <span className={figure}>{number(w.total)}</span>
      <span className={cx(figure, later)}>{of(w.tested, w.criteria)}</span>
      <span className={cx(figure, later)}>{of(w.checks.length - missed.length, w.checks.length)}</span>
      {missed.length > 0 && (
        <p className={css({ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", columnGap: "4", color: "text-soft", fontSize: "sm" })}>
          {missed.map((c) => (
            <span key={c.what} className={css({ display: "inline-flex", alignItems: "center", gap: "1" })}>
              <Icon name="x" />
              {t("Not yet: {check}", { check: t(c.what) })}
              {c.of && ` (${of(...c.of)})`}
            </span>
          ))}
        </p>
      )}
    </li>
  );
}

const MOST = 5;
/** How many features are at each step, then those that owe the most. One made of others would count their debt twice. */
function HowFar({ all }: { all: Brick[] }) {
  const stages = Object.keys(STAGES) as Stage[];
  const owing = all.filter((b) => !b.parts.length && (b.standing?.owed ?? 0) > 0).sort((a, b) => b.standing!.owed - a.standing!.owed);
  return (
    <Part sign="milestone" title={t("How far each feature is")} says={t("Worked out from the specs: nobody types it.")}>
      <ul className={css({ display: "flex", flexWrap: "wrap", columnGap: "8", rowGap: "3" })} data-how-far="">
        {stages.map((x) => (
          <li key={x} className={css({ display: "flex", alignItems: "center", gap: "2" })}>
            <Icon name={STAGES[x][1]} className={css({ fontSize: "lg", color: "accent" })} />
            <Big>{number(all.filter((b) => b.standing?.stage === x).length)}</Big> {t(STAGES[x][0])}
          </li>
        ))}
      </ul>
      {owing.length > 0 && (
        <div className={css({ display: "grid", gap: "2" })}>
          <b>{t("The most debt")}</b>
          <ol className={css({ display: "grid", gap: "2" })}>
            {owing.slice(0, MOST).map((b) => (
              <li key={b.id} className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "3" })} data-owing-most={b.id}>
                <BrickLink id={b.id} />
                <DebtTag n={b.standing!.owed} />
                <SpecRisk b={b} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </Part>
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
        <AnalysisTabs here="weight" />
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
      <HowFar all={all} />
      <SaidTwice />
      <Part sign="chart-column" title={t("From the heaviest to the lightest")} n={all.length}>
        <Legend explained />
        <Soft measure>
          {t(
            "Point at a section to know what it is, choose it to open the feature. Half of the features of this project hold less than {words}, the other half more; {share} of all that is read is written in the features themselves.",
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
