import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { tagsOf } from "~/features/brickTags";
import { StageTag } from "~/features/Stage";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useReading } from "~/lib/reading";
import type { Brick } from "~/lib/types";
import { openDrawer } from "~/openedDrawer";
import { groupAt } from "~/router";
import { Fold, turning } from "~/ui/Fold";
import { BrickFresh } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { Mark, SaidKind } from "~/ui/Marks";
import { Tag } from "~/ui/Tag";
import { Prose, Spec, Unseen } from "~/ui/text";

export const line = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  minHeight: "10",
  borderRadius: "sm",
  _hover: { bg: "surface-sunken" },
});
export const fold = css({
  flex: "none",
  width: "6",
  minHeight: "8",
  display: "grid",
  placeItems: "center",
  p: "0",
  border: "0",
  bg: "transparent",
  color: "text-soft",
  cursor: "pointer",
});
export const name = css({
  flex: "1",
  minWidth: "0",
  py: "1",
  px: "0",
  border: "0",
  bg: "transparent",
  textAlign: "left",
  lineHeight: "snug",
  textDecoration: "none",
  cursor: "pointer",
  _hover: { textDecoration: "underline", textUnderlineOffset: "3px" },
});
export const under = css({ mt: "0", mb: "2", ml: "3", pl: "3", borderLeft: "2px solid", borderLeftColor: "border", overflow: "hidden" });

/** The tree as a page of one brick shows it: which one is being read, and what to say of each part. */
export type OnPage = { here: string; about?: (b: Brick) => ReactNode };

/** A group of rules of a brick, on its own line: it opens on its page. */
export function GroupLine({ b, group }: { b: Brick; group: string }) {
  const m = useProject();
  const n = b.facts.filter((f) => f.group === group).length;
  return (
    <div className={cx(line, css({ flexWrap: "wrap" }))} data-group={group}>
      <span className={css({ flex: "none", width: "1.85rem", display: "grid", placeItems: "center", color: "text-soft" })}>
        <Icon name="layers" />
      </span>
      <a className={cx(name, css({ flexBasis: "7em" }))} href={groupAt(b.id, group)} lang="">
        <Prose>{m.groupWords(b, group)[0]}</Prose>
      </a>
      <small className={css({ flex: "none", ml: "auto", color: "text-soft" })}>{plural(n, "rule")}</small>
    </div>
  );
}

const beside = css({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  alignItems: "center",
  gap: "2",
  ml: "auto",
  _empty: { display: "none" },
});
const FEW = 5;
/** One line of the tree. What is under it is built when it opens, so a broken loop of inclusions cannot hang the page. */
export function Branch({ b, top, under: whole, on }: { b: Brick; top?: boolean; under?: Brick; on?: OnPage }) {
  const m = useProject();
  const { marks, unfold } = useReading();
  const made = b.parts.flatMap((id) => m.bricks.get(id) ?? []);
  // On the page of a feature the parts are what one came to see: every level of them is open.
  const here = on?.here === b.id;
  const [open, setOpen] = useState(on ? here || made.length > 0 : Boolean(top && unfold));
  const used = m.uses(b);
  // What its parts share belongs to it, even when it does not use it itself.
  const shared = made.length ? m.data.bricks.filter((x) => x.home?.at === b.id && !x.generic && !used.includes(x)) : [];
  const parts = [...made, ...used, ...shared];
  const title = whole && b.part_of === whole.id ? m.titleUnder(b.id) : m.title(b.id);
  const groups = here ? b.groups : [];
  // Many of them would push away what one came for.
  const apart = here && parts.length - made.length > FEW ? parts.slice(made.length) : [];
  const under1 = (p: Brick) => <Branch key={p.id} b={p} under={b} on={on} top={top && made.includes(p)} />;
  const words = (
    <Spec>
      <Prose>{title}</Prose>
    </Spec>
  );
  return (
    <li data-id={b.id} data-part={on && b.part_of ? b.id : undefined}>
      <div className={cx(line, css({ flexWrap: "wrap" }), here && css({ bg: "accent-surface", fontWeight: "strong" }))}>
        {parts.length + groups.length ? (
          <button
            type="button"
            className={fold}
            data-fold=""
            aria-label={made.length ? t("What {name} is made of", { name: title }) : t("What {name} includes", { name: title })}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name="chevron-right" className={turning} />
          </button>
        ) : (
          <span className={fold} />
        )}
        <Mark b={b} />
        {on ? (
          <a
            className={cx(name, css({ flexBasis: "9em" }), on.about && css({ fontWeight: "strong" }))}
            href={m.href(b.id)}
            aria-current={here ? "page" : undefined}
          >
            {b.kind !== "feature" && <SaidKind kind={b.kind} />}
            {words}
          </a>
        ) : (
          <button
            type="button"
            className={cx(name, css({ flexBasis: "9em", fontWeight: top ? "medium" : "body" }))}
            aria-haspopup="dialog"
            onClick={() => openDrawer(b.id)}
          >
            {!top && <SaidKind kind={b.kind} />}
            {words}
          </button>
        )}
        {/* Together, so that a long name sends them all to the next line, on its side. */}
        <span className={beside}>
          {here && <Tag tone="key">{t("You are here")}</Tag>}
          {made.length > 0 && <small className={css({ flex: "none", color: "text-soft" })}>{plural(made.length, "part")}</small>}
          {b.standing && b.standing.stage !== "implemented" && <StageTag s={b.standing} />}
          <BrickFresh id={b.id} small />
          {top && marks && (
            <span className={css({ flex: "none", display: "flex", gap: "2", pr: "2", color: "text-soft", fontSize: "sm" })}>
              {tagsOf(m, b).map(([k, x]) => (
                <span
                  key={k}
                  title={t(x.name)}
                  className={cx(css({ position: "relative", display: "grid" }), x.waits && css({ color: "human" }))}
                >
                  <Icon name={x.icon} />
                  <Unseen>{t(x.name)}</Unseen>
                </span>
              ))}
            </span>
          )}
        </span>
      </div>
      {b.kind === "feature" && on?.about?.(b)}
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            className={under}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {made.map(under1)}
            {groups.map((g) => (
              <li key={g.name} className={css({ pl: { md: "calc(var(--space-6) + var(--space-2))" } })}>
                <GroupLine b={b} group={g.name} />
              </li>
            ))}
            {apart.length > 0 ? (
              <li>
                <Fold title={t("Relies on {bricks}", { bricks: plural(apart.length, "shared brick") })}>
                  <ul className={under}>{apart.map(under1)}</ul>
                </Fold>
              </li>
            ) : (
              parts.slice(made.length).map(under1)
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}
