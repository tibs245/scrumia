import { css } from "styled-system/css";
import { RuleLink } from "~/features/Proof";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Brick, Point, Stage, Standing } from "~/lib/types";
import { live } from "~/lib/window";
import { LinkButton } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Row, surface } from "~/ui/layout";
import { BrickLink, Go } from "~/ui/links";
import { STAGES } from "~/ui/states";
import { Tag, type Tone } from "~/ui/Tag";
import { Prose, Soft } from "~/ui/text";

const TONES: Record<Stage, Tone> = { draft: "waits", complete: "plain", ready: "plain", implemented: "done", obsolete: "plain" };
const STEPS: Stage[] = ["draft", "complete", "ready", "implemented"];

/** How far one is, in a word. One that gathers others says how many of them are built. */
export function StageTag({ s }: { s: Standing }) {
  const some = s.parts && s.stage !== "implemented" && s.stage !== "obsolete" && s.parts[0] > 0;
  return (
    <Tag tone={TONES[s.stage]} icon={STAGES[s.stage][1]} data-stage-tag={s.stage}>
      {some ? t("{n} of {all} implemented", { n: s.parts![0], all: s.parts![1] }) : t(STAGES[s.stage][0])}
    </Tag>
  );
}
export const DebtTag = ({ n }: { n: number }) => (
  <Tag icon="coins" data-debt={n}>
    {t("Debt: {n}", { n })}
  </Tag>
);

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

function Points({ b, all, icon }: { b: Brick; all: Point[]; icon: string }) {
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

const step = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  minHeight: "10",
  px: "3",
  borderBottom: "3px solid",
  borderBottomColor: "border",
  color: "text-faint",
  lineHeight: "snug",
  "&[data-past]": { borderBottomColor: "ok", color: "text" },
  _current: { borderBottomColor: "accent", color: "accent", bg: "accent-surface", fontWeight: "strong" },
});

/** Where a feature is on its way, what the next step lacks, and what it owes once built. Worked out, never typed. */
export function StagePanel({ b }: { b: Brick }) {
  const s = b.standing;
  if (!s && !b.obsolete) return null;
  const stage = s?.stage ?? "obsolete";
  const now = STEPS.indexOf(stage);
  const next = STEPS[now + 1];
  const left = (before: Stage) => s?.lacks.filter((x) => x.before === before) ?? [];
  const count = (all: Point[]) => all.reduce((n, x) => n + x.n, 0);
  const later = count(left("ready"));
  return (
    <section
      className={cx(surface, css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", overflow: "hidden" }))}
      data-stage={stage}
    >
      {stage !== "obsolete" && (
        <ol
          className={css({ display: "grid", gridTemplateColumns: { base: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" } })}
          aria-label={t("How far it is")}
        >
          {STEPS.map((x, i) => (
            <li key={x} className={step} data-past={i < now ? "" : undefined} aria-current={i === now ? "step" : undefined}>
              <Icon name={i < now ? "check" : STAGES[x][1]} />
              {t(STAGES[x][0])}
            </li>
          ))}
        </ol>
      )}
      <div className={css({ display: "grid", gap: "2", py: "3", px: "4" })}>
        {stage === "obsolete" ? (
          <p className={css({ display: "flex", gap: "2" })}>
            <Icon name={STAGES.obsolete[1]} className={css({ mt: "1" })} />
            <span>
              <b>{t("Obsolete")}.</b> {t(STAGES.obsolete[2])} <Prose>{b.obsolete ?? ""}</Prose>
            </span>
          </p>
        ) : (
          <Row>
            <span className={css({ flex: "1 1 24ch" })}>
              {t(STAGES[stage][2])}
              {s!.apps.length > 0 && <Soft small>{t("Built in {apps}", { apps: s!.apps.join(", ") })}</Soft>}
            </span>
            {s!.parts && <StageTag s={s!} />}
            {stage === "ready" && live && !b.parts.length && (
              <LinkButton look="soft" icon={STAGES.implemented[1]} href={`#/edit/${b.id}`}>
                {t("Say where it is built")}
              </LinkButton>
            )}
          </Row>
        )}
        {next && next !== "implemented" && left(next).length > 0 && (
          <Fold
            open={count(left(next)) <= MANY || undefined}
            title={t("{points} missing to be “{step}”", { points: plural(count(left(next)), "point"), step: t(STAGES[next][0]) })}
            data-lacking={next}
          >
            <Points b={b} all={left(next)} icon="circle-dashed" />
          </Fold>
        )}
        {stage === "draft" && left("ready").length > 0 && (
          <Fold title={t("Then, to be “{step}”: {points}", { points: plural(later, "point"), step: t(STAGES.ready[0]) })}>
            <Points b={b} all={left("ready")} icon="circle-dashed" />
          </Fold>
        )}
        {s && s.owed > 0 && (
          <Fold title={t("Debt: {points}", { points: plural(s.owed, "point") })} data-owed={s.owed}>
            <Soft small>{t("It is built and used, and this still has to be settled. Each point is counted, none is guessed.")}</Soft>
            <Points b={b} all={s.debt} icon="coins" />
          </Fold>
        )}
      </div>
    </section>
  );
}
