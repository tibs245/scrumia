import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { Branch, GroupLine, line, name, under } from "~/features/Branch";
import { RuleLink } from "~/features/Proof";
import { cx } from "~/lib/cx";
import { plural, t, worded } from "~/lib/language";
import { type Rule, useProject } from "~/lib/model";
import { read, useReading } from "~/lib/reading";
import type { Brick } from "~/lib/types";
import { areaAt } from "~/router";
import { Button, Group } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Panel } from "~/ui/layout";
import { Mark } from "~/ui/Marks";
import { Tag } from "~/ui/Tag";
import { H2, Prose, Soft } from "~/ui/text";
import { reasonsOf } from "./Reasons";

/** What a part is for, and how much it holds, under its name. */
function About({ b }: { b: Brick }) {
  const m = useProject();
  const why = reasonsOf(b)[0];
  return (
    <div
      className={css({
        display: "grid",
        gap: "1",
        pl: "calc(var(--space-6) + 1.85rem + 2 * var(--space-2))",
        pb: "3",
        color: "text-soft",
        fontSize: "sm",
      })}
    >
      {why && (
        <p lang="" className={css({ maxWidth: "78ch" })}>
          <Prose>{m.summed(b, why)?.text ?? why.text}</Prose>
        </p>
      )}
      <small>{[plural(b.weight.rules, "rule"), plural(b.weight.criteria, "criterion", "criteria")].join(" · ")}</small>
    </div>
  );
}

const Above = ({ sign, href, children }: { sign: ReactNode; href: string; children: ReactNode }) => (
  <div className={line}>
    <span className={css({ flex: "none", width: "1.85rem", display: "grid", placeItems: "center" })}>{sign}</span>
    <a className={name} href={href} lang="">
      {children}
    </a>
  </div>
);
const inside = cx(under, css({ mb: "0" }));
const AT_ONCE = 8;

/** The tree around one element, always in sight: what is above it, itself, then what is under it. */
export function Place({ b, group, rule }: { b: Brick; group?: string; rule?: Rule }) {
  const m = useProject();
  const { flat } = useReading();
  const brick = (x: Brick) => (
    <Above key={x.id} sign={<Mark b={x} />} href={m.href(x.id)}>
      <Prose>{x.part_of ? m.titleUnder(x.id) : m.title(x.id)}</Prose>
    </Above>
  );
  const area = m.area(b.area);
  const wholes: Brick[] = [];
  for (let x = m.bricks.get(b.part_of ?? ""); x && !wholes.includes(x); x = m.bricks.get(x.part_of ?? "")) wholes.unshift(x);
  const deeper = Boolean(group || rule);
  const above = [
    area && (
      <Above key="area" sign={<Icon name={area.icon} />} href={areaAt(area.name)}>
        {m.areaWords(area)[0]}
      </Above>
    ),
    ...wholes.map(brick),
    deeper && brick(b),
    rule && group && <GroupLine key="group" b={b} group={group} />,
  ].filter(Boolean);
  const checks = rule?.f.view === "Criteria";
  // What a group holds is read just below it, whole.
  const children = !rule ? [] : checks ? m.proven(rule) : m.proofs(rule);
  const short = rule && m.summed(b, rule.f)?.text;
  const parts = !deeper && b.parts.length > 0;
  const me = deeper ? (
    <li>
      <div className={cx(line, css({ flexWrap: "wrap", px: "2", bg: "accent-surface", fontWeight: "strong" }))} aria-current="page">
        <Icon name={rule ? (checks ? "clipboard-check" : "list-checks") : "layers"} />
        <span className={css({ flex: "1 1 10em", minWidth: "0", lineHeight: "snug" })} lang="">
          {rule ? short ? <Prose>{short}</Prose> : worded(rule.f.name) : m.groupWords(b, group!)[0]}
        </span>
        <Tag tone="key">{t("You are here")}</Tag>
        {!rule && <small>{plural(b.facts.filter((f) => f.group === group).length, "rule")}</small>}
      </div>
      {children.length > 0 && (
        <ul className={cx(inside, css({ display: "grid", gap: "1", py: "1" }))}>
          {children.map((r) => (
            <li key={`${r.b.id}.${r.f.name}`}>
              <RuleLink r={r} />
            </li>
          ))}
        </ul>
      )}
    </li>
  ) : (
    <Branch b={b} on={{ here: b.id, about: parts && !flat ? (x) => (x === b ? null : <About b={x} />) : undefined }} />
  );
  // A shared brick hangs from several at once: they stand side by side above it.
  const users = b.kind === "feature" ? [] : b.used_by.flatMap((id) => m.bricks.get(id) ?? []);
  const using = users.map((x) => <li key={x.id}>{brick(x)}</li>);
  return (
    <Panel className={css({ p: "4", gap: "2" })} data-in-tree={b.id}>
      <H2 className={css({ display: "flex", alignItems: "center", gap: "3" })}>
        <Icon name="list-tree" className={css({ fontSize: "xl" })} />
        {t("Its place in the tree")}
      </H2>
      {parts && (
        <Group label={t("How to read it")}>
          <Button look="chip" icon="list-tree" on={!flat} onClick={() => read({ flat: false })}>
            {t("As a tree")}
          </Button>
          <Button look="chip" icon="list" on={flat} onClick={() => read({ flat: true })} data-flat="">
            {t("Laid flat, with every rule")}
          </Button>
        </Group>
      )}
      {b.kind !== "feature" && (
        <div data-users={users.length}>
          {using.length > AT_ONCE ? (
            <Fold title={t("Used by {bricks}", { bricks: plural(users.length, "brick") })}>
              <ul>{using}</ul>
            </Fold>
          ) : (
            <>
              <Soft small>{using.length ? t("Used by") : t("Nothing uses it yet.")}</Soft>
              <ul>{using}</ul>
            </>
          )}
        </div>
      )}
      <ul>
        {above.reduceRight<ReactNode>(
          (inner, row, i) => (
            <li key={i}>
              {row}
              <ul className={inside}>{inner}</ul>
            </li>
          ),
          me,
        )}
      </ul>
    </Panel>
  );
}
