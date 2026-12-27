import type { ComponentProps, ReactNode } from "react";
import { css, cva } from "styled-system/css";
import { cx } from "~/lib/cx";
import { Icon } from "./Icon";
import { row } from "./layout";

export const button = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "2",
    minHeight: "10",
    py: "2",
    px: "4",
    border: "1px solid",
    borderColor: "border-strong",
    borderRadius: "sm",
    bg: "surface",
    color: "text",
    fontFamily: "body",
    fontWeight: "medium",
    fontSize: "base",
    lineHeight: "1.25",
    textDecoration: "none",
    cursor: "pointer",
    transition:
      "background var(--dur-1) var(--ease-move), border-color var(--dur-1) var(--ease-move), transform var(--dur-1) var(--ease-move)",
    _hover: { borderColor: "accent" },
    _pressed: { bg: "accent-surface", color: "accent", borderColor: "accent" },
    _disabled: { opacity: "0.5", cursor: "not-allowed" },
    "&:active:not(:disabled)": { transform: "scale(.98)" },
  },
  variants: {
    look: {
      plain: {},
      /** What one may do here, beside what one came for. */
      soft: { bg: "accent-surface", color: "accent", borderColor: "accent" },
      go: { bg: "accent", color: "accent-ink", borderColor: "accent" },
      /** Where a person decides. */
      decide: { bg: "human", color: "ground", borderColor: "human", _hover: { borderColor: "text" } },
      bare: {
        p: "2",
        borderColor: "transparent",
        bg: "transparent",
        color: "inherit",
        _hover: { bg: "color-mix(in srgb, currentColor 12%, transparent)", borderColor: "transparent" },
      },
      chip: { minHeight: "36px", py: "1", px: "3", borderRadius: "pill", "& small": { color: "text-soft" } },
      line: {
        justifyContent: "flex-start",
        width: "full",
        minHeight: "36px",
        py: "1",
        px: "2",
        borderColor: "transparent",
        bg: "transparent",
        textAlign: "left",
        fontWeight: "body",
        _hover: { bg: "surface-sunken", borderColor: "transparent" },
        _pressed: { bg: "transparent", color: "text", borderColor: "transparent" },
        _unpressed: { color: "text-faint", "& [data-what]": { textDecoration: "line-through" } },
      },
      square: { width: "10", p: "0", fontSize: "lg", _pressed: { borderWidth: "3px" } },
    },
  },
  defaultVariants: { look: "plain" },
});
export type Look = "plain" | "soft" | "go" | "decide" | "bare" | "chip" | "line" | "square";
type ButtonProps = Omit<ComponentProps<"button">, "aria-pressed"> & { look?: Look; icon?: string; on?: boolean };
export const Button = ({ look, icon, on, className, children, ...p }: ButtonProps) => (
  <button type="button" aria-pressed={on} className={cx(button({ look }), className)} {...p}>
    {icon && <Icon name={icon} />}
    {children}
  </button>
);
export const LinkButton = ({ look, icon, className, children, ...p }: ComponentProps<"a"> & { look?: Look; icon?: string }) => (
  <a className={cx(button({ look }), className)} {...p}>
    {icon && <Icon name={icon} />}
    {children}
  </a>
);

/** Choices side by side, of which some are on. */
export const Group = ({
  label,
  shown,
  children,
  className,
  ...p
}: Omit<ComponentProps<"div">, "role"> & {
  label: string;
  shown?: boolean;
  children: ReactNode;
  className?: string;
}) => (
  <div role="group" aria-label={label} className={cx(row, css({ rowGap: "2", columnGap: "2" }), className)} {...p}>
    {shown && <b>{label}</b>}
    {children}
  </div>
);

const field = css({
  width: "full",
  bg: "surface-sunken",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "sm",
  py: "2",
  px: "3",
  _placeholder: { color: "text-faint" },
});
export const Input = ({ className, ...p }: ComponentProps<"input">) => <input className={cx(field, className)} {...p} />;
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => <textarea className={cx(field, className)} {...p} />;
export const Select = ({ label, children, ...p }: ComponentProps<"select"> & { label: string }) => (
  <label className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2", maxWidth: "full", color: "text-soft" })}>
    {label}
    <select
      className={css({
        maxWidth: "full",
        minWidth: "0",
        minHeight: "10",
        color: "text",
        bg: "surface",
        border: "1px solid",
        borderColor: "border-strong",
        borderRadius: "sm",
        py: "1",
        px: "3",
      })}
      {...p}
    >
      {children}
    </select>
  </label>
);
export const decideBox = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "3",
  p: "5",
  border: "1px solid",
  borderColor: "human",
  borderRadius: "md",
  bg: "human-surface",
});
export const radio = css({ flex: "none", width: "auto", accentColor: "var(--human)" });
