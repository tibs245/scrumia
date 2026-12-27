import { plural, rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { BrickLink } from "~/ui/links";
import { Spec } from "~/ui/text";

/** The closest place above all that use a shared brick. It is worked out: moving a feature moves it too. */
export function Belongs({ b }: { b: Brick }) {
  const m = useProject();
  const { home, generic } = b;
  if (generic)
    return (
      <p data-belongs="all">
        {t("To the whole product, on purpose.")} <Spec>{generic}</Spec>
      </p>
    );
  if (!home) return <p data-belongs="">{t("Nowhere yet: nothing uses it.")}</p>;
  const n = plural(home.by.length, "feature");
  if (home.at)
    return (
      <div data-belongs={home.at}>
        <BrickLink id={home.at} />
        <p>
          {home.by.length === 1
            ? t("It is the only one that uses it.")
            : t("It is the closest above the {features} that use it.", { features: n })}
        </p>
      </div>
    );
  const area = m.area(home.area);
  return (
    <p data-belongs={home.area ?? "several"}>
      {area
        ? rich("To the area {area}: {features} use it there.", { area: <b lang="">{m.areaWords(area)[0]}</b>, features: n })
        : t("Used by {features} of several areas, and nobody said it is meant for all.", { features: n })}
    </p>
  );
}
