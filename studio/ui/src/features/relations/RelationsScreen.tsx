import { type ReactNode, useMemo } from "react";
import { css } from "styled-system/css";
import { openSearch } from "~/app/Search";
import { openDrawer } from "~/features/brick/drawn";
import { Heading, Tabs } from "~/features/brick/Heading";
import { cx } from "~/lib/cx";
import { plural, rich, t } from "~/lib/language";
import { type Model, once, useProject } from "~/lib/model";
import { hueOf, KINDS } from "~/lib/preferences";
import { flipped, read, useReading } from "~/lib/reading";
import type { Brick, Kind } from "~/lib/types";
import { Button } from "~/ui/controls";
import { band, grow, Row } from "~/ui/layout";
import { AreaTag, KindSymbol, kindWord, Mark, SaidKind } from "~/ui/Marks";
import { Missing } from "~/ui/Missing";
import { H2, H3, Prose, Soft, Spec, Unseen } from "~/ui/text";
import { Advised, Impact } from "./Impact";
import { type Bound, column, type Edge, Linked, node } from "./Linked";

export const RelationTabs = ({ here }: { here: "one" | "map" }) => (
  <Tabs
    all={[
      { name: "Around one brick", icon: "share-2", href: "#/relations", here: here === "one" },
      { name: "Everything at once", icon: "waypoints", href: "#/map", here: here === "map" },
    ]}
  />
);

/** The centre when none is named: the last brick read, else the feature that shares the most. */
const central = (m: Model, seen: string | null) =>
  m.bricks.get(seen ?? "") ?? [...m.features].sort((a, b) => m.sharing(b).size - m.sharing(a).size)[0];

/** One brick in the centre: what it is made of on one side, what it reaches on the other, and the lines between. */
function around(m: Model, b: Brick, off: Set<Kind>) {
  const isFeature = b.kind === "feature";
  const all = once(m.included(b));
  const made = all.filter((x) => !off.has(x.b.kind));
  const reached = isFeature ? m.sharing(b) : new Map(m.reached(b).map((f) => [f, [b.id]]));
  const seen = [...reached]
    .map(([f, by]) => ({ f: m.bricks.get(f)!, by: by.filter((x) => x === b.id || made.some((s) => s.b.id === x)) }))
    .filter((x) => x.by.length)
    .sort((x, y) => y.by.length - x.by.length);
  const direct = (f: Brick, x: string) => f.uses.some((u) => u.id === x);
  const edges: Edge[] = [
    ...made.map((x) => ({ from: isFeature ? b.id : x.b.id, to: isFeature ? x.b.id : b.id, far: Boolean(x.via) })),
    ...seen.flatMap(({ f, by }) => by.map((x) => ({ from: x, to: f.id, far: !direct(f, x) }))),
  ];
  const loose = isFeature ? seen.filter((x) => m.onlyConstraints(reached.get(x.f.id)!)) : [];
  return { isFeature, all, made, reached, seen, edges, loose, close: seen.filter((x) => !loose.includes(x)), direct };
}
type Tied = ReturnType<typeof around>["seen"];

const family = css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "2" });
const Column = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className={column}>
    <H2 className={css({ fontSize: "md" })}>{title}</H2>
    {children}
  </div>
);
const Stroke = ({ far, children }: { far?: boolean; children: ReactNode }) => (
  <span className={css({ display: "flex", alignItems: "center", gap: "3", "@container main (max-width: 860px)": { display: "none" } })}>
    <span
      className={cx(
        css({ width: "10", borderTop: "2px solid", borderTopColor: "border-strong" }),
        far && css({ borderTopStyle: "dashed" }),
      )}
    />
    {children}
  </span>
);
const Node = ({ b, bound, children }: { b: Brick; bound: Bound; children: ReactNode }) => (
  <button type="button" className={node} aria-haspopup="dialog" onClick={() => openDrawer(b.id)} {...bound}>
    <Mark b={b} size="big" />
    <span className={grow}>
      <SaidKind kind={b.kind} />
      <Named id={b.id} />
      <small>{children}</small>
    </span>
  </button>
);
const Named = ({ id }: { id: string }) => (
  <Spec>
    <Prose>{useProject().title(id)}</Prose>
  </Spec>
);
const here = css({
  p: "4",
  border: "2px solid",
  borderColor: "accent",
  bg: "accent-surface",
  fontFamily: "display",
  fontWeight: "strong",
  fontSize: "md",
  cursor: "default",
  "& small": { mt: "2", fontFamily: "body", fontWeight: "body" },
});
const GRID = [
  css({ gridTemplateColumns: "minmax(0, 480px)" }),
  css({ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.4fr)" }),
  css({ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }),
];

export function RelationsScreen({ id }: { id: string }) {
  const m = useProject();
  const { kindsOff, seen } = useReading();
  const b = id ? m.bricks.get(id) : central(m, seen);
  return b ? <Relations key={b.id} b={b} off={kindsOff} chosen={Boolean(id)} /> : <Missing id={id} />;
}

function Relations({ b, off, chosen }: { b: Brick; off: Set<Kind>; chosen: boolean }) {
  const m = useProject();
  const at = useMemo(() => around(m, b, off), [m, b, off]);
  const { isFeature, all, made, reached, edges } = at;
  const touched = (isFeature ? at.close.map((x) => x.f.id) : [...reached.keys()]).flatMap((x) => m.bricks.get(x) ?? []);
  const rounds = m.data.circles.filter((c) => !c.apps);
  const closes = (e: Edge) =>
    rounds.some(({ through }) =>
      through.some((x, i) => {
        const next = through[(i + 1) % through.length];
        return (x === e.from && next === e.to) || (x === e.to && next === e.from);
      }),
    );

  const madeOf = (bind: (id: string) => Bound) =>
    all.length > 0 && (
      <Column title={t("What it needs")}>
        {KINDS.map((kind) => [kind, made.filter((x) => x.b.kind === kind)] as const)
          .filter(([, l]) => l.length)
          .map(([kind, l]) => (
            <div key={kind} className={family}>
              <H3 className={band({ size: "slim" })} data-hue={hueOf(kind)}>
                {kindWord(kind, l.length)}
                <span>{l.length}</span>
              </H3>
              {l.map((x) => {
                const others = m.reached(x.b).filter((f) => f !== b.id).length;
                return (
                  <Node key={x.b.id} b={x.b} bound={bind(x.b.id)}>
                    {x.via && <>{rich("Brought by {name}", { name: <Spec>{m.title(x.via)}</Spec> })}. </>}
                    {others ? t("Also in {features}", { features: plural(others, "other feature") }) : t("Only here")}
                  </Node>
                );
              })}
            </div>
          ))}
      </Column>
    );
  const inCommon = (by: string[]) =>
    rich("In common: {names}", {
      names:
        by.length === 1 ? (
          <Named id={by[0]!} />
        ) : (
          by.map((x) => (
            <span
              key={x}
              title={m.title(x)}
              className={css({ display: "inline-block", mt: "1", ml: "1", verticalAlign: "middle", position: "relative" })}
            >
              <Mark b={m.bricks.get(x)!} />
              <Unseen>
                <Named id={x} />.{" "}
              </Unseen>
            </span>
          ))
        ),
    });
  const byArea = (list: Tied, bind: (id: string) => Bound) => {
    const rank = (x: string) => m.data.areas.findIndex((a) => a.name === x) + 1 || 99;
    return [...new Set(list.map((x) => x.f.area ?? ""))]
      .sort((x, y) => rank(x) - rank(y))
      .map((name) => (
        <div key={name} className={family}>
          <H3>{name ? <AreaTag area={m.area(name)} /> : t("Without an area")}</H3>
          {list
            .filter((x) => (x.f.area ?? "") === name)
            .map(({ f, by }) => (
              <Node key={f.id} b={f} bound={bind(f.id)}>
                {isFeature ? inCommon(by) : at.direct(f, b.id) ? t("Includes it directly") : t("Through another brick")}
              </Node>
            ))}
        </div>
      ));
  };

  return (
    <>
      {!chosen && <RelationTabs here="one" />}
      <Heading b={b} here="Relations" />
      <Row>
        <Button icon="search" onClick={() => openSearch("#/relations/")}>
          {t("Put another brick in the centre")}
        </Button>
        {all.length > 0 && <b>{t("Show")}</b>}
        {KINDS.filter((k) => all.some((x) => x.b.kind === k)).map((k) => (
          <Button
            key={k}
            look="chip"
            on={!off.has(k)}
            icon={off.has(k) ? "eye-off" : "eye"}
            onClick={() => read({ kindsOff: flipped(off, k) })}
          >
            <KindSymbol kind={k} />
            {kindWord(k, 2)}
            <small>{all.filter((x) => x.b.kind === k).length}</small>
          </Button>
        ))}
      </Row>
      <H2>{rich("If I change “{name}”", { name: <Named id={b.id} /> })}</H2>
      <Impact b={b} reached={touched} />
      <Row className={css({ color: "text-soft", columnGap: "6" })}>
        <Stroke>{t("includes directly")}</Stroke>
        <Stroke far>{t("through another brick")}</Stroke>
      </Row>
      <Linked
        edges={edges.map((e) => ({ ...e, round: closes(e) }))}
        className={cx(
          GRID[Number(all.length > 0) + Number(reached.size > 0)],
          css({
            gap: "clamp(56px, 8vw, 150px)",
            "@container main (max-width: 860px)": { gridTemplateColumns: "minmax(0, 1fr)", gap: "6" },
          }),
        )}
      >
        {(bind) => (
          <>
            {!isFeature && madeOf(bind)}
            <Column title={t("What I change")}>
              <div className={cx(node, here)} {...bind(b.id)}>
                <Mark b={b} size="big" />
                <span className={grow}>
                  <SaidKind kind={b.kind} />
                  <Named id={b.id} />
                  <small>{b.area ? <AreaTag area={m.area(b.area)} /> : kindWord(b.kind)}</small>
                </span>
              </div>
            </Column>
            {isFeature && madeOf(bind)}
            {reached.size > 0 && (
              <Column title={isFeature ? t("Features sharing these bricks") : t("What depends on it")}>
                {byArea(at.close, bind)}
                {at.loose.length > 0 && (
                  <div className={family} data-loose="">
                    <H3>{t("Only the same constraint")}</H3>
                    <Soft>{t("These features follow a common constraint. Nothing else ties them.")}</Soft>
                  </div>
                )}
                {byArea(at.loose, bind)}
              </Column>
            )}
          </>
        )}
      </Linked>
      <Advised b={b} reached={touched} />
    </>
  );
}
