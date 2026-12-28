import type { ComponentProps } from "react";
import { cva } from "styled-system/css";
import { cx } from "~/lib/cx";

export const card = cva({
  base: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: "2",
    alignContent: "start",
    minWidth: "0",
    p: "4",
    border: "1px solid",
    borderColor: "border",
    borderRadius: "md",
    bg: "surface",
    textDecoration: "none",
    "& small": { color: "text-soft" },
  },
  variants: {
    opens: {
      true: {
        transition:
          "border-color var(--dur-1) var(--ease-move), box-shadow var(--dur-2) var(--ease-move), translate var(--dur-2) var(--ease-move)",
        _hover: { borderColor: "accent", boxShadow: "1", translate: "0 -2px" },
      },
    },
  },
});
export const CardLink = ({ className, ...p }: ComponentProps<"a">) => <a className={cx(card({ opens: true }), className)} {...p} />;
export const Card = ({ className, ...p }: ComponentProps<"div">) => <div className={cx(card(), className)} {...p} />;
