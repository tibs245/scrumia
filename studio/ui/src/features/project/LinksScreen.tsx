import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Link } from "~/lib/types";
import { CardLink } from "~/ui/Card";
import { Icon } from "~/ui/Icon";
import { Cards, Lead, Part, Titled } from "~/ui/layout";
import { outside } from "~/ui/links";
import { OriginMark } from "~/ui/Marks";
import { H3, Id } from "~/ui/text";

export const LinkCard = ({ l }: { l: Link }) => (
  <CardLink lang="" {...outside(l.address)}>
    <H3 className={css({ display: "flex", alignItems: "center", gap: "2" })}>
      <Icon name="external-link" />
      {l.name}
    </H3>
    <Id>{l.address}</Id>
  </CardLink>
);

export function LinksScreen() {
  const { links } = useProject().data;
  return (
    <>
      <Titled title={t("Links")}>
        <Lead>{t("They open in your own browser.")}</Lead>
      </Titled>
      {[...Map.groupBy(links, (l) => l.module)].map(([module, all]) => (
        <Part key={module ?? ""} sign={<OriginMark module={module} />} title={module ? <span lang="">{module}</span> : t("This project")}>
          <Cards>
            {all.map((l) => (
              <LinkCard key={l.address} l={l} />
            ))}
          </Cards>
        </Part>
      ))}
    </>
  );
}
