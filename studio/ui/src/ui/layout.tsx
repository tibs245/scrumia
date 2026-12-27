import type { ComponentProps, ReactNode } from "react";
import { css, cva } from "styled-system/css";
import { cx } from "~/lib/cx";
import { number } from "~/lib/language";
import { Icon } from "./Icon";
import { Count, H1, H2, Soft } from "./text";

type Div = ComponentProps<"div">;
const stack = cva({
  base: { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", alignContent: "start", minWidth: "0" },
  variants: { gap: { 1: { gap: "1" }, 2: { gap: "2" }, 3: { gap: "3" }, 5: { gap: "5" }, 6: { gap: "6" } } },
  defaultVariants: { gap: 3 },
});
export const Stack = ({ gap, className, ...p }: Div & { gap?: 1 | 2 | 3 | 5 | 6 }) => (
  <div className={cx(stack({ gap }), className)} {...p} />
);
export const row = css({ display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: "2", columnGap: "3" });
export const Row = ({ className, ...p }: Div) => <div className={cx(row, className)} {...p} />;
export const measure = css({ maxWidth: "76ch" });

export const surface = css({ border: "1px solid", borderColor: "border", borderRadius: "md", bg: "surface" });
export const Panel = ({ className, ...p }: ComponentProps<"section">) => (
  <section
    className={cx(
      surface,
      css({ p: "5", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3", alignContent: "start" }),
      className,
    )}
    {...p}
  />
);
export const Cards = ({ className, ...p }: Div) => (
  <div
    className={cx(
      css({ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(340px, 100%), 1fr))", gap: "4", alignItems: "start" }),
      className,
    )}
    {...p}
  />
);

/** The head of a page: what this is, then what one can do with it. */
export const Titled = ({ title, children }: { title: ReactNode; children?: ReactNode }) => (
  <Stack>
    <H1>{title}</H1>
    {children}
  </Stack>
);
export const Lead = ({ children }: { children: ReactNode }) => <Soft measure>{children}</Soft>;

/** A part of a page, under the same thick line everywhere. It is announced by a picture, or by a mark already drawn. */
export function Part({
  sign,
  title,
  n,
  says,
  action,
  children,
  className,
}: {
  sign: string | ReactNode;
  title: ReactNode;
  n?: number;
  says?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "4", alignContent: "start", minWidth: "0" }),
        className,
      )}
    >
      <header
        className={css({
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          rowGap: "2",
          columnGap: "3",
          pb: "3",
          borderBottom: "3px solid",
          borderBottomColor: "text",
        })}
      >
        {typeof sign === "string" ? <Icon name={sign} className={css({ fontSize: "xl" })} /> : sign}
        <H2>{title}</H2>
        {n != null && <Count>{number(n)}</Count>}
        {says && <span className={css({ flex: "1", minWidth: "160px", color: "text-soft" })}>{says}</span>}
        {action && <span className={css({ marginInlineStart: "auto" })}>{action}</span>}
      </header>
      {children}
    </section>
  );
}

/** A whole head in the colour of the kind. By day the hue is the ground; by night it would glare,
 * so the ground is only tinted, and the hue goes to the mark and to a line under the head. */
export const band = cva({
  base: {
    display: "flex",
    alignItems: "center",
    gap: "3",
    bg: "light-dark(var(--hue), color-mix(in oklab, var(--hue) 26%, var(--surface)))",
    color: "light-dark(var(--surface), var(--text))",
    boxShadow: "inset 0 -3px light-dark(transparent, var(--hue))",
    "& [data-mark]": { "--mark-ground": "light-dark(var(--surface), var(--hue))", "--mark-ink": "light-dark(var(--hue), var(--surface))" },
    "& [data-count], & code": { color: "inherit" },
    "& a": { textDecorationColor: "color-mix(in srgb, currentColor 60%, transparent)" },
    "& :focus-visible": { outlineColor: "currentColor" },
  },
  variants: {
    size: {
      page: { gap: "5", p: "5", borderRadius: "md", flexWrap: { base: "wrap", md: "nowrap" } },
      list: { py: "3", px: "4" },
      slim: { justifyContent: "space-between", py: "2", px: "4", borderRadius: "md" },
      drawer: { alignItems: "start", p: "5" },
    },
  },
});
export const lot = cx(surface, css({ breakInside: "avoid", overflow: "hidden", minWidth: "0" }));
export const grow = css({ flex: "1", minWidth: "0" });
/** The words of a head: on a phone the button goes under them, or it would leave them no room. */
export const beside = css({ flex: { base: "1 1 calc(100% - 7rem)", md: "1" }, minWidth: "0" });
