import type { ComponentProps, ReactNode } from "react";
import type { RecipeVariantProps } from "styled-system/css";
import { css, cva } from "styled-system/css";
import { cx } from "~/lib/cx";

/** What a project wrote is not in the interface's language, and the page cannot know which: `lang=""` says so. */
export const Spec = (props: ComponentProps<"span">) => <span lang="" {...props} />;
export const Unseen = ({ children }: { children: ReactNode }) => (
  <span
    className={css({ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" })}
  >
    {children}
  </span>
);

export const heading = cva({
  base: { fontFamily: "display", textWrap: "balance" },
  variants: {
    level: {
      1: { fontWeight: "display", fontSize: "2xl", lineHeight: "tight", letterSpacing: "tight" },
      2: { fontWeight: "strong", fontSize: "lg", lineHeight: "snug" },
      3: { fontWeight: "strong", fontSize: "base", lineHeight: "snug" },
    },
  },
});
export const H1 = ({ className, ...p }: ComponentProps<"h1">) => <h1 className={cx(heading({ level: 1 }), className)} {...p} />;
export const H2 = ({ className, ...p }: ComponentProps<"h2">) => <h2 className={cx(heading({ level: 2 }), className)} {...p} />;
export const H3 = ({ className, ...p }: ComponentProps<"h3">) => <h3 className={cx(heading({ level: 3 }), className)} {...p} />;

const soft = cva({
  base: { color: "text-soft" },
  variants: { measure: { true: { maxWidth: "76ch" } }, small: { true: { fontSize: "sm" } } },
});
export const Soft = ({ measure, small, className, ...p }: ComponentProps<"p"> & RecipeVariantProps<typeof soft>) => (
  <p className={cx(soft({ measure, small }), className)} {...p} />
);
export const Id = ({ className, ...p }: ComponentProps<"span">) => (
  <span
    className={cx(css({ overflowWrap: "anywhere", fontFamily: "mono", fontSize: "xs", lineHeight: "1.4", color: "text-faint" }), className)}
    data-id-text=""
    {...p}
  />
);
/** Between backquotes in a spec is code; everything else is text, markup included. */
export const Prose = ({ children }: { children: string }) => (
  <>{children.split("`").map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x))}</>
);
export const Count = ({ children }: { children: ReactNode }) => (
  <span
    className={css({
      fontFamily: "display",
      fontWeight: "strong",
      fontSize: "lg",
      lineHeight: "snug",
      fontVariantNumeric: "tabular-nums",
      color: "text-soft",
    })}
    data-count=""
  >
    {children}
  </span>
);
export const Big = ({ children }: { children: ReactNode }) => <b className={css({ fontSize: "lg" })}>{children}</b>;
export const None = ({ children }: { children: ReactNode }) => (
  <p className={css({ p: "5", border: "1px dashed", borderColor: "border-strong", borderRadius: "md" })}>{children}</p>
);
