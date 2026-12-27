import type { ComponentProps } from "react";
import { css } from "styled-system/css";
import { openDrawer } from "~/features/brick/drawn";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { BrickFresh } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { Mark } from "~/ui/Marks";
import { Prose, Spec } from "~/ui/text";

/** What stands before the colon says which product a screen is of: left out when several screens say the same. */
export function screenName(m: Model, id: string) {
  const parted = (x: string) => /^([^:]+?)\s*:\s+(.+)$/s.exec(m.title(x));
  const own = parted(id);
  if (!own || ![...m.screens.keys()].some((x) => x !== id && parted(x)?.[1] === own[1])) return m.title(id);
  return own[2]!.charAt(0).toUpperCase() + own[2]!.slice(1);
}

const box = css({
  position: "relative",
  zIndex: 1,
  display: "flex",
  minWidth: "0",
  minHeight: "14",
  border: "2px solid",
  borderColor: "border-strong",
  borderRadius: "md",
  bg: "surface",
  transition: "opacity var(--dur-1) var(--ease-move), border-color var(--dur-1) var(--ease-move)",
  "&:hover, &:focus-within": { borderColor: "accent" },
});
/** A screen in a drawing: its picture, its name, and nothing else. A click tells more beside the page; the
 * corner opens the page itself. */
export function ScreenBox({ id, className, children, ...p }: ComponentProps<"div"> & { id: string }) {
  const m = useProject();
  const b = m.bricks.get(id);
  const name = screenName(m, id);
  return (
    <div className={cx(box, className)} data-screen={id} {...p}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => openDrawer(id)}
        className={css({
          flex: "1",
          minWidth: "0",
          display: "flex",
          alignItems: "center",
          gap: "2",
          py: "2",
          pl: "2",
          pr: "1",
          border: "0",
          bg: "transparent",
          color: "text",
          textAlign: "left",
          fontSize: "sm",
          _dyslexic: { fontSize: "xs" },
          fontWeight: "medium",
          lineHeight: "snug",
          cursor: "pointer",
          "[data-tight] &": { flexDirection: "column", alignItems: "start", pr: "2" },
        })}
      >
        {b && <Mark b={b} />}
        <Spec className={css({ minWidth: "0", overflowWrap: "break-word" })}>
          <Prose>{name}</Prose>
        </Spec>
        <BrickFresh id={id} small />
      </button>
      {children}
      <a
        href={m.href(id)}
        aria-label={t("Open the page of {name}", { name })}
        title={t("Open the page")}
        className={css({
          flex: "none",
          width: "8",
          "[data-tight] &": { position: "absolute", top: "2", right: "1", height: "8" },
          display: "grid",
          placeItems: "center",
          color: "text-soft",
          textDecoration: "none",
          _hover: { color: "accent" },
        })}
      >
        <Icon name="maximize" />
      </a>
    </div>
  );
}
