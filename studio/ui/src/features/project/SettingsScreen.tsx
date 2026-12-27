import { css } from "styled-system/css";
import { placeIn, type Tab, tabAt } from "~/features/offers";
import { number, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { Icon } from "~/ui/Icon";
import { Lead, Titled } from "~/ui/layout";
import { Count } from "~/ui/text";
import { BrowseTab } from "./BrowseTab";
import { GuideTab } from "./GuideTab";
import { InstalledTab } from "./InstalledTab";
import { TeamTab } from "./TeamTab";

const TABS: Record<Tab, [name: string, icon: string]> = {
  installed: ["Installed", "package-check"],
  browse: ["Browse", "store"],
  guide: ["Guide", "compass"],
  team: ["Team and languages", "users"],
};
const tab = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  py: "3",
  px: "4",
  mb: "-1px",
  borderBottom: "3px solid transparent",
  color: "text-soft",
  fontWeight: "medium",
  textDecoration: "none",
  _hover: { color: "accent" },
  _currentPage: { color: "accent", borderBottomColor: "accent" },
});

/** What the team shares: files of the project, reviewed like any other. Each tab has its address, so going back works. */
export function SettingsScreen({ rest }: { rest: string }) {
  const { data } = useProject();
  const at = placeIn(rest);
  const counts: Partial<Record<Tab, number>> = {
    installed: new Set(data.folders.flatMap((f) => f.modules.map((x) => x.module))).size,
    browse: data.offers.filter((o) => o.official).length,
  };
  return (
    <>
      <Titled title={t("This project's settings")}>
        <Lead>{t("Shared by its whole team. What only concerns you is under “For all my projects”.")}</Lead>
      </Titled>
      <nav
        aria-label={t("Parts of the settings")}
        className={css({ display: "flex", flexWrap: "wrap", borderBottom: "1px solid", borderBottomColor: "border-strong" })}
      >
        {(Object.keys(TABS) as Tab[]).map((k) => (
          <a key={k} href={tabAt(k)} aria-current={k === at.tab ? "page" : undefined} className={tab} data-tab={k}>
            <Icon name={TABS[k][1]} />
            {t(TABS[k][0])}
            {counts[k] != null && <Count>{number(counts[k])}</Count>}
          </a>
        ))}
      </nav>
      {at.tab === "installed" && <InstalledTab opened={at.module} />}
      {at.tab === "browse" && <BrowseTab opened={at.module} />}
      {at.tab === "guide" && <GuideTab />}
      {at.tab === "team" && <TeamTab />}
    </>
  );
}
