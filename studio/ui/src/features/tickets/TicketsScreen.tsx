import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { Heading } from "~/features/Heading";
import { cx } from "~/lib/cx";
import { language, plural, rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { ticketQueries } from "~/lib/queries";
import { createStore, useStore } from "~/lib/store";
import { reason } from "~/lib/told";
import type { Board, Brick, Ticket } from "~/lib/types";
import { Card, CardLink } from "~/ui/Card";
import { Button, decideBox, Group } from "~/ui/controls";
import { Cards, Part, Row, Stack } from "~/ui/layout";
import { outside } from "~/ui/links";
import { Missing } from "~/ui/Missing";
import { Tag } from "~/ui/Tag";
import { H1, H2, H3, None, Soft, Spec } from "~/ui/text";

type Shown = "board" | "sprints";
const chosen = createStore<{ shown: Shown | null; finished: boolean }>({ shown: null, finished: false });

/** The tracker's own colour. By night it is a tint, and the text takes the hue, light enough to read. */
const tint = css({
  "--lit": "oklch(from var(--label) max(l, .8) min(c, .13) h)",
  borderColor: "light-dark(color-mix(in oklab, var(--label) 80%, var(--text)), color-mix(in oklab, var(--lit) 45%, var(--surface)))",
  bg: "light-dark(var(--label), color-mix(in oklab, var(--label) 22%, var(--surface)))",
  color: "light-dark(var(--text), var(--lit))",
  fontWeight: "strong",
});
const deep = css({ color: "light-dark(var(--surface), var(--lit))" });
const light = (hex: string) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const Label = ({ name, colour }: { name: string; colour?: string }) =>
  colour ? (
    <Tag data-label="" className={cx(tint, light(colour) < 0.19 && deep)} style={{ "--label": `#${colour}` } as React.CSSProperties}>
      {name}
    </Tag>
  ) : (
    <Tag>{name}</Tag>
  );

function TicketCard({ x, where, board }: { x: Ticket; where?: string | null; board: Board }) {
  const body = (
    <>
      <H3>{x.title}</H3>
      <small>{[x.number ? `#${x.number}` : t("Draft"), where].filter(Boolean).join(" · ")}</small>
      {x.labels.length > 0 && (
        <Row>
          {x.labels.map((l) => (
            <Label key={l} name={l} colour={board.colours?.[l]} />
          ))}
        </Row>
      )}
    </>
  );
  return x.url ? (
    <CardLink lang="" data-ticket="" {...outside(x.url)}>
      {body}
    </CardLink>
  ) : (
    <Card lang="" data-ticket="">
      {body}
    </Card>
  );
}

type Lane = { name: string; all: Ticket[]; where: (x: Ticket) => string | null | undefined };
/** The nearest date first; a sprint without a date after them, and tickets without a sprint last. */
function bySprint(board: Board): Lane[] {
  const sprints = Map.groupBy(
    board.columns.flatMap((c) => c.tickets.map((x) => ({ ...x, status: c.name }))),
    (x) => x.milestone ?? "",
  );
  const due = (list: Ticket[]) => list.find((x) => x.due)?.due ?? "9999";
  return [...sprints]
    .sort(([a, x], [b, y]) => Number(!a) - Number(!b) || due(x).localeCompare(due(y)) || a.localeCompare(b, undefined, { numeric: true }))
    .map(([name, all]) => ({ name: name || t("No sprint"), all, where: (x) => x.status }));
}
const Lanes = ({ lanes, board }: { lanes: Lane[]; board: Board }) => (
  <div
    data-lanes=""
    tabIndex={0}
    role="group"
    aria-label={t("Tickets")}
    className={css({
      display: "grid",
      gridAutoFlow: { base: "row", md: "column" },
      gridAutoColumns: { base: "auto", md: "minmax(240px, 1fr)" },
      gridTemplateColumns: { base: "minmax(0, 1fr)", md: "none" },
      gap: "4",
      alignItems: "start",
      overflowX: "auto",
      pb: "3",
    })}
  >
    {lanes.map((l) => (
      <Stack key={l.name}>
        <H2 lang="" className={css({ pb: "2", borderBottom: "3px solid", borderBottomColor: "text", fontSize: "md" })}>
          {l.name} <span className={css({ color: "text-soft" })}>({l.all.length})</span>
        </H2>
        {l.all.length ? (
          l.all.map((x, i) => <TicketCard key={x.url ?? i} x={x} where={l.where(x)} board={board} />)
        ) : (
          <Soft>{t("None.")}</Soft>
        )}
      </Stack>
    ))}
  </div>
);
const Apart = ({ sign, title, all, board }: { sign: string; title: string; all: Ticket[]; board: Board }) =>
  all.length > 0 && (
    <Part sign={sign} title={title} n={all.length}>
      <Cards>
        {all.map((x, i) => (
          <TicketCard key={x.url ?? i} x={x} where={x.status} board={board} />
        ))}
      </Cards>
    </Part>
  );

/** Those that name one brick, wherever they stand. */
const naming = (b: Brick, board: Board) =>
  [
    ...board.columns.flatMap((c) => c.tickets.map((x) => ({ ...x, status: c.name }))),
    ...board.closed.map((x) => ({ ...x, status: t("Closed without being finished") })),
    ...board.discussions.map((x) => ({ ...x, status: t("Discussion") })),
  ].filter((x) => x.bricks.includes(b.id));

export function TicketsScreen({ id }: { id: string }) {
  const m = useProject();
  const b = m.bricks.get(id);
  const { shown: picked, finished } = useStore(chosen);
  const {
    data: board,
    error,
    isFetching,
    refetch,
    dataUpdatedAt,
  } = useQuery({ ...ticketQueries.list(finished), placeholderData: (before) => before });
  if (id && !b) return <Missing id={id} />;
  const shown = picked ?? m.data.tickets?.shown ?? "board";
  const pick = (v: Shown) => () => chosen.set((now) => ({ ...now, shown: v }));
  const told: ReactNode[] = board
    ? [
        t("Read at {time}.", {
          time: new Date(dataUpdatedAt || Date.now()).toLocaleTimeString(language(), { hour: "2-digit", minute: "2-digit" }),
        }),
        !finished && t("Finished tickets are left out."),
        t("Nothing can be changed from here."),
      ]
    : [];
  return (
    <>
      {b ? <Heading b={b} here="Tickets" /> : <H1>{t("Tickets")}</H1>}
      <Stack>
        {error && !isFetching && (
          <div className={decideBox} role="alert">
            <H2>{t("The tickets could not be read")}</H2>
            <p>{reason(error)}</p>
            {board && <Soft>{t("What follows is from the last time.")}</Soft>}
          </div>
        )}
        {isFetching && <Soft role="status">{t("Reading the tickets…")}</Soft>}
        {board && <Soft>{told.filter(Boolean).join(" ")}</Soft>}
        {board && board.read < board.total && (
          <p>
            {t("Only {read} of {all} are shown: the tracker holds more than one reading brings.", {
              read: board.read,
              all: plural(board.total, "ticket"),
            })}
          </p>
        )}
        <Group label={t("Tickets")}>
          {board && !b && (
            <>
              <Button icon="table" on={shown === "board"} onClick={pick("board")}>
                {t("By column")}
              </Button>
              <Button icon="calendar" on={shown === "sprints"} onClick={pick("sprints")}>
                {t("By sprint")}
              </Button>
            </>
          )}
          <Button icon="refresh-cw" disabled={isFetching} onClick={() => refetch()}>
            {t("Read again")}
          </Button>
          {board && (
            <Button
              icon={finished ? "eye" : "eye-off"}
              on={finished}
              onClick={() => chosen.set((now) => ({ ...now, finished: !finished }))}
            >
              {t("With finished ones")}
            </Button>
          )}
        </Group>
      </Stack>
      {board && b && <Named b={b} board={board} />}
      {board && !b && (
        <Lanes
          board={board}
          lanes={
            shown === "sprints" ? bySprint(board) : board.columns.map((c) => ({ name: c.name, all: c.tickets, where: (x) => x.milestone }))
          }
        />
      )}
      {board && !b && (
        <>
          <Apart sign="ban" title={t("Closed without being finished")} all={board.closed} board={board} />
          <Apart sign="send" title={t("Discussions")} all={board.discussions} board={board} />
        </>
      )}
    </>
  );
}
function Named({ b, board }: { b: Brick; board: Board }) {
  const all = naming(b, board);
  return all.length ? (
    <Cards>
      {all.map((x, i) => (
        <TicketCard key={x.url ?? i} x={x} where={[x.status, x.milestone].filter(Boolean).join(" · ")} board={board} />
      ))}
    </Cards>
  ) : (
    <None>
      <Spec>{rich("No ticket names it. One that writes {name} in its text shows here.", { name: <code>{b.id}</code> })}</Spec>
    </None>
  );
}
