import { css } from "styled-system/css";
import { RuleLink } from "~/features/Proof";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Brick, Point } from "~/lib/types";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { BrickLink, Go } from "~/ui/links";
import { Prose } from "~/ui/text";

const MANY = 6;
/** What a point is about, each one step away: a rule, a brick, a decision, or a sentence somebody wrote. */
function About({ all }: { all: string[] }) {
  const m = useProject();
  const one = (at: string) => {
    const r = m.rule(at);
    const d = m.data.decisions.find((x) => x.id === at);
    return r ? (
      <RuleLink r={r} />
    ) : m.bricks.has(at) ? (
      <BrickLink id={at} />
    ) : d ? (
      <Go href={`#/decision/${at}`}>{d.title}</Go>
    ) : (
      <Prose>{at}</Prose>
    );
  };
  const list = (
    <ul className={css({ display: "grid", gap: "1", pl: "6", pb: "1", fontSize: "sm" })}>
      {all.map((at) => (
        <li key={at}>{one(at)}</li>
      ))}
    </ul>
  );
  return all.length > MANY ? <Fold title={t("See which ones")}>{list}</Fold> : list;
}

/** What is missing or owed, each with what it is about. */
export function Points({ b, all, icon }: { b: Brick; all: Point[]; icon: string }) {
  return (
    <ul className={css({ display: "grid", gap: "2" })}>
      {all.map((x) => {
        const others = x.about.filter((at) => at !== b.id);
        return (
          <li key={x.what} data-point="">
            <p className={css({ display: "flex", alignItems: "baseline", gap: "2" })}>
              <Icon name={icon} className={css({ color: "human", transform: "translateY(0.12em)" })} />
              <span>
                {t(x.what)}
                {x.n > 1 && <b>{` (${x.n})`}</b>}
              </span>
            </p>
            {others.length > 0 && <About all={others} />}
          </li>
        );
      })}
    </ul>
  );
}
