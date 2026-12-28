import type { ComponentProps } from "react";
import { cva } from "styled-system/css";
import { cx } from "~/lib/cx";
import { Icon } from "./Icon";

const tag = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: "1",
    py: "tight",
    px: "2",
    border: "1px solid",
    borderColor: "border-strong",
    borderRadius: "pill",
    fontFamily: "body",
    fontWeight: "medium",
    fontSize: "sm",
    lineHeight: "1.4",
    color: "text",
  },
  variants: {
    tone: {
      plain: {},
      waits: { color: "human" },
      done: { color: "ok", borderColor: "ok" },
      key: { bg: "accent", color: "accent-ink", borderColor: "transparent", fontWeight: "strong" },
      hued: {
        borderColor: "transparent",
        bg: "light-dark(color-mix(in oklab, var(--hue) 14%, var(--surface)), color-mix(in oklab, var(--hue) 20%, var(--surface)))",
        color: "color-mix(in oklab, var(--hue) 80%, var(--text))",
        fontWeight: "strong",
      },
      full: { borderColor: "transparent", bg: "var(--hue)", color: "surface", fontWeight: "strong" },
    },
  },
  defaultVariants: { tone: "plain" },
});
export type Tone = "plain" | "waits" | "done" | "key" | "hued" | "full";
export const Tag = ({
  tone,
  hue,
  icon,
  className,
  children,
  ...p
}: ComponentProps<"span"> & { tone?: Tone; hue?: string; icon?: string }) => (
  <span className={cx(tag({ tone }), className)} data-hue={hue} {...p}>
    {icon && <Icon name={icon} />}
    {children}
  </span>
);
