import type { ComponentProps } from "react";
import { css } from "styled-system/css";

export const pre = css({
  p: "4",
  bg: "surface-sunken",
  borderRadius: "sm",
  whiteSpace: "pre-wrap",
  fontFamily: "mono",
  fontSize: "sm",
  lineHeight: "body",
});
export const Pre = (p: ComponentProps<"pre">) => <pre tabIndex={0} className={pre} {...p} />;
