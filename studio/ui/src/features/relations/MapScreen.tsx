import { useMemo } from "react";
import { css } from "styled-system/css";
import { column, type Edge, Linked, node } from "~/features/Linked";
import { cx } from "~/lib/cx";
import { t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import type { Kind } from "~/lib/types";
import { Lead, Titled } from "~/ui/layout";
import { KindSymbol, kindWord, Mark, SaidKind } from "~/ui/Marks";
import { H2, Prose, Spec } from "~/ui/text";
import { RelationTabs } from "./RelationsScreen";

const COLUMNS: Kind[][] = [["constraint"], ["contract", "data", "mechanism"], ["feature"]];

/** Moves each brick near what it is tied to, so that fewer lines cross. */
function arranged(columns: string[][], edges: Edge[]) {
  const place = new Map<string, number>();
  const settle = () => {
    for (const c of columns) for (const [i, id] of c.entries()) place.set(id, i / Math.max(1, c.length - 1));
  };
  settle();
  for (let round = 0; round < 8; round++)
    for (const column of columns) {
      const pull = new Map(
        column.map((id) => {
          const tied = edges.flatMap((e) => (e.from === id ? [e.to] : e.to === id ? [e.from] : [])).map((x) => place.get(x) ?? 0);
          return [id, tied.length ? tied.reduce((x, y) => x + y) / tied.length : place.get(id)!];
        }),
      );
      column.sort((x, y) => pull.get(x)! - pull.get(y)!);
      settle();
    }
  return columns;
}
function wholeOf(m: Model) {
  const edges: Edge[] = m.data.bricks.flatMap((b) => m.uses(b).map((u) => ({ from: u.id, to: b.id })));
  return {
    edges,
    columns: arranged(
      COLUMNS.map((kinds) => m.data.bricks.filter((b) => kinds.includes(b.kind)).map((b) => b.id)),
      edges,
    ),
  };
}

export function MapScreen() {
  const m = useProject();
  const { edges, columns } = useMemo(() => wholeOf(m), [m]);
  return (
    <>
      <Titled title={t("What the specs are made of")}>
        <Lead>
          {t(
            "Each feature is assembled from shared bricks: constraints, contracts, data and mechanisms. Point at one to see everything it is tied to, open it to read it.",
          )}
        </Lead>
        <RelationTabs here="map" />
      </Titled>
      <Linked
        edges={edges}
        quiet
        className={css({
          gridAutoFlow: "column",
          gridAutoColumns: "minmax(0, 1fr)",
          gap: "clamp(56px, 8vw, 150px)",
          "@container main (max-width: 860px)": { gridAutoFlow: "row", gap: "6" },
        })}
      >
        {(bind) =>
          columns.map(
            (ids, i) =>
              ids.length > 0 && (
                <section key={i} className={cx(column, css({ gap: "2" }))}>
                  {COLUMNS[i]!.filter((k) => ids.some((id) => m.bricks.get(id)?.kind === k)).map((k) => (
                    <div key={k} className={css({ display: "grid", gap: "2", "& + &": { mt: "5" } })}>
                      <H2
                        className={css({
                          display: "flex",
                          alignItems: "center",
                          gap: "2",
                          fontSize: "md",
                          "& small": { color: "text-soft" },
                        })}
                      >
                        <KindSymbol kind={k} />
                        {kindWord(k, 2)}
                        <small>{m.data.bricks.filter((b) => b.kind === k).length}</small>
                      </H2>
                      {ids
                        .filter((id) => m.bricks.get(id)?.kind === k)
                        .map((id) => {
                          const b = m.bricks.get(id)!;
                          return (
                            <a
                              key={id}
                              className={cx(node, css({ minHeight: "10", py: "1", pl: "2", borderColor: "border" }))}
                              href={m.href(id)}
                              {...bind(id)}
                            >
                              <Mark b={b} />
                              <SaidKind kind={b.kind} />
                              <Spec>
                                <Prose>{m.title(id)}</Prose>
                              </Spec>
                            </a>
                          );
                        })}
                    </div>
                  ))}
                </section>
              ),
          )
        }
      </Linked>
    </>
  );
}
