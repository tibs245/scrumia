import type { ComponentProps, ReactNode } from "react";
import { css } from "styled-system/css";
import { cx } from "~/lib/cx";
import { useProject } from "~/lib/model";
import { browse } from "~/lib/queries";
import { failed } from "~/lib/say";
import { live } from "~/lib/window";
import { Mark } from "./Marks";
import { Prose, Spec } from "./text";

const quiet = css({ minWidth: "0", lineHeight: "snug", _hover: { color: "accent" } });
export const Go = ({ className, ...p }: ComponentProps<"a">) => <a className={cx(quiet, className)} {...p} />;

/** The window has no tabs: it hands a link to the person's own browser. */
export const outside = (address: string) => ({
  href: address,
  target: "_blank",
  rel: "noopener noreferrer",
  onClick: live
    ? (e: { preventDefault: () => void }) => {
        e.preventDefault();
        browse(address).catch(failed);
      }
    : undefined,
});

/** A brick by its mark and its name, wherever it is mentioned. */
export function BrickLink({ id, href }: { id: string; href?: string }) {
  const m = useProject();
  const b = m.bricks.get(id);
  return (
    <Go href={href ?? m.href(id)} className={css({ display: "inline-flex", alignItems: "center", gap: "2" })}>
      {b && <Mark b={b} />}
      <Spec>
        <Prose>{m.title(id)}</Prose>
      </Spec>
    </Go>
  );
}
const list = css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "2" });
export const Links = ({ wide, children }: { wide?: boolean; children: ReactNode }) => (
  <ul className={cx(list, wide && css({ gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))", columnGap: "8" }))}>
    {children}
  </ul>
);
export const BrickLinks = ({ ids, wide }: { ids: string[]; wide?: boolean }) => (
  <Links wide={wide}>
    {ids.map((id) => (
      <li key={id}>
        <BrickLink id={id} />
      </li>
    ))}
  </Links>
);
/** A name, and at the other end of the line where it stands. */
export const Split = ({ children, end }: { children: ReactNode; end: ReactNode }) => (
  <li className={css({ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "3" })}>
    {children}
    <small className={css({ maxWidth: "45%", textAlign: "right", color: "text-soft" })}>{end}</small>
  </li>
);
