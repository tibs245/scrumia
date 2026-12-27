import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { type Tab, tabAt } from "~/features/offers";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import type { ModuleState } from "~/lib/types";
import { CardLink } from "~/ui/Card";
import { Icon } from "~/ui/Icon";
import { Row } from "~/ui/layout";
import { OriginTag } from "~/ui/Marks";
import { STATE } from "./modules";

const tint = { ok: css({ color: "ok" }), accent: css({ color: "accent" }), human: css({ color: "human" }) };
const said = css({ display: "inline-flex", alignItems: "center", gap: "2" });
export const Said = ({ icon, colour, children }: { icon: string; colour?: keyof typeof tint; children: ReactNode }) => (
  <span className={cx(said, colour && tint[colour])}>
    <Icon name={icon} />
    <span>{children}</span>
  </span>
);
export const State = ({ state }: { state: ModuleState }) => (
  <Said icon={STATE[state][1]} colour={STATE[state][2]}>
    {t(STATE[state][0])}
  </Said>
);

export const ModuleCard = ({
  tab,
  module,
  open,
  mark,
  children,
}: {
  tab: Tab;
  module: string;
  open: boolean;
  mark?: ReactNode;
  children?: ReactNode;
}) => (
  <CardLink
    href={tabAt(tab, module)}
    aria-current={open || undefined}
    data-module={module}
    className={css({
      height: "full",
      _tight: { scrollMarginTop: "200px" },
      gap: "3",
      _current: { borderColor: "accent", bg: "accent-surface", boxShadow: "1" },
    })}
  >
    <Row className={css({ justifyContent: "space-between" })}>
      <OriginTag module={module} />
      {mark}
    </Row>
    {children}
  </CardLink>
);
