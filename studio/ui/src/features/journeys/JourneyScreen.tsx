import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { fill, useProject } from "~/lib/model";
import type { Journey } from "~/lib/types";
import { Drawing } from "~/ui/Drawing";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Part, Stack, surface, Titled } from "~/ui/layout";
import { BrickLink } from "~/ui/links";
import { Missing } from "~/ui/Missing";
import { H3, Prose, Soft, Spec } from "~/ui/text";
import { missingMoves } from "./JourneysScreen";

/** What is done to leave one screen for the next. */
const Between = ({ s }: { s: Journey["steps"][number] }) => (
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

function Step({ s, n }: { s: Journey["steps"][number]; n: number }) {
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
          bg: "accent",
          color: "accent-ink",
          fontWeight: "strong",
        })}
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
            <Drawing html={b.sketch.html} title={t("Sketch of {name}", { name: m.title(b.id) })} />
          </Fold>
        )}
      </Stack>
    </article>
  );
}

export function JourneyScreen({ id }: { id: string }) {
  const j = useProject().journeys.find((x) => x.id === id);
  if (!j) return <Missing id={id} />;
  const missing = missingMoves(j);
  return (
    <>
      <Titled title={<Spec>{j.title}</Spec>}>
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
      </Titled>
      <Part
        sign="route"
        title={plural(j.steps.length, "step")}
        says={missing ? plural(missing, "move nobody offers", "moves nobody offers") : t("Every move is offered by a screen.")}
      >
        <ol className={css({ maxWidth: "88ch" })}>
          {j.steps.map((s, i) => (
            <li key={i}>
              {i > 0 && <Between s={s} />}
              <Step s={s} n={i + 1} />
            </li>
          ))}
        </ol>
      </Part>
    </>
  );
}
