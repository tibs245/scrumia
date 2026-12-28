import { css } from "styled-system/css";
import { missingMoves, WAYS, type Way } from "~/features/journeyWays";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { fill, useProject } from "~/lib/model";
import type { Step as Taken } from "~/lib/types";
import { SizedDrawing } from "~/ui/Drawing";
import { Fold } from "~/ui/Fold";
import { FreshLine } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { Part, Stack, surface, Titled } from "~/ui/layout";
import { BrickLink } from "~/ui/links";
import { Missing } from "~/ui/Missing";
import { H3, Prose, Soft, Spec } from "~/ui/text";
import { Diagram, Key, WayName } from "./Diagram";

/** What is done to leave one screen for the next. */
const Between = ({ s }: { s: Pick<Taken, "offered" | "by"> }) => (
  <p
    data-offered={s.offered}
    className={css({
      display: "flex",
      alignItems: "center",
      gap: "2",
      pl: "5",
      py: "2",
      color: "text-soft",
      "&[data-offered=false]": { color: "human", fontWeight: "strong" },
    })}
  >
    <Icon name={s.offered ? "arrow-down" : "triangle"} />
    {!s.offered ? (
      t("No screen offers this move: write it, or change the journey.")
    ) : s.by ? (
      <Spec>
        <Prose>{s.by}</Prose>
      </Spec>
    ) : (
      t("Reached from anywhere")
    )}
  </p>
);

function Step({ s, n, way }: { s: Taken; n: number; way: Way }) {
  const m = useProject();
  const b = m.bricks.get(s.at);
  const f = b?.facts.find((x) => x.name === s.rule);
  return (
    <article className={cx(surface, css({ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: "4", p: "4" }))}>
      <span
        className={css({
          width: "8",
          height: "8",
          display: "grid",
          placeItems: "center",
          borderRadius: "pill",
          color: "surface",
          fontWeight: "strong",
        })}
        style={{ background: WAYS[way].colour }}
        aria-hidden="true"
      >
        {n}
      </span>
      <Stack>
        <H3>
          <BrickLink id={s.at} />
        </H3>
        <p lang="">
          <Prose>{s.text}</Prose>
        </p>
        {f && (
          <Soft small>
            <Spec>
              <Prose>{fill((b && m.summed(b, f)?.text) ?? f.text)}</Prose>
            </Spec>
          </Soft>
        )}
        {b?.sketch && (
          <Fold title={t("See the screen")}>
            <SizedDrawing html={b.sketch.html} sizes={b.sketch.sizes} title={t("Sketch of {name}", { name: m.title(b.id) })} />
          </Fold>
        )}
      </Stack>
    </article>
  );
}

const Steps = ({ steps, way }: { steps: Taken[]; way: Way }) => (
  <ol className={css({ maxWidth: "88ch" })}>
    {steps.map((s, i) => (
      <li key={i}>
        {(i > 0 || way !== "Expected") && <Between s={s} />}
        <Step s={s} n={i + 1} way={way} />
      </li>
    ))}
  </ol>
);

export function JourneyScreen({ id }: { id: string }) {
  const m = useProject();
  const j = m.journeys.find((x) => x.id === id);
  if (!j) return <Missing id={id} />;
  const missing = missingMoves(j);
  return (
    <>
      <Titled title={<Spec>{j.title}</Spec>}>
        <FreshLine at={m.data.fresh.journeys[j.id]} />
        <dl
          className={css({
            display: "grid",
            gridTemplateColumns: "auto minmax(0, 1fr)",
            rowGap: "2",
            columnGap: "4",
            maxWidth: "76ch",
            "& dt": { color: "text-soft" },
          })}
        >
          <dt>{t("Who")}</dt>
          <dd lang="">
            <Prose>{j.who}</Prose>
          </dd>
          <dt>{t("Goal")}</dt>
          <dd lang="">
            <Prose>{j.goal}</Prose>
          </dd>
        </dl>
        <Key />
      </Titled>
      <div className={cx(surface, css({ p: "4" }))}>
        <Diagram j={j} />
      </div>
      <Part
        sign="route"
        title={plural(j.steps.length, "step")}
        says={missing ? plural(missing, "move nobody offers", "moves nobody offers") : t("Every move is offered by a screen.")}
      >
        <Steps steps={j.steps} way="Expected" />
      </Part>
      {j.detours.map((d) => (
        <Part key={d.name} sign={WAYS[d.way].icon} title={<Spec>{d.when}</Spec>} says={t("After step {n}", { n: d.after + 1 })}>
          <div className={css({ display: "grid", gap: "2" })} data-detour={d.name}>
            <WayName way={d.way} />
            <Steps steps={d.steps} way={d.way} />
            {d.back ? (
              <>
                {!d.back.offered && <Between s={d.back} />}
                <p>{t("Then back to step {n}.", { n: d.back.to + 1 })}</p>
              </>
            ) : (
              <p>{t("It ends there.")}</p>
            )}
          </div>
        </Part>
      ))}
    </>
  );
}
