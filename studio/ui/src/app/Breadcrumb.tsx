import { css } from "styled-system/css";
import { PromptButton } from "~/features/brick/Prompt";
import { Share } from "~/features/share/Share";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { live } from "~/lib/window";
import { PLACES } from "~/places";
import { type Route, routeOf } from "~/router";
import { cameFrom, goBack } from "~/steps";
import { button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Logo } from "~/ui/Logo";
import { reachable, screenAt } from "./screens";
import { type Crumb, trail } from "./trail";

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

type Former = { label: string; href: string; left: boolean };
/** The page one really comes from. A shared link comes from nowhere: it is then the one above. */
function before(m: Model, route: Route, all: Crumb[]): Former | null {
  const from = cameFrom();
  if (from != null) {
    const there = reachable(m, routeOf(from));
    const steps = trail(m, there).map((x) => x.label);
    // A tab is named with what it is about.
    const label = steps.slice(there.rest && screenAt(there)?.tab ? -2 : -1).join(", ");
    return { label, href: from || "#/", left: true };
  }
  const above = all.slice(0, -1).findLast((x) => x.href);
  if (above?.href) return { label: above.label, href: above.href, left: false };
  return route.screen ? { label: t(PLACES.features.name), href: "#/", left: false } : null;
}
/** A real link, so that it says where it leads; followed, it goes back in the steps instead of adding one. */
const Previous = ({ label, href, left }: Former) => (
  <a
    href={href}
    className={cx(button(), css({ maxWidth: "full", minHeight: "9", py: "1", px: "3", textAlign: "left" }))}
    data-previous=""
    onClick={(e) => {
      if (!left || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      goBack();
    }}
  >
    <Icon name="arrow-left" />
    <span>
      {t("Previous")}
      <span className={css({ color: "text-soft", fontWeight: "body" })} lang="">
        {" "}
        {label.replaceAll("`", "")}
      </span>
    </span>
  </a>
);

export function Breadcrumb({ route }: { route: Route }) {
  const m = useProject();
  const all = trail(m, route);
  const about = screenAt(route)?.about?.(m, route.rest);
  const former = before(m, route, all);
  return (
    <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "3" })}>
      <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: "2", columnGap: "4", minWidth: "0" })}>
        {former && <Previous {...former} />}
        {all.length > 1 && (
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
        )}
      </div>
      <div className={css({ flex: "none", display: "flex", alignItems: "center", gap: "2" })}>
        {about && <PromptButton key={route.rest} about={about} />}
        {live && (former || all.length > 1) && <Share at={`${route.screen}/${route.rest}`} />}
        <Logo />
      </div>
    </div>
  );
}
