import type { ComponentProps, ReactNode } from "react";
import { css } from "styled-system/css";
import { Icon } from "./Icon";

export const turning = css({
  transition: "transform var(--dur-1) var(--ease-move)",
  "[open] > summary > &": { transform: "rotate(90deg)" },
  "[aria-expanded=true] > &": { transform: "rotate(90deg)" },
});
/** One step away, not in the way. */
export const Fold = ({
  title,
  children,
  className,
  ...p
}: Omit<ComponentProps<"details">, "title"> & { title: ReactNode; children: ReactNode }) => (
  <details className={className} {...p}>
    <summary
      className={css({
        display: "flex",
        alignItems: "center",
        gap: "2",
        minHeight: "10",
        fontWeight: "medium",
        _hover: { color: "accent" },
      })}
    >
      <Icon name="chevron-right" className={turning} />
      {title}
    </summary>
    {children}
  </details>
);
