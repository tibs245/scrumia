import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { FormInside } from "~/features/contracts/Forms";
import { PromptButton } from "~/features/prompt/Prompt";
import { cx } from "~/lib/cx";
import { plural, rich, t, worded } from "~/lib/language";
import { fill, type Line, type ListName, type Rule, useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import type { Args, Brick, Fact } from "~/lib/types";
import { live } from "~/lib/window";
import { Button, LinkButton } from "~/ui/controls";
import { Fold, turning } from "~/ui/Fold";
import { BrickFresh, FreshMark } from "~/ui/Fresh";
import { Icon } from "~/ui/Icon";
import { band, grow, lot, Row } from "~/ui/layout";
import { Framed, kindWord, Mark, OriginTag, type Size } from "~/ui/Marks";
import { CASE, LISTS } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Count, H2, Id, Prose, Soft } from "~/ui/text";
import { Reasons, reasonsOf } from "./Reasons";
import { RuleId, Sentence, ToRead } from "./Rule";
import { told } from "./sorting";

export const fact = css({ borderTop: "1px solid", borderTopColor: "border", "[data-band] + &": { borderTop: "0" } });
export const said = css({ flex: "1", minWidth: "0" });
const line = css({
  display: "flex",
  alignItems: "center",
  flexWrap: { base: "wrap", md: "nowrap" },
  columnGap: { base: "2", md: "3" },
  rowGap: "1",
  minHeight: "10",
  py: "2",
  pl: "3",
  pr: "4",
  fontSize: "md",
  lineHeight: "1.5",
  _hover: { bg: "surface-sunken" },
});
const words = css({ display: "grid", gap: "1", maxWidth: "78ch" });
/** By a narrow window what is known of a line goes under its text, not beside it. */
const notes = css({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  alignItems: "center",
  gap: "2",
  ml: { base: "4.5rem", md: "0" },
  _empty: { display: "none" },
  "& small": { color: "text-soft" },
});
const origin = css({ flex: "none", minWidth: { base: "0", md: "7.5rem" }, "[data-notes]:empty + &": { ml: { base: "4.5rem", md: "0" } } });

/** Set apart from the rule: it explains, and asks for nothing. */
const why = css({ py: "3", px: "4", borderRadius: "md", bg: "surface-sunken", maxWidth: "78ch" });

const same = (f: Fact, args: Args[]) => args.filter((a, i) => args.findIndex((x) => fill(f.text, x) === fill(f.text, a)) === i);

/** A rule by its short sentence, or its name when nobody summed it up. */
function Named({ b, f }: Rule) {
  const m = useProject();
  const short = m.summed(b, f);
  return (
    <span lang="">
      “{short ? <Prose>{short.text}</Prose> : worded(f.name)}” <Id>{`${b.id}.${f.name}`}</Id>
    </span>
  );
}

function LineShown({ here, line: { b, args, facts, text, old, key, by }, open }: { here: Brick; line: Line; open: boolean }) {
  const m = useProject();
  const first = facts[0]!;
  const checks = first.view === "Criteria";
  const replaces = b.overwrites.filter((o) => facts.some((f) => f.name === o.by)).flatMap((o) => m.rule(o.target) ?? []);
  const exceptions = by ? [] : [...new Set(facts.flatMap((f) => m.exceptions(`${b.id}.${f.name}`)))].filter((x) => x !== here);
  const reach = m.reached(b).length;
  return (
    <details className={fact} open={open} data-fact="" data-replaced={by ? "" : undefined}>
      <summary className={line}>
        <Icon name="chevron-right" className={cx(turning, css({ color: "text-soft", fontSize: "base" }))} />
        <Mark b={b} />
        <span lang="" className={cx(said, css({ flexBasis: { base: "calc(100% - 5.5rem)", md: "0" } }))} data-said="">
          {by ? (
            <del className={css({ color: "text-soft" })}>{text ? <Prose>{text}</Prose> : worded(first.name)}</del>
          ) : text ? (
            <Prose>{text}</Prose>
          ) : (
            worded(first.name)
          )}
        </span>
        <span className={notes} data-notes="">
          <FreshMark at={facts.map((f) => m.data.fresh.bricks[b.id]?.facts[f.name]).find(Boolean)} />
          {by && <Tag icon="replace">{t("Replaced here")}</Tag>}
          {replaces.length > 0 && <Tag icon="replace">{t("Replaces a rule")}</Tag>}
          {key && !by && <Tag tone="key">{t("Essential")}</Tag>}
          <ToRead old={old} />
          {facts.length > 1 && <small>{checks ? plural(facts.length, "criterion", "criteria") : plural(facts.length, "rule")}</small>}
          {checks && facts.every((f) => /Test: none/.test(f.text)) && <Tag>{t("no automated test")}</Tag>}
          {(!text || first.view === "Scope") && first.case && CASE[first.case] && <Tag>{t(CASE[first.case]!)}</Tag>}
        </span>
        {b.module && <OriginTag module={b.module} className={origin} />}
      </summary>
      <div
        className={css({ display: "grid", gap: "3", pb: "4", pr: "4", pl: { base: "4", md: "calc(var(--space-10) + var(--space-8))" } })}
      >
        {facts.map((f) => (
          <div key={f.name} className={words}>
            {text && <b lang="">{worded(f.name)}</b>}
            {same(f, args).map((a, i) => (
              <Sentence key={i} f={f} args={a} />
            ))}
            <RuleId id={b.id} f={f} />
          </div>
        ))}
        {by && <p>{rich("Not followed here. In its place: {name}", { name: <Named {...by} /> })}</p>}
        {replaces.map((r) => (
          <p key={r.f.name} data-instead="">
            {rich("Takes the place of a shared rule: {name}", { name: <Named {...r} /> })}
          </p>
        ))}
        {exceptions.length > 0 && (
          <p>
            {rich("Another rule takes its place in {name}", {
              name: exceptions.map((x, i) => (
                <span key={x.id}>
                  {i > 0 && ", "}
                  <a href={m.href(x.id)} lang="">
                    <Prose>{m.title(x.id)}</Prose>
                  </a>
                </span>
              )),
            })}
          </p>
        )}
        {!by && (
          <Row>
            {live && !b.module && (
              <LinkButton icon="pencil" href={`#/edit/${b.id}.${first.name}`}>
                {t("Edit")}
              </LinkButton>
            )}
            <PromptButton about={{ of: "rule", b, f: first, here }} />
          </Row>
        )}
        {b !== here && reasonsOf(b).length > 0 && (
          <aside className={why} aria-label={t("Why it exists")}>
            <Reasons b={b} />
          </aside>
        )}
        {b !== here && (
          <Soft>
            {rich("From {name}", {
              name: (
                <a href={m.href(b.id)} lang="">
                  <Prose>{m.title(b.id)}</Prose>
                </a>
              ),
            })}
            {reach > 1 && <>. {t("Shared: changing it reaches {features}", { features: plural(reach, "feature") })}</>}
          </Soft>
        )}
      </div>
    </details>
  );
}

/** One contract or one kind of data among the lines of a feature: what it says is one step away. */
function FormShown({ b, open }: { b: Brick; open: boolean }) {
  const m = useProject();
  const reach = m.reached(b).length;
  return (
    <details className={fact} open={open} data-form={b.id}>
      <summary className={line}>
        <Icon name="chevron-right" className={cx(turning, css({ color: "text-soft", fontSize: "base" }))} />
        <Mark b={b} />
        <span lang="" className={cx(said, css({ flexBasis: { base: "calc(100% - 5.5rem)", md: "0" } }))}>
          <Prose>{m.title(b.id)}</Prose>
        </span>
        <span className={notes} data-notes="">
          <BrickFresh id={b.id} />
          <small>{kindWord(b.kind)}</small>
        </span>
        {b.module && <OriginTag module={b.module} className={origin} />}
      </summary>
      <div className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3", pb: "4", px: "4" })}>
        <FormInside b={b} />
        <Row>
          <a href={m.href(b.id)}>{t("Open its page")}</a>
          {reach > 1 && <Soft>{t("Shared: changing it reaches {features}", { features: plural(reach, "feature") })}</Soft>}
        </Row>
      </div>
    </details>
  );
}

export const ListMark = ({ list, size }: { list: ListName; size?: Size }) =>
  list === "Why" || list === "Screen" || list === "Rules" || list === "Scope" ? (
    size ? (
      <Framed kind="feature" icon={LISTS[list][1]} size={size} />
    ) : (
      <Icon name={LISTS[list][1]} />
    )
  ) : (
    <Framed kind={LISTS[list][3]} icon={LISTS[list][1]} size={size} />
  );

/** All the lines about one type of information, the essential first. */
export function SortedList({
  here,
  list,
  rank,
  lines,
  forms,
  open,
  onHide,
}: {
  here: Brick;
  list: ListName;
  rank: number;
  lines: Line[];
  /** The contracts and the data it relies on, each read whole. */
  forms: Brick[];
  open: boolean;
  onHide: () => void;
}) {
  const [name, , says, kind] = LISTS[list];
  // The key starts them again when the reading length changes: what a person unfolded is theirs until then.
  const all = [...lines]
    .sort((x, y) => Number(y.key) - Number(x.key))
    .map((x) => <LineShown key={`${x.b.id}.${x.facts[0]!.name} ${open} ${Boolean(x.text)}`} here={here} line={x} open={open} />);
  return (
    <section className={lot} data-sorted="">
      <header className={cx(band({ size: "list" }), css({ flexWrap: "wrap" }))} data-hue={hueOf(kind)} data-band="">
        <ListMark list={list} size="big" />
        <div className={cx(grow, css({ _dyslexic: { minWidth: "min(13rem, 100%)" } }))}>
          <H2>{rank ? `${rank}. ${t(name)}` : t(name)}</H2>
          <p className={css({ fontSize: "sm", lineHeight: "snug" })}>{t(says)}</p>
        </div>
        <Count>{told(lines) + forms.length}</Count>
        <Hide name={t(name)} onHide={onHide} />
      </header>
      {forms.map((x) => (
        <FormShown key={`${x.id} ${open}`} b={x} open={open} />
      ))}
      {/* Agents always read where a brick stops. A person mostly does not need it: it is one step away. */}
      {list === "Scope" ? (
        <Fold
          key={`${here.id} ${open}`}
          open={open}
          data-perimeter=""
          className={css({ "& > summary": { px: "4" } })}
          title={plural(lines.length, "precision")}
        >
          {all}
        </Fold>
      ) : (
        all
      )}
    </section>
  );
}
export const Hide = ({ name, onHide }: { name: string; onHide: () => void }): ReactNode => (
  <Button
    icon="eye-off"
    aria-label={t("Hide {name}", { name })}
    onClick={onHide}
    className={css({ bg: "transparent", color: "inherit", borderColor: "currentColor" })}
  >
    <span className={css({ display: { base: "none", md: "inline" } })}>{t("Hide")}</span>
  </Button>
);
