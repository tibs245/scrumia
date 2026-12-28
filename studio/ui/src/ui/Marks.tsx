import type { ReactNode } from "react";
import { css, cva } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { chose, FIRST, hueOf } from "~/lib/preferences";
import type { Area, Brick, Kind, Marked } from "~/lib/types";
import { ICONS } from "~/lib/window";
import { Icon, Sign, Solid } from "./Icon";
import { SOLID, SYMBOLS } from "./symbols";
import { Unseen } from "./text";

/** Colour and frame say the kind, the picture says which brick, the pale tag says the area or the module. */
export const KIND: Record<Marked, [one: string, many: string]> = {
  feature: ["Feature", "Features"],
  constraint: ["Constraint", "Constraints"],
  contract: ["Contract", "Contracts"],
  data: ["Data", "Data"],
  mechanism: ["Mechanism", "Mechanisms"],
  criterion: ["Acceptance criterion", "Acceptance criteria"],
};
export const SAYS: Record<Marked, string> = {
  feature: "what the product does",
  constraint: "what must always hold",
  contract: "what two applications send each other",
  data: "what is kept, and its shape",
  mechanism: "how it works",
  criterion: "how it is checked",
};
/** For a brick that carries no picture of its own. */
export const PLAIN: Record<Marked, string> = {
  feature: "flag",
  constraint: "octagon-minus",
  contract: "handshake",
  data: "database",
  mechanism: "cog",
  criterion: "clipboard-check",
};
export const kindWord = (kind: Marked, n = 1) => t(KIND[kind][n > 1 ? 1 : 0]);

const frame = cva({
  base: {
    flex: "none",
    display: "grid",
    placeItems: "center",
    bg: "var(--mark-ground, var(--hue))",
    color: "var(--mark-ink, var(--surface))",
  },
  variants: {
    kind: {
      feature: { borderRadius: "sm" },
      criterion: { borderRadius: "sm" },
      contract: { clipPath: "polygon(16% 5%, 100% 5%, 84% 95%, 0 95%)" },
      data: { borderRadius: "50%" },
      constraint: { clipPath: "polygon(29% 0, 71% 0, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0 71%, 0 29%)" },
      mechanism: { clipPath: "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)" },
    },
    size: {
      small: { width: "1.85rem", height: "1.85rem", fontSize: "0.95rem" },
      big: { width: "2.9rem", height: "2.9rem", fontSize: "1.4rem" },
      huge: { width: "4.5rem", height: "4.5rem", fontSize: "2.2rem" },
    },
  },
  defaultVariants: { size: "small" },
});
export type Size = "small" | "big" | "huge";
export const Framed = ({ kind, icon, size = "small" }: { kind: Marked; icon: string; size?: Size }) => (
  <span className={frame({ kind, size })} data-hue={hueOf(kind)} data-mark="" aria-hidden="true">
    <Icon name={ICONS[icon] ? icon : PLAIN[kind]} />
  </span>
);
export const Mark = ({ b, size }: { b: Pick<Brick, "kind" | "icon">; size?: Size }) => (
  <Framed kind={b.kind} icon={b.icon ?? PLAIN[b.kind]} size={size} />
);

export const symbolOf = (kind: Marked) => {
  const asked = chose(`${kind}-symbol`);
  return asked && SYMBOLS[kind].includes(asked) ? asked : FIRST[kind][1];
};
export const KindSymbol = ({ kind, symbol = symbolOf(kind) }: { kind: Marked; symbol?: string }) => (
  <span
    className={css({ flex: "none", display: "inline-grid", verticalAlign: "middle", placeItems: "center", color: "var(--hue)" })}
    data-hue={hueOf(kind)}
    aria-hidden="true"
  >
    {SOLID[symbol] ? <Solid path={SOLID[symbol][1]} /> : <Sign text={symbol} />}
  </span>
);
/** For who hears the page: what the frame says to who sees it. */
export const SaidKind = ({ kind }: { kind: Kind }) => <Unseen>{kindWord(kind)}: </Unseen>;

const pale = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  py: "tight",
  pl: "2",
  pr: "3",
  borderRadius: "pill",
  bg: "color-mix(in oklab, var(--hue) 14%, var(--surface))",
  color: "color-mix(in oklab, var(--hue) 80%, var(--text))",
  fontFamily: "body",
  fontWeight: "strong",
  fontSize: "sm",
  lineHeight: "1.45",
  textDecoration: "none",
});
export const PaleTag = ({
  hue,
  icon,
  children,
  className,
  ...rest
}: {
  hue: string;
  icon: string;
  children: ReactNode;
  className?: string;
  "data-origin"?: string;
}) => (
  <span className={cx(pale, className)} data-hue={hue} {...rest}>
    {ICONS[icon] ? <Icon name={icon} /> : <Sign text={icon} />}
    <span>{children}</span>
  </span>
);
export function AreaTag({ area }: { area: Area | null }) {
  const m = useProject();
  return (
    area && (
      <PaleTag hue={area.colour} icon={area.icon}>
        <span lang="">{m.areaWords(area)[0]}</span>
      </PaleTag>
    )
  );
}
export function OriginTag({ module, className }: { module: string | null; className?: string }) {
  const look = useProject().look(module);
  return (
    <PaleTag hue={look.colour} icon={look.icon} className={className} data-origin={module ?? ""}>
      {module ? module.replace(/^scrumia-/, "") : t("This project")}
    </PaleTag>
  );
}
export function OriginMark({ module }: { module: string | null }) {
  const look = useProject().look(module);
  return (
    <span
      className={cx(
        frame({ kind: "feature", size: "small" }),
        css({ bg: "color-mix(in oklab, var(--hue) 14%, var(--surface))", color: "var(--hue)" }),
      )}
      data-hue={look.colour}
      aria-hidden="true"
    >
      <Icon name={look.icon} />
    </span>
  );
}
