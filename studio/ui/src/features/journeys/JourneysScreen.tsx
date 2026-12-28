import { css } from "styled-system/css";
import { missingMoves } from "~/features/journeyWays";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Journey } from "~/lib/types";
import { FreshMark, FreshOnly, useFresh } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { Lead, Part, Row, Stack, surface, Titled } from "~/ui/layout";
import { Go } from "~/ui/links";
import { Tag } from "~/ui/Tag";
import { H3, None, Soft, Spec } from "~/ui/text";
import { Diagram, Key } from "./Diagram";
import { ScreensMap } from "./ScreensMap";

const Lane = ({ j }: { j: Journey }) => (
  <article data-journey={j.id} className={cx(surface, css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3", p: "4" }))}>
    <Row>
      <H3 className={css({ fontSize: "md" })}>
        <Go href={`#/journey/${j.id}`}>
          <Spec>{j.title}</Spec>
        </Go>
      </H3>
      <FreshMark at={useProject().data.fresh.journeys[j.id]} />
      <span className={css({ display: "inline-flex", alignItems: "center", gap: "2", color: "text-soft" })}>
        <Icon name="user" />
        <Spec>{j.who}</Spec>
      </span>
      {missingMoves(j) > 0 && (
        <Tag tone="waits" icon="triangle">
          {plural(missingMoves(j), "move nobody offers", "moves nobody offers")}
        </Tag>
      )}
    </Row>
    <Diagram j={j} />
  </article>
);

export function JourneysScreen() {
  const { data, journeys, screens } = useProject();
  const { n, only, kept } = useFresh(journeys, (j) => data.fresh.journeys[j.id]);
  const written = [...screens.values()].some((s) => s.depth != null);
  return (
    <>
      <Titled title={t("Journeys")}>
        <Lead>{t("The paths people take to reach a goal. Choose a screen to know more, its corner to open its page.")}</Lead>
        <FreshOnly n={n} only={only} />
        {journeys.length > 0 && <Key />}
      </Titled>
      {journeys.length ? (
        <Stack gap={5}>
          {kept.map((j) => (
            <Lane key={j.id} j={j} />
          ))}
        </Stack>
      ) : (
        <None>{t("No journey is written yet. One is a goal, and the screens crossed to reach it.")}</None>
      )}
      <Part sign="network" title={t("Map of the screens")} n={screens.size}>
        <Soft measure>
          {written
            ? t("From where people arrive to the furthest. Point at a screen to light those it is joined to.")
            : t("No move between these screens is written yet, so nothing says how one goes from one to the next.")}
        </Soft>
        <ScreensMap />
      </Part>
    </>
  );
}
