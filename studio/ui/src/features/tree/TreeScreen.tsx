import { motion } from "motion/react";
import { useState } from "react";
import { css } from "styled-system/css";
import { AreaSheet } from "~/features/AreaForm";
import { Branch, fold, line, name } from "~/features/Branch";
import { TAGS } from "~/features/brickTags";
import { cx } from "~/lib/cx";
import { plural, t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { flipped, read, useReading } from "~/lib/reading";
import type { Area, Brick, Stage } from "~/lib/types";
import { ICONS, live } from "~/lib/window";
import { areaAt } from "~/router";
import { instead } from "~/steps";
import { Button, Group, LinkButton } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { FreshOnly, useFresh } from "~/ui/Fresh";
import { Icon, Sign } from "~/ui/Icon";
import { lot, Row, Titled } from "~/ui/layout";
import { Framed, PLAIN } from "~/ui/Marks";
import { STAGES } from "~/ui/states";
import { Count, H2, None, Soft, Spec } from "~/ui/text";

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

const TreeTitle = () => (
  <span className={css({ display: "inline-flex", alignItems: "center", gap: "3" })}>
    <Icon name="list-tree" />
    {t("What the product does")}
  </span>
);

const columns = css({
  columns: { base: "auto", md: "4 330px" },
  columnGap: "5",
  // Each area holds its own hidden words: the engine of a Mac and of Linux would lay them far below the page.
  "& > *": { position: "relative" },
});

/** The whole product, or one of its areas. */
export function TreeScreen({ only }: { only?: string }) {
  const m = useProject();
  const { tags, stages, marks, unfold } = useReading();
  const all = m.features.filter((b) => !only || b.area === only);
  const freshAt = (b: Brick) => m.data.fresh.bricks[b.id]?.at;
  const { n: moved, only: freshOnly } = useFresh(only ? all : m.data.bricks, freshAt);
  const filtered = tags.size > 0 || stages.size > 0;
  const isAt = (b: Brick, stage: Stage) => b.standing?.stage === stage;
  const kept = all.filter(
    (b) =>
      (!stages.size || [...stages].some((x) => isAt(b, x))) && [...tags].every((k) => TAGS[k]!.has(m, b)) && (!freshOnly || freshAt(b)),
  );
  const shared = freshOnly && !only && !filtered ? m.data.bricks.filter((b) => b.kind !== "feature" && freshAt(b)) : [];
  // A part is read under its feature. Once some are filtered out, each is shown where it can be seen.
  const nested = !filtered && !freshOnly;
  const whole = nested;
  const groups = byArea(m, nested ? kept.filter((b) => !b.part_of || !kept.some((x) => x.id === b.part_of)) : kept);
  const legacy = only || filtered || freshOnly ? [] : m.data.legacy;
  const area = only ? m.area(only) : null;
  const [editing, setEditing] = useState(false);
  return (
    <>
      <Titled title={area ? <Spec>{m.areaWords(area)[0]}</Spec> : <TreeTitle />}>
        <Soft role="status">
          {filtered || freshOnly
            ? t("{kept} of {all}", { kept: kept.length, all: plural(all.length, "feature") })
            : `${plural(all.length + legacy.length, "feature")}. ${t("This is their tree: choose one to know more, or unfold it to see what it is made of.")}`}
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
        <Group label={t("How far it is")} shown data-stages="">
          {(Object.keys(STAGES) as Stage[])
            .filter((x) => all.some((b) => isAt(b, x)))
            .map((x) => (
              <Button
                key={x}
                look="chip"
                icon={STAGES[x][1]}
                on={stages.has(x)}
                onClick={() => read({ stages: flipped(stages, x) })}
                data-keep-stage={x}
              >
                {t(STAGES[x][0])}
                <small>{all.filter((b) => isAt(b, x)).length}</small>
              </Button>
            ))}
        </Group>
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
        <div className={columns} data-tree="">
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
          <Button icon="x" onClick={() => read({ tags: new Set(), stages: new Set() })}>
            {t("Clear the filters")}
          </Button>
        </None>
      )}
    </>
  );
}
