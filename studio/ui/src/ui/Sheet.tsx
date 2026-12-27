import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { type ReactNode, useRef } from "react";
import { css, cva } from "styled-system/css";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { Button } from "./controls";
import { band, grow } from "./layout";
import { H2 } from "./text";

const place = css({ position: "fixed", inset: "0", zIndex: 7, display: "grid", placeItems: "center", p: { base: "0", md: "6" } });
const sheet = cva({
  base: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateRows: "auto minmax(0, 1fr) auto",
    width: "full",
    maxHeight: { base: "100dvh", md: "calc(100dvh - var(--space-12))" },
    height: { base: "100dvh", md: "auto" },
    overflow: "hidden",
    bg: "ground",
    border: "1px solid",
    borderColor: "border-strong",
    borderRadius: { base: "0", md: "lg" },
    boxShadow: "2",
    outline: "none",
    _open: { animation: "arrive var(--dur-2) var(--ease-move)" },
  },
  variants: { size: { wide: { maxWidth: "1180px" }, small: { maxWidth: "640px" } } },
});
/** The page inside measures itself on it, as it does on the page itself. */
const page = css({
  container: "main / inline-size",
  overflowY: "auto",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  alignContent: "start",
  gap: "6",
  p: { base: "4", md: "6" },
});

/** Something edited whole, over the page it belongs to. What it does is written at its foot, always in sight. */
export function Sheet({
  open,
  onClose,
  sign,
  over,
  title,
  hue = "ink",
  size = "wide",
  back,
  foot,
  children,
}: {
  open: boolean;
  onClose: () => void;
  sign?: ReactNode;
  /** What kind of thing it is, above its name. */
  over?: ReactNode;
  title: ReactNode;
  hue?: string;
  size?: "wide" | "small";
  /** Where one was in it, when something else was opened from there. */
  back?: { says: string; go: () => void };
  foot?: ReactNode;
  children: ReactNode;
}) {
  const at = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => !e.open && onClose()}
      initialFocusEl={() => at.current?.querySelector<HTMLElement>("input, textarea, select, button") ?? null}
      lazyMount
      unmountOnExit
    >
      <Portal>
        <Dialog.Backdrop
          className={css({ position: "fixed", inset: "0", zIndex: 7, bg: "color-mix(in oklab, var(--ground) 72%, transparent)" })}
        />
        <Dialog.Positioner className={place}>
          <Dialog.Content className={sheet({ size })} data-sheet="">
            <header className={cx(band({ size: "list" }), css({ py: "4", px: { base: "4", md: "6" } }))} data-hue={hue}>
              {back && <Button look="bare" icon="arrow-left" aria-label={back.says} title={back.says} onClick={back.go} data-back-in="" />}
              {sign}
              <div className={grow}>
                {over}
                <Dialog.Title asChild>
                  <H2 lang="">{title}</H2>
                </Dialog.Title>
              </div>
              <Button look="bare" icon="x" aria-label={t("Close")} onClick={onClose} />
            </header>
            <div ref={at} className={page}>
              {open && children}
            </div>
            {foot && (
              <footer
                className={css({ py: "3", px: { base: "4", md: "6" }, borderTop: "1px solid", borderTopColor: "border", bg: "surface" })}
              >
                {foot}
              </footer>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
