import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { css } from "styled-system/css";
import { tagsOf } from "~/features/brickTags";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useReading } from "~/lib/reading";
import type { Brick } from "~/lib/types";
import { openDrawer } from "~/openedDrawer";
import { turning } from "~/ui/Fold";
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
const under = css({ mt: "0", mb: "2", ml: "3", pl: "3", borderLeft: "2px solid", borderLeftColor: "border", overflow: "hidden" });

/** The tree as a page of one brick shows it: which one is being read, and what to say of each part. */
export type OnPage = { here: string; about?: (b: Brick) => ReactNode };

/** One line of the tree. What is under it is built when it opens, so a broken loop of inclusions cannot hang the page. */
export function Branch({ b, top, under: whole, on }: { b: Brick; top?: boolean; under?: Brick; on?: OnPage }) {
  const m = useProject();
  const { marks, unfold } = useReading();
  const made = b.parts.flatMap((id) => m.bricks.get(id) ?? []);
  // On the page of a feature the parts are what one came to see: every level of them is open.
  const [open, setOpen] = useState(on ? made.length > 0 : Boolean(top && unfold));
  const used = m.uses(b);
  // What its parts share belongs to it, even when it does not use it itself.
  const shared = made.length ? m.data.bricks.filter((x) => x.home?.at === b.id && !x.generic && !used.includes(x)) : [];
  const parts = [...made, ...used, ...shared];
  const title = whole && b.part_of === whole.id ? m.titleUnder(b.id) : m.title(b.id);
  const here = on?.here === b.id;
  const words = (
    <Spec>
      <Prose>{title}</Prose>
    </Spec>
  );
  return (
    <li data-id={b.id} data-part={on && b.part_of ? b.id : undefined}>
      <div className={cx(line, here && css({ flexWrap: "wrap", bg: "accent-surface", fontWeight: "strong" }))}>
        {parts.length ? (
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
            className={cx(name, here && css({ flexBasis: "10em" }), on.about && css({ fontWeight: "strong" }))}
            href={m.href(b.id)}
            aria-current={here ? "page" : undefined}
          >
            {b.kind !== "feature" && <SaidKind kind={b.kind} />}
            {words}
          </a>
        ) : (
          <button
            type="button"
            className={cx(name, css({ fontWeight: top ? "medium" : "body" }))}
            aria-haspopup="dialog"
            onClick={() => openDrawer(b.id)}
          >
            {!top && <SaidKind kind={b.kind} />}
            {words}
          </button>
        )}
        {here && <Tag tone="key">{t("You are here")}</Tag>}
        {made.length > 0 && <small className={css({ flex: "none", color: "text-soft" })}>{plural(made.length, "part")}</small>}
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
            {parts.map((p) => (
              <Branch key={p.id} b={p} under={b} on={on} top={top && made.includes(p)} />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}
