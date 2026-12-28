import { css } from "styled-system/css";

/** A list of choices that opens under a button. */
export const sheet = css({
  minWidth: "260px",
  maxWidth: "min(380px, 92vw)",
  maxHeight: "70vh",
  overflowY: "auto",
  p: "2",
  bg: "surface-raised",
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "md",
  boxShadow: "2",
  outline: "none",
  zIndex: 5,
});
export const choice = css({
  display: "flex",
  alignItems: "center",
  gap: "3",
  minHeight: "10",
  py: "1",
  px: "3",
  borderRadius: "sm",
  cursor: "pointer",
  textDecoration: "none",
  _highlighted: { bg: "accent-surface", color: "accent" },
  _disabled: { opacity: "0.5", cursor: "not-allowed" },
});
