import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { Sentence, ToRead } from "~/features/brick/Rule";
import { cx } from "~/lib/cx";
import { t, worded } from "~/lib/language";
import { useProject } from "~/lib/model";
import type { Brick, Fact, View } from "~/lib/types";
import { FreshMark } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { Part, Row, Stack, surface } from "~/ui/layout";
import { VIEW_ICON } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Id, Prose, Soft } from "~/ui/text";
import { Flags, ShapeShown } from "./types";

const rows = cx(
  surface,
  css({ containerType: "inline-size", containerName: "rows", "& > * + *": { borderTop: "1px solid", borderTopColor: "border" } }),
);
const line = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1.8fr)",
  columnGap: "4",
  rowGap: "2",
  py: "3",
  px: "4",
  alignItems: "start",
  "@container rows (max-width: 620px)": { gridTemplateColumns: "minmax(0, 1fr)" },
});
const paired = css({ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 3.3fr)" });

/** What the project wrote of one line, in the language read when somebody summed it up. */
function Told({ b, f }: { b: Brick; f: Fact }) {
  const short = useProject().summed(b, f);
  return (
    <span lang="">
      <Prose>{short?.facts.length === 1 ? short.text : f.text}</Prose> <ToRead old={short?.old} />
    </span>
  );
}
const Name = ({ b, f, children }: { b: Brick; f: Fact; children?: ReactNode }) => (
  <span className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2" })}>
    <b lang="">{worded(f.name)}</b>
    {children}
    <FreshMark at={useProject().data.fresh.bricks[b.id]?.facts[f.name]} />
  </span>
);

const of = (b: Brick, view: View) => b.facts.filter((f) => f.view === view);

export function Fields({ b, view }: { b: Brick; view: "Fields" | "Sends" | "Receives" }) {
  return (
    <div className={rows} data-fields={view}>
      {of(b, view).map((f) => {
        const typed = b.fields.find((x) => x.name === f.name);
        return (
          <div key={f.name} className={line} data-field={f.name}>
            <Name b={b} f={f}>
              {typed && <Flags f={typed} />}
            </Name>
            {typed ? <ShapeShown of={typed} /> : <Tag tone="waits">{t("No type yet")}</Tag>}
            <Told b={b} f={f} />
          </div>
        );
      })}
    </div>
  );
}
/** A name and what it stands for: the values of a choice, the reasons of a refusal. */
export const Meanings = ({ b, view, says }: { b: Brick; view: "Values" | "Refusals"; says?: (f: Fact) => ReactNode }) => (
  <div className={rows} data-meanings={view}>
    {of(b, view).map((f) => (
      <div key={f.name} className={cx(line, paired)}>
        <span className={css({ display: "grid", gap: "1", justifyItems: "start" })}>
          <Name b={b} f={f} />
          <code>{f.name}</code>
        </span>
        <span className={css({ display: "grid", gap: "2", justifyItems: "start" })}>
          <Told b={b} f={f} />
          {says?.(f)}
        </span>
      </div>
    ))}
  </div>
);

export const isTested = (f: Fact) => / Test: (?!none)/.test(f.text);
function Example({ b, f }: { b: Brick; f: Fact }) {
  return (
    <article
      className={cx(surface, css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3", py: "4", px: "5" }))}
      data-example={f.name}
    >
      <Row className={css({ justifyContent: "space-between" })}>
        <Name b={b} f={f} />
        {isTested(f) ? (
          <Tag tone="done" icon="circle-check">
            {t("Has its test")}
          </Tag>
        ) : (
          <Tag tone="waits" icon="triangle-alert">
            {t("No automated test yet")}
          </Tag>
        )}
      </Row>
      <Sentence f={f} />
      <Id>{`${b.id}.${f.name}`}</Id>
    </article>
  );
}

const WAYS: { view: "Sends" | "Receives"; name: () => string }[] = [
  { view: "Sends", name: () => t("What is sent") },
  { view: "Receives", name: () => t("What comes back") },
];

/** A contract read as both sides build from it: what goes, what comes back, why it may be refused, and examples. */
export function ContractForm({ b }: { b: Brick }) {
  const examples = of(b, "Criteria");
  const refusals = of(b, "Refusals");
  const shown = (r: Fact) => examples.some((x) => x.text.includes(`\`${r.name}\``));
  return (
    <Stack gap={6}>
      {WAYS.map(({ view, name }) => {
        const n = of(b, view).length;
        return (
          <Part key={view} sign={VIEW_ICON[view]} title={name()} n={n || undefined}>
            {n ? (
              <Fields b={b} view={view} />
            ) : (
              <Soft>{view === "Sends" ? t("Nothing is sent.") : t("Nothing comes back but a yes.")}</Soft>
            )}
          </Part>
        );
      })}
      {refusals.length > 0 && (
        <Part sign={VIEW_ICON.Refusals} title={t("Why it may be refused")} n={refusals.length}>
          <Meanings
            b={b}
            view="Refusals"
            says={(f) =>
              !shown(f) && (
                <Tag tone="waits" icon="triangle-alert">
                  {t("No example shows it")}
                </Tag>
              )
            }
          />
        </Part>
      )}
      <Part
        sign="flask-conical"
        title={t("Examples")}
        n={examples.length}
        says={t("They explain the contract, and each one becomes a test.")}
      >
        <Stack>
          {examples.map((f) => (
            <Example key={f.name} b={b} f={f} />
          ))}
        </Stack>
      </Part>
    </Stack>
  );
}

/** A kind of data: its fields, its exact values, or the one value it is. */
export function DataForm({ b }: { b: Brick }) {
  const [fields, values] = [of(b, "Fields").length, of(b, "Values").length];
  return (
    <Stack gap={6}>
      {fields > 0 && (
        <Part
          sign={VIEW_ICON.Fields}
          title={t("What it holds")}
          n={fields}
          says={t("Everything has to be there, unless it says optional.")}
        >
          <Fields b={b} view="Fields" />
        </Part>
      )}
      {values > 0 && (
        <Part sign={VIEW_ICON.Values} title={t("Its only possible values")} n={values}>
          <Meanings b={b} view="Values" />
        </Part>
      )}
      {b.shape && (
        <Part sign="ruler" title={t("What it is")}>
          <div className={cx(surface, css({ p: "5", fontSize: "md" }))}>
            <ShapeShown of={b.shape} />
          </div>
        </Part>
      )}
    </Stack>
  );
}

/** In the page of something else: the same lines, without their titles taking the room. */
export function FormInside({ b }: { b: Brick }) {
  const some = (view: View) => of(b, view).length > 0;
  return (
    <Stack>
      {WAYS.filter((w) => some(w.view)).map(({ view, name }) => (
        <Stack key={view} gap={2}>
          <b className={css({ display: "flex", alignItems: "center", gap: "2" })}>
            <Icon name={VIEW_ICON[view]} />
            {name()}
          </b>
          <Fields b={b} view={view} />
        </Stack>
      ))}
      {some("Refusals") && (
        <Stack gap={2}>
          <b className={css({ display: "flex", alignItems: "center", gap: "2" })}>
            <Icon name={VIEW_ICON.Refusals} />
            {t("Why it may be refused")}
          </b>
          <Meanings b={b} view="Refusals" />
        </Stack>
      )}
      {some("Fields") && <Fields b={b} view="Fields" />}
      {some("Values") && <Meanings b={b} view="Values" />}
      {b.shape && <ShapeShown of={b.shape} />}
    </Stack>
  );
}
