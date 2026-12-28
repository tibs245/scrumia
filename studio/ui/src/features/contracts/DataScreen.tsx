import { type ReactNode, useMemo, useState } from "react";
import { css } from "styled-system/css";
import { Apps, BuiltWith, Circles } from "~/features/ContractAside";
import { isTested } from "~/features/ContractForms";
import { inOneLine, Short } from "~/features/fieldTypes";
import { Tabs } from "~/features/Heading";
import { type Bound, type Edge, Linked } from "~/features/Linked";
import { cx } from "~/lib/cx";
import { plural, t, worded } from "~/lib/language";
import { namedBy, useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import type { Brick } from "~/lib/types";
import { live } from "~/lib/window";
import { openDrawer } from "~/openedDrawer";
import { CardLink } from "~/ui/Card";
import { Button, Group, LinkButton } from "~/ui/controls";
import { BrickFresh, FreshOnly, useFresh } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { Cards, Lead, Part, Row, Stack, Titled } from "~/ui/layout";
import { Mark } from "~/ui/Marks";
import { Tag } from "~/ui/Tag";
import { H3, None, Prose, Soft, Spec } from "~/ui/text";
import { contractsOf, dataOf, valuesOf } from "./known";

const DataTabs = ({ here }: { here: "data" | "contracts" }) => {
  const m = useProject();
  return (
    <>
      {live && (
        <LinkButton
          look="go"
          icon="plus"
          href={here === "data" ? "#/new/data" : "#/new/contract"}
          className={css({ justifySelf: "start" })}
        >
          {here === "data" ? t("Create a data") : t("Create a contract")}
        </LinkButton>
      )}
      <Tabs
        all={[
          { name: "Contracts", icon: "handshake", href: "#/contracts", here: here === "contracts" },
          { name: "Data", icon: "database", href: "#/data", here: here === "data" },
        ].filter((x) => x.here || (x.name === "Data" ? dataOf(m) : contractsOf(m)).length)}
      />
    </>
  );
};

const LAST = 3;
/** Each data to the right of all that hold it, as far as the page goes. A circle stops where it closes. */
export function layers(all: Brick[], edges: Edge[]) {
  const depth = new Map(all.map((b) => [b.id, 0]));
  const walk = (id: string, way: string[]) => {
    for (const e of edges.filter((x) => x.from === id && !way.includes(x.to))) {
      const at = Math.min(LAST, way.length);
      if (at > depth.get(e.to)!) {
        depth.set(e.to, at);
        walk(e.to, [...way, e.to]);
      }
    }
  };
  for (const b of all) if (!edges.some((e) => e.to === b.id)) walk(b.id, [b.id]);
  for (const b of all) if (depth.get(b.id) === 0) walk(b.id, [b.id]);
  return Array.from({ length: LAST + 1 }, (_, i) => all.filter((b) => depth.get(b.id) === i)).filter((c) => c.length);
}
/** What ties the data that have fields. A value on its own is told in the line that uses it. */
export function tiesOf(all: Brick[]): Edge[] {
  const drawn = new Set(all.map((b) => b.id));
  const ties = new Map<string, Edge>();
  for (const b of all)
    for (const f of b.fields) {
      const to = namedBy(f);
      if (!to || !drawn.has(to) || to === b.id) continue;
      const says = f.is === "list" ? t("has several") : f.optional ? t("may have one") : t("has one");
      if (!ties.has(`${b.id} ${to}`)) ties.set(`${b.id} ${to}`, { from: b.id, to, says });
    }
  return [...ties.values()];
}

const box = css({
  position: "relative",
  zIndex: 1,
  border: "1px solid",
  borderColor: "border-strong",
  borderRadius: "md",
  bg: "surface",
  overflow: "hidden",
  minWidth: "0",
  transition: "opacity var(--dur-1) var(--ease-move), border-color var(--dur-1) var(--ease-move)",
  "&:hover, &:focus-within": { borderColor: "accent" },
  "[data-lit] &": { "&:not([data-on])": { opacity: "0.4" } },
});
const DataBox = ({ b, bound }: { b: Brick; bound: Bound }) => {
  const m = useProject();
  return (
    <article className={box} data-entity={b.id} {...bound}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => openDrawer(b.id)}
        data-hue={hueOf("data")}
        className={css({
          width: "full",
          display: "flex",
          alignItems: "center",
          gap: "2",
          py: "2",
          px: "3",
          border: "0",
          bg: "color-mix(in oklab, var(--hue) 13%, var(--surface))",
          color: "text",
          textAlign: "left",
          fontWeight: "strong",
          cursor: "pointer",
        })}
      >
        <Mark b={b} />
        <Spec className={css({ flex: "1", minWidth: "0" })}>
          <Prose>{m.title(b.id)}</Prose>
        </Spec>
        <BrickFresh id={b.id} small />
      </button>
      <ul>
        {b.fields.map((f) => (
          <li
            key={f.name}
            className={css({
              display: "grid",
              gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr)",
              gap: "3",
              py: "2",
              px: "3",
              borderTop: "1px solid",
              borderTopColor: "border",
              fontSize: "sm",
              lineHeight: "snug",
            })}
          >
            <span lang="" className={css({ fontWeight: "medium", overflowWrap: "anywhere" })}>
              {worded(f.name)}
            </span>
            <span className={cx(css({ color: "text-soft" }), namedBy(f) && css({ color: "accent" }))}>
              <Short of={f} />
              {f.optional && <i>, {t("optional")}</i>}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
};

/** All the data of the project and what ties them, with no database named. */
export function DataScreen() {
  const m = useProject();
  const [area, setArea] = useState<string | null>(null);
  const areas = useMemo(() => {
    const seen = new Set(dataOf(m).flatMap((b) => m.reached(b).map((f) => m.bricks.get(f)?.area)));
    return m.data.areas.filter((a) => seen.has(a.name));
  }, [m]);
  const all = useMemo(() => dataOf(m).filter((b) => !area || m.reached(b).some((f) => m.bricks.get(f)?.area === area)), [m, area]);
  const { drawn, edges, columns } = useMemo(() => {
    const drawn = all.filter((b) => b.fields.length);
    const edges = tiesOf(drawn);
    return { drawn, edges, columns: layers(drawn, edges) };
  }, [all]);
  const values = all.filter((b) => !b.fields.length);
  return (
    <>
      <Titled title={t("Data")}>
        <Lead>
          {t("What the product knows, and what ties one thing to another. No database is named: each application stores it its own way.")}
        </Lead>
        <DataTabs here="data" />
        {areas.length > 1 && (
          <Group label={t("Area")} shown>
            <Button look="chip" on={!area} onClick={() => setArea(null)}>
              {t("All")}
            </Button>
            {areas.map((a) => (
              <Button key={a.name} look="chip" on={area === a.name} onClick={() => setArea(a.name)}>
                <Spec>{m.areaWords(a)[0]}</Spec>
              </Button>
            ))}
          </Group>
        )}
      </Titled>
      {drawn.length > 0 && (
        <Linked
          edges={edges}
          className={cx(
            css({
              gap: "clamp(96px, 10vw, 170px)",
              "@container main (max-width: 860px)": { gridTemplateColumns: "minmax(0, 1fr)!", gap: "5" },
            }),
            columns.length > 3 && css({ gap: "clamp(72px, 7vw, 130px)" }),
          )}
          style={{ gridTemplateColumns: `repeat(${Math.max(2, columns.length)}, minmax(0, 1fr))` }}
        >
          {(bind) =>
            columns.map((ids, i) => (
              <div key={i} className={css({ display: "grid", gap: "5", alignContent: "start", minWidth: "0" })}>
                {ids.map((b) => (
                  <DataBox key={b.id} b={b} bound={bind(b.id)} />
                ))}
              </div>
            ))
          }
        </Linked>
      )}
      {values.length > 0 && (
        <Part sign="list" title={t("Values used everywhere the same")} n={values.length}>
          <Cards>
            {values.map((b) => (
              <CardLink key={b.id} href={m.href(b.id)}>
                <Head b={b} />
                {b.shape && <span className={css({ color: "text-soft" })}>{inOneLine(b.shape)}</span>}
                <span className={css({ display: "flex", flexWrap: "wrap", gap: "1" })}>
                  {valuesOf(b).map((v) => (
                    <code key={v.name} className={css({ py: "tight", px: "2", borderRadius: "sm", bg: "surface-sunken" })}>
                      {v.name}
                    </code>
                  ))}
                </span>
              </CardLink>
            ))}
          </Cards>
        </Part>
      )}
      {!all.length && <None>{t("No data says what it is made of yet.")}</None>}
    </>
  );
}
const Head = ({ b, children }: { b: Brick; children?: ReactNode }) => (
  <span className={css({ display: "flex", alignItems: "center", gap: "3" })}>
    <Mark b={b} />
    <H3 lang="" className={css({ flex: "1", minWidth: "0" })}>
      <Prose>{useProject().title(b.id)}</Prose>
    </H3>
    <BrickFresh id={b.id} />
    {children}
  </span>
);

/** Every contract, with who stands on each side. */
export function ContractsScreen() {
  const m = useProject();
  const all = contractsOf(m);
  const { n, only, kept } = useFresh(all, (b) => m.data.fresh.bricks[b.id]?.at);
  return (
    <>
      <Titled title={t("Contracts")}>
        <Lead>{t("What two applications agree to send each other. Written first, then built on both sides, with any technology.")}</Lead>
        <DataTabs here="contracts" />
        <FreshOnly n={n} only={only} />
      </Titled>
      <Circles all={m.data.circles.filter((c) => c.apps)} />
      <Cards className={css({ gridTemplateColumns: "repeat(auto-fill, minmax(min(420px, 100%), 1fr))" })}>
        {kept.map((b) => {
          const examples = b.facts.filter((f) => f.view === "Criteria");
          const tested = examples.filter(isTested).length;
          const why = b.facts.find((f) => f.view === "Why");
          return (
            <CardLink key={b.id} href={m.href(b.id)} data-contract={b.id}>
              <Head b={b} />
              {why && (
                <Soft lang="">
                  <Prose>{m.summed(b, why)?.text ?? why.text}</Prose>
                </Soft>
              )}
              <Row>
                {b.called.length > 0 && (
                  <>
                    <Apps all={b.called} />
                    <Icon name="chevron-right" />
                  </>
                )}
                <Apps all={b.provided} />
              </Row>
              <Row>
                <Tag icon={b.effect === "reads" ? "eye" : "pencil"}>{b.effect === "reads" ? t("Only reads") : t("Changes something")}</Tag>
                {tested < examples.length ? (
                  <Tag tone="waits" icon="triangle-alert">
                    {t("{n} of {all} with a test", { n: tested, all: plural(examples.length, "example") })}
                  </Tag>
                ) : (
                  <Tag tone="done" icon="circle-check">
                    {t("Every example has its test")}
                  </Tag>
                )}
              </Row>
            </CardLink>
          );
        })}
      </Cards>
      {!all.length && (
        <None>{t("No contract is written yet. One says what two applications send each other, and why it may be refused.")}</None>
      )}
      {all.length > 0 && (
        <Stack>
          <BuiltWith />
        </Stack>
      )}
    </>
  );
}
