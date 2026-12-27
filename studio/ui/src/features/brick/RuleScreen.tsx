import { css } from "styled-system/css";
import { PARTS } from "~/features/editedViews";
import { ListMark } from "~/features/Lines";
import { RuleLink } from "~/features/Proof";
import { RuleId, Sentence, ToRead } from "~/features/Rule";
import { plural, t, worded } from "~/lib/language";
import { at as addressOf, isProvable, listOf, type Rule, useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import { live } from "~/lib/window";
import { groupAt } from "~/router";
import { LinkButton } from "~/ui/controls";
import { FreshMark } from "~/ui/Fresh";
import { band, beside, lot, Panel, Part, Row, Stack } from "~/ui/layout";
import { BrickLinks } from "~/ui/links";
import { OriginTag } from "~/ui/Marks";
import { Missing } from "~/ui/Missing";
import { DecisionLinks } from "~/ui/Standing";
import { CASE, LISTS } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { H1, H2, None, Prose, Soft } from "~/ui/text";
import { Belongs } from "./Belongs";
import { Place } from "./Place";
import { Reasons, reasonsOf } from "./Reasons";

const lines = css({ display: "grid", "& > li + li": { borderTop: "1px solid", borderTopColor: "border" }, "& > li": { py: "3", px: "4" } });
const Listed = ({ all }: { all: Rule[] }) => (
  <ul className={`${lot} ${lines}`}>
    {all.map((r) => (
      <li key={addressOf(r)}>
        <RuleLink r={r} />
      </li>
    ))}
  </ul>
);

/** Who follows it: one feature alone, several, or whoever takes the module. */
function Uses({ r }: { r: Rule }) {
  const m = useProject();
  const { b } = r;
  const but = new Set(m.exceptions(addressOf(r)).flatMap((x) => (x.kind === "feature" ? [x.id] : m.reached(x))));
  const all = b.kind === "feature" ? [b.id] : m.reached(b).filter((id) => !but.has(id));
  return (
    <Part sign="share-2" title={t("Where it is followed")} n={all.length}>
      <Row data-uses={all.length}>
        <Tag tone="key">
          {b.kind === "feature"
            ? t("Only here")
            : all.length === 1
              ? t("Shared, followed once")
              : all.length
                ? t("Shared")
                : t("Followed nowhere yet")}
        </Tag>
        {b.kind === "feature" ? (
          <Soft>{t("It belongs to this feature: changing it changes nothing elsewhere.")}</Soft>
        ) : (
          <Soft>
            {t("Written once, in “{name}”. Changing it changes {features}.", {
              name: m.title(b.id),
              features: plural(all.length, "feature"),
            })}
          </Soft>
        )}
      </Row>
      {b.kind !== "feature" && (
        <>
          <BrickLinks ids={all} wide />
          <Stack gap={1}>
            <b>{t("Where it belongs")}</b>
            <Belongs b={b} />
          </Stack>
        </>
      )}
      {but.size > 0 && (
        <Stack gap={2}>
          <b>{t("Another rule takes its place in")}</b>
          <BrickLinks ids={[...but]} wide />
        </Stack>
      )}
    </Part>
  );
}

/** One sentence of the specs, whole: what it says, what proves it or what it proves, and who follows it. */
export function RuleScreen({ at }: { at: string }) {
  const m = useProject();
  const r = m.rule(at);
  if (!r) return <Missing id={at} />;
  const { b, f } = r;
  const checks = f.view === "Criteria";
  const list = listOf(b, f);
  const short = m.summed(b, f);
  const [about, siblings] = [
    checks ? m.proven(r) : m.proofs(r),
    f.group ? b.facts.filter((x) => x.group === f.group && x !== f).map((x) => ({ b, f: x })) : [],
  ];
  const decisions = m.data.decisions.filter((d) => d.about.includes(at));
  return (
    <>
      <div className={band({ size: "page" })} data-hue={hueOf(LISTS[list][3])} data-band="">
        <ListMark list={list} size="huge" />
        <Stack gap={2} className={beside}>
          <Row>
            <b>{t(PARTS[f.view][3])}</b>
            <OriginTag module={b.module} />
            <FreshMark at={m.data.fresh.bricks[b.id]?.facts[f.name]} />
          </Row>
          <H1 lang="" className={css({ fontSize: "xl" })}>
            {short ? <Prose>{short.text}</Prose> : worded(f.name)}
          </H1>
        </Stack>
        {live && !b.module && (
          <LinkButton look="go" icon="pencil" href={`#/edit/${at}`}>
            {t("Edit")}
          </LinkButton>
        )}
      </div>
      <Place b={b} group={f.group ?? undefined} rule={r} />
      <Panel>
        <Row>
          <H2>{checks ? t("The example, step by step") : t("Word for word")}</H2>
          {f.case === "essential" && <Tag tone="key">{t("Essential")}</Tag>}
          {f.case && CASE[f.case] && <Tag>{t(CASE[f.case]!)}</Tag>}
          <ToRead old={short?.old} />
        </Row>
        <div className={css({ maxWidth: "78ch" })}>
          <Sentence f={f} />
        </div>
        <RuleId id={b.id} f={f} />
      </Panel>
      {(checks || isProvable(f)) && (
        <Part
          sign={checks ? "list-checks" : "clipboard-check"}
          title={checks ? t("What it proves") : t("What proves it")}
          n={about.length}
          says={
            checks ? t("If this example fails, one of these rules is broken.") : t("The examples one checks to know that it is respected.")
          }
          action={
            live &&
            !checks &&
            !b.module && (
              <LinkButton look="soft" icon="plus" href={`#/edit/${b.id}.${f.name}/criterion`} data-prove="">
                {t("Write a criterion for it")}
              </LinkButton>
            )
          }
        >
          {about.length ? (
            <Listed all={about} />
          ) : (
            <None>{checks ? t("It does not say what it proves yet.") : t("No criterion proves it yet.")}</None>
          )}
        </Part>
      )}
      <Uses r={r} />
      {siblings.length > 0 && (
        <Part
          sign="layers"
          title={m.groupWords(b, f.group!)[0]}
          n={siblings.length}
          says={t("Read with it, in the same group.")}
          action={<a href={groupAt(b.id, f.group!)}>{t("Open this group")}</a>}
        >
          <Listed all={siblings} />
        </Part>
      )}
      {b.kind !== "feature" && reasonsOf(b).length > 0 && (
        <Panel>
          <H2>{t("Why it exists")}</H2>
          <Reasons b={b} />
        </Panel>
      )}
      {decisions.length > 0 && (
        <Part sign="scale" title={t("Decisions behind it")} n={decisions.length}>
          <DecisionLinks of={decisions} />
        </Part>
      )}
    </>
  );
}
