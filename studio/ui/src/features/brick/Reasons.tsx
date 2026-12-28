import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { ToRead } from "~/features/Rule";
import { t, worded } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Brick } from "~/lib/types";
import { Icon } from "~/ui/Icon";
import { Prose, Unseen } from "~/ui/text";

/** What a shared brick says of itself before what it asks for. */
const ABOUT: Record<string, [title: string, icon: string]> = {
  protects: ["What it protects", "shield-check"],
  serves: ["What it is for", "handshake"],
  origin: ["Where it comes from", "history"],
};
const list = css({ display: "grid", gap: "4", maxWidth: "76ch" });
const title = css({ display: "flex", alignItems: "center", gap: "2", fontWeight: "strong" });
const One = ({ name, children }: { name: string; children: ReactNode }) => (
  <div data-reason={name}>
    <dt className={title}>
      {ABOUT[name] && <Icon name={ABOUT[name][1]} />}
      {ABOUT[name] ? t(ABOUT[name][0]) : <span lang="">{worded(name)}</span>}
    </dt>
    <dd className={css({ mt: "1" })}>{children}</dd>
  </div>
);

export const reasonsOf = (b: Brick) => b.facts.filter((f) => f.view === "Why");

/** Why a shared brick exists. What nobody wrote down is said, so that it is not taken for settled. */
export function Reasons({ b, full }: { b: Brick; full?: boolean }) {
  const m = useProject();
  const all = reasonsOf(b);
  if (!all.length) return <p className={css({ color: "text-soft" })}>{t("Nobody has written down why it exists.")}</p>;
  return (
    <dl className={list}>
      {all.map((f) => {
        const short = full ? undefined : m.summed(b, f);
        return (
          <One key={f.name} name={f.name}>
            <span lang="">
              <Prose>{short?.text ?? f.text}</Prose>
            </span>{" "}
            <ToRead old={short?.old} />
            <Unseen>{`${b.id}.${f.name}`}</Unseen>
          </One>
        );
      })}
      {b.kind !== "feature" && !all.some((f) => f.name === "origin") && (
        <One name="origin">
          <span className={css({ color: "text-soft" })}>{t("Nobody has written it down.")}</span>
        </One>
      )}
    </dl>
  );
}
