import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { css } from "styled-system/css";
import { AreaSheet } from "~/features/AreaForm";
import { TAGS, tagsOf } from "~/features/brickTags";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { flipped, read, useReading } from "~/lib/reading";
import type { Area, Brick } from "~/lib/types";
import { ICONS, live } from "~/lib/window";
import { openDrawer } from "~/openedDrawer";
import { areaAt } from "~/router";
import { instead } from "~/steps";
import { Button, Group, LinkButton } from "~/ui/controls";
import { Fold, turning } from "~/ui/Fold";
import { BrickFresh, FreshOnly, useFresh } from "~/ui/Fresh";
import { Icon, Sign } from "~/ui/Icon";
import { lot, Row, Titled } from "~/ui/layout";
import { Framed, Mark, PLAIN, SaidKind } from "~/ui/Marks";
import { Count, H2, None, Prose, Soft, Spec, Unseen } from "~/ui/text";

const line = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  minHeight: "10",
  borderRadius: "sm",
  _hover: { bg: "surface-sunken" },
});
const fold = css({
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
const name = css({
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

/** One line of the tree. What is under it is built when it opens, so a broken loop of inclusions cannot hang the page. */
function Branch({ b, top, under: whole }: { b: Brick; top?: boolean; under?: Brick }) {
  const m = useProject();
  const { marks, unfold } = useReading();
  const [open, setOpen] = useState(Boolean(top && unfold));
  const made = b.parts.flatMap((id) => m.bricks.get(id) ?? []);
  const used = m.uses(b);
  // What its parts share belongs to it, even when it does not use it itself.
  const shared = made.length ? m.data.bricks.filter((x) => x.home?.at === b.id && !x.generic && !used.includes(x)) : [];
  const parts = [...made, ...used, ...shared];
  const title = whole && b.part_of === whole.id ? m.titleUnder(b.id) : m.title(b.id);
  return (
    <li data-id={b.id}>
      <div className={line}>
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
        <button
          type="button"
          className={cx(name, css({ fontWeight: top ? "medium" : "body" }))}
          aria-haspopup="dialog"
          onClick={() => openDrawer(b.id)}
        >
          {!top && <SaidKind kind={b.kind} />}
          <Spec>
            <Prose>{title}</Prose>
          </Spec>
        </button>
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
              <Branch key={p.id} b={p} under={b} top={top && made.includes(p)} />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}

const inked = css({ color: "color-mix(in oklab, var(--hue) 80%, var(--text))" });
function AreaCard({
  area,
  title,
  text,
  href,
  items,
  children,
}: {
  area: Pick<Area, "colour" | "icon">;
  title: string;
  text: string;
  href?: string;
  items: number;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      layout="position"
      transition={{ duration: 0.2 }}
      className={cx(lot, css({ display: "inline-block", width: "full", verticalAlign: "top", mb: "5", boxShadow: "1" }))}
      data-area=""
      data-hue={area.colour}
    >
      <header
        className={css({
          display: "flex",
          alignItems: "start",
          gap: "3",
          p: "4",
          bg: "color-mix(in oklab, var(--hue) 16%, var(--surface))",
        })}
      >
        <span className={cx(inked, css({ fontSize: "xl", lineHeight: "1" }))}>
          {ICONS[area.icon] ? <Icon name={area.icon} /> : <Sign text={area.icon} />}
        </span>
        <div className={css({ flex: "1", minWidth: "0" })} lang="">
          <H2 className={inked}>
            {href ? (
              <a href={href} className={css({ textDecoration: "none", _hover: { textDecoration: "underline" } })}>
                {title}
              </a>
            ) : (
              title
            )}
          </H2>
          {text && <p className={css({ fontSize: "sm", lineHeight: "snug" })}>{text}</p>}
        </div>
        <Count>{items}</Count>
      </header>
      <ul className={css({ pt: "2", px: "3", pb: "3" })}>{children}</ul>
    </motion.section>
  );
}

/** The areas in the order of the project, then those it names nowhere, then what has none. */
function byArea(m: Model, kept: Brick[]) {
  const named = [...new Set(kept.map((b) => b.area ?? ""))]
    .filter((n) => !m.data.areas.some((a) => a.name === n))
    .sort((a, b) => Number(!a) - Number(!b) || a.localeCompare(b));
  return [...m.data.areas.map((a) => a.name), ...named]
    .map((n) => ({
      area: m.area(n),
      name: n,
      all: kept.filter((b) => (b.area ?? "") === n).sort((a, b) => m.title(a.id).localeCompare(m.title(b.id))),
    }))
    .filter((x) => x.all.length);
}

/** The shared bricks of an area that belong to none of its features, or those of no area. */
const belonging = (m: Model, area: string | null) =>
  m.data.bricks
    .filter(
      (b) =>
        b.kind !== "feature" &&
        (area ? !b.generic && !b.home?.at && b.home?.area === area : b.generic || (b.home && !b.home.at && !b.home.area)),
    )
    .sort((a, b) => m.title(a.id).localeCompare(m.title(b.id)));
function Shared({ title, all }: { title: string; all: Brick[] }) {
  if (!all.length) return null;
  return (
    <li>
      <Fold title={`${title} (${all.length})`} data-shared="">
        <ul>
          {all.map((b) => (
            <Branch key={b.id} b={b} />
          ))}
        </ul>
      </Fold>
    </li>
  );
}

/** The whole product, or one of its areas. */
export function TreeScreen({ only }: { only?: string }) {
  const m = useProject();
  const { tags, marks, unfold } = useReading();
  const all = m.features.filter((b) => !only || b.area === only);
  const freshAt = (b: Brick) => m.data.fresh.bricks[b.id]?.at;
  const { n: moved, only: freshOnly } = useFresh(only ? all : m.data.bricks, freshAt);
  const kept = all.filter((b) => [...tags].every((k) => TAGS[k]!.has(m, b)) && (!freshOnly || freshAt(b)));
  const shared = freshOnly && !only && !tags.size ? m.data.bricks.filter((b) => b.kind !== "feature" && freshAt(b)) : [];
  // A part is read under its feature. Once some are filtered out, each is shown where it can be seen.
  const nested = !tags.size && !freshOnly;
  const whole = nested;
  const groups = byArea(m, nested ? kept.filter((b) => !b.part_of || !kept.some((x) => x.id === b.part_of)) : kept);
  const legacy = only || tags.size || freshOnly ? [] : m.data.legacy;
  const area = only ? m.area(only) : null;
  const [editing, setEditing] = useState(false);
  return (
    <>
      <Titled title={area ? <Spec>{m.areaWords(area)[0]}</Spec> : t("What the product does")}>
        <Soft role="status">
          {tags.size || freshOnly
            ? t("{kept} of {all}", { kept: kept.length, all: plural(all.length, "feature") })
            : `${plural(all.length + legacy.length, "feature")}. ${t("Choose one to know more, or unfold it to see what it is made of.")}`}
        </Soft>
        {live && (
          <Row>
            <LinkButton look="go" icon="plus" href="#/new" data-create="">
              {t("Create")}
            </LinkButton>
            {area && (
              <Button look="soft" icon="pencil" onClick={() => setEditing(true)}>
                {t("Edit this area")}
              </Button>
            )}
          </Row>
        )}
        {area && (
          <AreaSheet
            open={editing}
            area={area}
            onDone={(now) => {
              setEditing(false);
              if (now && now !== area.name) instead(areaAt(now));
            }}
          />
        )}
        <FreshOnly n={moved} only={freshOnly} />
        <Group label={t("Keep only")} shown>
          {Object.entries(TAGS).map(([k, x]) => (
            <Button
              key={k}
              look="chip"
              icon={x.icon}
              on={tags.has(k)}
              className={x.waits && !tags.has(k) ? css({ color: "human" }) : undefined}
              onClick={() => read({ tags: flipped(tags, k) })}
            >
              {t(x.name)}
              <small>{all.filter((b) => x.has(m, b)).length}</small>
            </Button>
          ))}
        </Group>
        <Group label={t("Show")} shown>
          <Button look="chip" icon={marks ? "eye" : "eye-off"} on={marks} onClick={() => read({ marks: !marks })}>
            {t("Marks")}
          </Button>
          <Button look="chip" icon={unfold ? "eye" : "eye-off"} on={unfold} onClick={() => read({ unfold: !unfold })}>
            {t("Included bricks")}
          </Button>
        </Group>
      </Titled>
      {groups.length + legacy.length + shared.length > 0 ? (
        <div className={css({ columns: { base: "auto", md: "4 330px" }, columnGap: "5" })} data-tree="">
          {groups.map(({ area: a, name: n, all: items }) => {
            const [title, text] = a ? m.areaWords(a) : [t("Without an area"), ""];
            return (
              <AreaCard
                key={n}
                area={a ?? { icon: "folder", colour: "slate" }}
                title={title}
                text={text}
                href={a && !only ? areaAt(n) : undefined}
                items={kept.filter((b) => (b.area ?? "") === n).length}
              >
                {items.map((b) => (
                  <Branch key={`${b.id} ${unfold}`} b={b} top />
                ))}
                {whole && <Shared title={t("Shared in this area")} all={belonging(m, n)} />}
              </AreaCard>
            );
          })}
          {whole && !only && belonging(m, null).length > 0 && (
            <AreaCard
              area={{ icon: "layers", colour: "slate" }}
              title={t("For the whole product")}
              text={t("What several areas rely on.")}
              items={belonging(m, null).length}
            >
              {belonging(m, null).map((b) => (
                <Branch key={b.id} b={b} />
              ))}
            </AreaCard>
          )}
          {shared.length > 0 && (
            <AreaCard
              area={{ icon: "puzzle", colour: "slate" }}
              title={t("Shared bricks")}
              text={t("What several features rely on.")}
              items={shared.length}
            >
              {shared.map((b) => (
                <Branch key={b.id} b={b} />
              ))}
            </AreaCard>
          )}
          {legacy.length > 0 && (
            <AreaCard
              area={{ icon: "archive", colour: "slate" }}
              title={t("Not converted yet")}
              text={t("Still in the older format.")}
              items={legacy.length}
            >
              {legacy.map((l) => (
                <li key={l.id} data-id={l.id}>
                  <div className={line}>
                    <span className={fold} />
                    <Framed kind="feature" icon={PLAIN.feature} />
                    <a className={name} href={m.href(l.id)} lang="">
                      {l.title}
                    </a>
                  </div>
                </li>
              ))}
            </AreaCard>
          )}
        </div>
      ) : (
        <None>
          {t("No feature has all these marks.")}{" "}
          <Button icon="x" onClick={() => read({ tags: new Set() })}>
            {t("Clear the filters")}
          </Button>
        </None>
      )}
    </>
  );
}
