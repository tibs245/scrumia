import { useState } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Journey, Screen } from "~/lib/types";
import { CardLink, card } from "~/ui/Card";
import { Icon } from "~/ui/Icon";
import { Cards, Lead, Part, Titled } from "~/ui/layout";
import { BrickLink } from "~/ui/links";
import { Tag } from "~/ui/Tag";
import { H3, None, Prose, Soft, Spec } from "~/ui/text";

export const missingMoves = (j: Journey) => j.steps.filter((s) => !s.offered).length;
const JourneyCard = ({ j }: { j: Journey }) => (
  <CardLink href={`#/journey/${j.id}`}>
    <H3>
      <Spec>{j.title}</Spec>
    </H3>
    <span className={css({ display: "flex", gap: "2", color: "text-soft" })}>
      <Icon name="user" />
      <Spec>{j.who}</Spec>
    </span>
    <Spec>
      <Prose>{j.goal}</Prose>
    </Spec>
    <span className={css({ display: "flex", flexWrap: "wrap", gap: "2" })}>
      <Tag icon="route">{plural(j.steps.length, "step")}</Tag>
      {missingMoves(j) > 0 && (
        <Tag tone="waits" icon="triangle">
          {plural(missingMoves(j), "move nobody offers", "moves nobody offers")}
        </Tag>
      )}
    </span>
  </CardLink>
);

type Way = { id: string; by: string[] };
const waysOf = (s: Screen): Way[] => [...Map.groupBy(s.to, (x) => x.id)].map(([id, all]) => ({ id, by: all.map((x) => x.by) }));

/** One screen, and where it leads. Pointing at it lights the ones it is joined to. */
function ScreenCard({ s, on, onPoint }: { s: Screen; on: Screen | null; onPoint: (s: Screen | null) => void }) {
  const ways = waysOf(s);
  const lit = on && on.id !== s.id && (on.to.some((x) => x.id === s.id) || on.from.includes(s.id));
  return (
    <article
      data-screen={s.id}
      data-lit={lit || undefined}
      data-far={(on && on.id !== s.id && !lit) || undefined}
      onMouseEnter={() => onPoint(s)}
      onMouseLeave={() => onPoint(null)}
      onFocus={() => onPoint(s)}
      onBlur={() => onPoint(null)}
      className={cx(
        card(),
        css({
          transition: "opacity var(--dur-2) var(--ease-move), border-color var(--dur-1) var(--ease-move)",
          "&[data-lit]": { borderColor: "accent" },
          "&[data-far]": { opacity: ".55" },
        }),
      )}
    >
      <H3>
        <BrickLink id={s.id} />
      </H3>
      {ways.length ? (
        <ul className={css({ display: "grid", gap: "2" })}>
          {ways.map(({ id, by }) => (
            <li key={id} className={css({ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", columnGap: "2" })}>
              <Icon name="chevron-right" className={css({ mt: ".25em", color: "text-soft" })} />
              <span>
                <BrickLink id={id} />
                <br />
                <Spec className={css({ color: "text-soft", fontSize: "sm" })}>
                  <Prose>{by.join(" · ")}</Prose>
                </Spec>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Tag tone="waits" icon="triangle" className={css({ justifySelf: "start" })}>
          {t("Dead end: it leads nowhere")}
        </Tag>
      )}
    </article>
  );
}

const Far: [title: string, says: string][] = [
  ["Where people arrive", "The first screens they see."],
  ["One step away", "One move from an arrival."],
  ["Two steps away", "Two moves from an arrival."],
];

export function JourneysScreen() {
  const { journeys, screens } = useProject();
  const [on, setOn] = useState<Screen | null>(null);
  const all = [...screens.values()];
  const written = all.some((s) => s.depth != null);
  const rings = [
    ...Map.groupBy(
      all.filter((s) => s.depth != null),
      (s) => s.depth!,
    ),
  ].sort(([a], [b]) => a - b);
  const lost = all.filter((s) => s.depth == null);
  const cards = (some: Screen[]) => (
    <Cards>
      {some.map((s) => (
        <ScreenCard key={s.id} s={s} on={on} onPoint={setOn} />
      ))}
    </Cards>
  );
  return (
    <>
      <Titled title={t("Journeys")}>
        <Lead>
          {t(
            "The paths people take to reach a goal, then every screen and where it leads. A journey that needs a move no screen offers shows it.",
          )}
        </Lead>
      </Titled>
      <Part sign="route" title={t("From a goal to its last step")} n={journeys.length}>
        {journeys.length ? (
          <Cards>
            {journeys.map((j) => (
              <JourneyCard key={j.id} j={j} />
            ))}
          </Cards>
        ) : (
          <None>{t("No journey is written yet. One is a goal, and the screens crossed to reach it.")}</None>
        )}
      </Part>
      <Part sign="network" title={t("Map of the screens")} n={all.length}>
        <Soft measure>
          {written
            ? t("From where people arrive to the furthest. Point at a screen to light those it is joined to.")
            : t("No move between these screens is written yet, so nothing says how one goes from one to the next.")}
        </Soft>
        {rings.map(([depth, some]) => {
          const [title, says] = Far[depth] ?? [null, "The further it is, the harder it is to find."];
          return (
            <section key={depth} data-depth={depth} className={css({ display: "grid", gap: "3" })}>
              <H3>
                {title ? t(title) : t("{n} steps away", { n: depth })}{" "}
                <small className={css({ color: "text-soft", fontFamily: "body", fontWeight: "body" })}>
                  {plural(some.length, "screen")}. {t(says)}
                </small>
              </H3>
              {cards(some)}
            </section>
          );
        })}
        {lost.length > 0 && (
          <section data-lost="" className={css({ display: "grid", gap: "3" })}>
            <H3>
              {written ? t("Nothing leads there") : t("The screens")}{" "}
              <small className={css({ color: "text-soft", fontFamily: "body", fontWeight: "body" })}>{plural(lost.length, "screen")}</small>
            </H3>
            {cards(lost)}
          </section>
        )}
      </Part>
    </>
  );
}
