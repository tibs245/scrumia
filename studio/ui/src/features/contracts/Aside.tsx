import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { isHere, tabAt } from "~/features/project/offers";
import { plural, rich, t } from "~/lib/language";
import { type Model, namedBy, useProject } from "~/lib/model";
import { useWriteContracts } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Brick } from "~/lib/types";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Panel, Row } from "~/ui/layout";
import { BrickLinks } from "~/ui/links";
import { PaleTag } from "~/ui/Marks";
import { DecisionLinks, ProposalLinks } from "~/ui/Standing";
import { H3, Soft } from "~/ui/text";

/** An app has no colour of its own: its place in the project gives one, the same on every screen. */
const HUES = ["slate", "violet", "pink", "green", "teal"];
export function AppTag({ name }: { name: string }) {
  const at = useProject()
    .data.folders.filter((f) => f.name)
    .findIndex((f) => f.name === name);
  return (
    <PaleTag hue={HUES[Math.max(0, at) % HUES.length]!} icon="app-window">
      {name}
    </PaleTag>
  );
}
export const Apps = ({ all }: { all: string[] }) => (
  <Row className={css({ rowGap: "2", columnGap: "2" })}>
    {all.map((a) => (
      <AppTag key={a} name={a} />
    ))}
  </Row>
);

const Told = ({ icon, title, children }: { icon: string; title: string; children: ReactNode }) => (
  <div className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "2", "& + &": { mt: "2" } })}>
    <H3 className={css({ display: "flex", alignItems: "center", gap: "2" })}>
      <Icon name={icon} />
      {title}
    </H3>
    {children}
  </div>
);

const SPECS = "scrumia-specs";
const FORMS: Record<string, [name: string, file: string]> = { openapi: ["REST", "OpenAPI"], graphql: ["GraphQL", "GraphQL"] };
/** What this project builds its contracts with: a setting of it, and never a line of the contract. */
export const formOf = (m: Model) => {
  const said = m.data.folders.flatMap((f) => f.modules.filter((x) => x.module === SPECS)).find((x) => x.values.contracts != null);
  const form = String(said?.values.contracts ?? "");
  return FORMS[form] ? form : null;
};
export function BuiltWith() {
  const m = useProject();
  const form = formOf(m);
  const [name, file] = form ? FORMS[form]! : [];
  const write = useWriteContracts({ onSuccess: (done) => done && say(t("The file is written.")), onError: failed });
  return (
    <Told icon="hammer" title={t("Built here with")}>
      {name ? <p>{name}</p> : <p>{t("Not chosen yet")}</p>}
      <Soft small>{t("This is a choice of the project, not of the contract: with another one, the contract stays the same.")}</Soft>
      <Row>
        {form && live && (
          <Button icon="download" disabled={write.isPending} onClick={() => write.mutate({ form })}>
            {t("Create the {name} file", { name: file! })}
          </Button>
        )}
        <a href={tabAt(isHere(m, SPECS) ? "installed" : "browse", SPECS)}>{form ? t("Change this choice") : t("Choose it")}</a>
      </Row>
    </Told>
  );
}

/** Who stands on each side of a contract. */
export function ContractAside({ b }: { b: Brick }) {
  const m = useProject();
  const features = m.reached(b);
  return (
    <Panel>
      <Told icon="server" title={t("Provided by")}>
        {b.provided.length ? <Apps all={b.provided} /> : <Soft>{t("Nobody says so yet.")}</Soft>}
        <p>
          {b.effect === "reads"
            ? t("It only reads: asking twice changes nothing.")
            : t("It changes something: asking twice does it twice.")}
        </p>
      </Told>
      <Told icon="app-window" title={t("Called by")}>
        {b.called.length ? <Apps all={b.called} /> : <Soft>{t("No application yet.")}</Soft>}
        {features.length > 0 && <BrickLinks ids={features} />}
      </Told>
      <BuiltWith />
      <Around b={b} />
    </Panel>
  );
}

/** Where a kind of data is found: what carries it, and what it is tied to. */
export function DataAside({ b }: { b: Brick }) {
  const m = useProject();
  const contracts = m.contracts(b).map((c) => c.id);
  const features = m.reached(b);
  const holds = b.fields.flatMap((f) => namedBy(f) ?? []);
  const heldBy = m.data.bricks.filter((x) => x.kind === "data" && x.fields.some((f) => namedBy(f) === b.id)).map((x) => x.id);
  const lists: [icon: string, title: string, ids: string[]][] = [
    ["arrow-left-right", t("In these contracts"), contracts],
    ["package", t("In these features"), features],
    ["database", t("It holds"), [...new Set(holds)]],
    ["database", t("It is held by"), heldBy],
  ];
  return (
    <Panel>
      {lists
        .filter(([, , ids]) => ids.length)
        .map(([icon, title, ids]) => (
          <Told key={title} icon={icon} title={title}>
            <BrickLinks ids={ids} />
          </Told>
        ))}
      <p>
        <a href="#/data">{t("See it among the others")}</a>
      </p>
      <Around b={b} />
    </Panel>
  );
}
const Around = ({ b }: { b: Brick }) => (
  <>
    {b.decisions.length > 0 && (
      <Told icon="scale" title={t("Decisions behind it")}>
        <DecisionLinks of={b} />
      </Told>
    )}
    {b.proposals.length > 0 && (
      <Told icon="lightbulb" title={t("Thought of, not approved")}>
        <ProposalLinks of={b} />
      </Told>
    )}
  </>
);

const ties = (m: Model, through: string[]) =>
  m.data.bricks.filter((b) => b.called.some((f) => through.includes(f) && b.provided.some((to) => to !== f && through.includes(to))))
    .length;
/** Two applications that each wait for the other. Said wherever one of its contracts is read. */
export const Circles = ({ all }: { all: Model["data"]["circles"] }) => {
  const m = useProject();
  return all.map((c) => {
    const round = [...c.through, c.through[0]!];
    return (
      <div
        key={round.join(" ")}
        className={css({
          display: "grid",
          gap: "3",
          p: "5",
          border: "2px dashed",
          borderColor: "var(--hue)",
          borderRadius: "md",
          bg: "color-mix(in oklab, var(--hue) 6%, var(--surface))",
        })}
        data-hue="red"
        data-circle={c.through.join(" ")}
      >
        <H3 className={css({ display: "flex", alignItems: "center", gap: "2" })}>
          <Icon name="repeat" />
          {c.apps ? t("These applications go round in a circle") : t("These parts go round in a circle")}
        </H3>
        <Row>
          {round.map((x, i) => (
            <span key={i} className={css({ display: "inline-flex", alignItems: "center", gap: "3" })}>
              {i > 0 && <Icon name="chevron-right" className={css({ color: "var(--hue)" })} />}
              {c.apps ? <AppTag name={x} /> : <span lang="">{m.title(x)}</span>}
            </span>
          ))}
        </Row>
        <p>
          {c.apps
            ? rich("{first} calls {second}, and ends up being called back. When one stops, the others stop too. {how}", {
                first: <b>{c.through[0]}</b>,
                second: <b>{c.through[1]}</b>,
                how: t("To undo it, one of them can leave what the other needs in a data of its own, instead of being asked."),
              })
            : t("Each one needs the next: none can be changed alone. To undo it, move what they share into a part of its own.")}
        </p>
        {c.apps && <Soft small>{plural(ties(m, c.through), "contract ties them", "contracts tie them")}</Soft>}
      </div>
    );
  });
};
