import { css } from "styled-system/css";
import { PromptButton } from "~/features/prompt/Prompt";
import { Share } from "~/features/share/Share";
import { t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import type { Subject } from "~/lib/prompt";
import { live } from "~/lib/window";
import { Icon } from "~/ui/Icon";
import type { Route } from "./router";
import { trail } from "./trail";

const line = css({
  ml: "-1",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  rowGap: "tight",
  columnGap: "1",
  fontSize: "sm",
  color: "text-soft",
});
const crumb = css({
  display: "inline-flex",
  alignItems: "center",
  minHeight: "6",
  px: "1",
  borderRadius: "sm",
  textDecoration: "none",
  _hover: { color: "accent", textDecoration: "underline" },
  _current: { color: "text", fontWeight: "strong" },
});

/** What the page is about, when an agent can be asked something of it. */
function subjectOf(m: Model, { screen, rest }: Route): Subject | null {
  const brick = ["brick", "relations", "analysis", "tickets"].includes(screen) && m.bricks.get(rest);
  if (brick) return { of: "brick", b: brick };
  const [d, p, j] = [
    m.data.decisions.find((x) => x.id === rest),
    m.data.proposals.find((x) => x.id === rest),
    m.journeys.find((x) => x.id === rest),
  ];
  return screen === "decision" && d
    ? { of: "decision", d }
    : screen === "proposal" && p
      ? { of: "proposal", p }
      : screen === "journey" && j
        ? { of: "journey", j }
        : null;
}

export function Breadcrumb({ route }: { route: Route }) {
  const m = useProject();
  const all = trail(m, route);
  if (all.length < 2) return null;
  const about = subjectOf(m, route);
  return (
    <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "3" })}>
      <nav aria-label={t("Where you are")}>
        <ol className={line}>
          {all.map(({ label, href, written }, i) => {
            const last = i === all.length - 1;
            const says = <span lang={written ? "" : undefined}>{label.replaceAll("`", "")}</span>;
            return (
              <li key={i} className={css({ display: "inline-flex", alignItems: "center", gap: "1" })}>
                {i > 0 && <Icon name="chevron-right" className={css({ color: "text-faint" })} />}
                {last || !href ? (
                  <span className={crumb} aria-current={last ? "page" : undefined}>
                    {says}
                  </span>
                ) : (
                  <a className={crumb} href={href}>
                    {says}
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className={css({ flex: "none", display: "flex", gap: "2" })}>
        {about && <PromptButton key={route.rest} about={about} />}
        {live && <Share at={`${route.screen}/${route.rest}`} />}
      </div>
    </div>
  );
}
