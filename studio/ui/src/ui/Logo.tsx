import { css } from "styled-system/css";
import { cx } from "~/lib/cx";

// The mark is frozen on the night values of its tokens (design/components/mark/spec.md): this scheme is what freezes it.
const frozen = css({ colorScheme: "dark", flex: "none", width: "36px", height: "36px" });

/** The mark of ScrumIA, as `site/assets/mark.svg` draws it. */
export const Logo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={cx(frozen, className)} role="img" aria-label="ScrumIA" data-logo="">
    <rect width="32" height="32" rx="7" fill="var(--ground)" />
    <rect x="6" y="9" width="5" height="14" rx="1.5" fill="var(--border-strong)" />
    <rect x="13.5" y="9" width="5" height="14" rx="1.5" fill="var(--accent)" />
    <rect
      x="21.5"
      y="9.75"
      width="4.5"
      height="12.5"
      rx="1.5"
      fill="none"
      stroke="var(--border-strong)"
      strokeWidth="1.5"
      strokeDasharray="3 2.5"
    />
  </svg>
);
