import { useState } from "react";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import type { Brick, Stage, Standing } from "~/lib/types";
import { live } from "~/lib/window";
import { Button, LinkButton } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Panel } from "~/ui/layout";
import { STAGES } from "~/ui/states";
import { H2, Prose, Soft } from "~/ui/text";
import { Measures } from "./Measures";
import { Points } from "./Points";
import { type Said, SayStage } from "./SayStage";

const STEPS: Stage[] = ["draft", "complete", "ready", "implemented"];

/** What a step asks, answered one by one. What is missing says where to settle it. */
function Asked({ b, s, step }: { b: Brick; s: Standing; step: Stage }) {
  const all = s.checks.filter((x) => x.before === step);
  const points = [...s.lacks, ...s.debt];
  return (
    <ul className={css({ display: "grid", gap: "2", pb: "2", fontSize: "sm" })}>
      {all.map((x) => {
        const missing = points.filter((y) => y.what === x.lack);
        return missing.length ? (
          <li key={x.says}>
            <Points b={b} all={missing} icon="circle-dashed" />
          </li>
        ) : (
          <li
            key={x.says}
            className={css({ display: "flex", alignItems: "baseline", gap: "2", color: x.lack ? "text" : "text-soft" })}
            data-met={x.lack ? undefined : ""}
          >
            <Icon
              name={x.lack ? "circle-dashed" : "check"}
              className={css({ color: x.lack ? "human" : "ok", transform: "translateY(0.12em)" })}
            />
            {t(x.lack ?? x.says)}
          </li>
        );
      })}
    </ul>
  );
}

const rail = css({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "2rem minmax(0, 1fr)",
  columnGap: "3",
  pb: "3",
  // The way from one step to the next, green once walked.
  _before: {
    content: '""',
    position: "absolute",
    left: "calc(1rem - 1px)",
    top: "2rem",
    bottom: "0",
    borderLeft: "2px solid",
    borderLeftColor: "border",
  },
  "&[data-past]": { _before: { borderLeftColor: "ok" } },
  "&[data-end]": { _before: { display: "none" } },
});
const dot = css({
  display: "grid",
  placeItems: "center",
  width: "2rem",
  height: "2rem",
  borderRadius: "50%",
  border: "2px solid",
  borderColor: "border",
  bg: "surface",
  color: "text-soft",
  "[data-past] > &": { borderColor: "ok", color: "ok" },
  "[aria-current] > &": { borderColor: "accent", bg: "accent", color: "accent-ink" },
});

/** Where a feature is on its way, from top to bottom: what each step asks, how to move it, and its figures. */
export function StageCard({ b }: { b: Brick }) {
  const [saying, setSaying] = useState<Said | null>(null);
  const s = b.standing;
  if (!s && !b.obsolete) return null;
  const stage = s?.stage ?? "obsolete";
  const gone = stage === "obsolete";
  const now = STEPS.indexOf(stage);
  const writes = live && !b.module;
  // The one that moves it on stands out; the others are there without asking for anything.
  const act = (what: Said, icon: string, says: string) =>
    writes &&
    (saying === what ? (
      <SayStage b={b} what={what} onDone={() => setSaying(null)} />
    ) : (
      <Button
        look={what === "implemented" && stage === "ready" ? "soft" : "plain"}
        icon={icon}
        className={css({ justifySelf: "start" })}
        onClick={() => setSaying(what)}
        data-say={what}
      >
        {says}
      </Button>
    ));
  const free = (what: "draft" | "obsolete", says: string) =>
    writes && <SayStage b={b} what={what} clears={says} onDone={() => setSaying(null)} />;
  return (
    <Panel className={css({ gap: "4" })} data-stage={stage}>
      <H2 className={css({ display: "flex", alignItems: "center", gap: "3" })}>
        <Icon name="milestone" className={css({ fontSize: "xl" })} />
        {t("How far it is")}
      </H2>
      {s && (
        <ol aria-label={t("How far it is")}>
          {STEPS.map((x, i) => {
            const asked = s.checks.filter((y) => y.before === x);
            const met = asked.filter((y) => !y.lack).length;
            const missing = met < asked.length;
            const here = i === now;
            return (
              <li
                key={x}
                className={rail}
                data-step={x}
                data-past={!gone && i < now ? "" : undefined}
                data-end={i === STEPS.length - 1 ? "" : undefined}
                aria-current={here ? "step" : undefined}
              >
                <span className={dot}>
                  <Icon name={!gone && i < now ? "check" : STAGES[x][1]} />
                </span>
                <div className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "1", pt: "1" })}>
                  <p className={css({ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: "3" })}>
                    <b className={here ? css({ color: "accent" }) : undefined}>{t(STAGES[x][0])}</b>
                    {here && <Soft small>{t("It is here")}</Soft>}
                  </p>
                  {here && <Soft small>{t(STAGES[x][2])}</Soft>}
                  {x === "implemented" && s.apps.length > 0 && <Soft small>{t("Built in {apps}", { apps: s.apps.join(", ") })}</Soft>}
                  {x === "implemented" && s.parts && (
                    <Soft small>{t("{n} of its {all} parts are implemented", { n: s.parts[0], all: s.parts[1] })}</Soft>
                  )}
                  {asked.length > 1 && (
                    <Fold
                      open={(!gone && i === now + 1 && missing) || undefined}
                      title={t("{n} of {all} checked", { n: met, all: asked.length })}
                    >
                      <Asked b={b} s={s} step={x} />
                    </Fold>
                  )}
                  {x === "draft" && b.draft && !gone && free("draft", t("It is no longer a draft"))}
                  {x === "draft" &&
                    !b.draft &&
                    (stage === "complete" || stage === "ready") &&
                    act("draft", "undo-2", t("Put back to draft"))}
                  {writes && !gone && i === now + 1 && missing && x !== "implemented" && (
                    <LinkButton look="soft" icon="pencil" className={css({ justifySelf: "start" })} href={`#/edit/${b.id}`}>
                      {t("Write what is missing")}
                    </LinkButton>
                  )}
                  {x === "implemented" && !gone && !here && !b.parts.length && act("implemented", "circle-check", t("Mark as implemented"))}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "2rem minmax(0, 1fr)",
          columnGap: "3",
          pt: "3",
          borderTop: "1px dashed",
          borderTopColor: "border",
        })}
        data-step="obsolete"
        aria-current={gone ? "step" : undefined}
      >
        <span className={dot}>
          <Icon name={STAGES.obsolete[1]} />
        </span>
        <div className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "1", pt: "1" })}>
          <b>{t("Obsolete")}</b>
          {gone && (
            <p>
              <Prose>{b.obsolete ?? ""}</Prose>
            </p>
          )}
          {gone ? free("obsolete", t("Keep it after all")) : act("obsolete", "archive", t("Mark as obsolete"))}
        </div>
      </div>
      {s && <Measures b={b} s={s} />}
      {!live && <Soft small>{t("In the window, buttons here change its state.")}</Soft>}
    </Panel>
  );
}
