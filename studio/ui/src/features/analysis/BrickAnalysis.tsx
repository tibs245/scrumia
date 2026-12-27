import { useMemo, useState } from "react";
import { css } from "styled-system/css";
import { Heading } from "~/features/Heading";
import { RuleLink } from "~/features/Proof";
import { RuleId, Sentence } from "~/features/Rule";
import { StagePanel } from "~/features/Stage";
import { cx } from "~/lib/cx";
import { language, plural, t } from "~/lib/language";
import { at as addressOf, isProvable, type Model, useProject } from "~/lib/model";
import { colourOf } from "~/lib/preferences";
import type { Brick } from "~/lib/types";
import { Fold, turning } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Part, Row, Stack } from "~/ui/layout";
import { KindSymbol, kindWord, Mark, SAYS } from "~/ui/Marks";
import { Missing } from "~/ui/Missing";
import { VIEW_ICON } from "~/ui/states";
import { H3, Prose, Soft, Spec } from "~/ui/text";
import { Legend } from "./AnalysisScreen";
import { originSays } from "./origins";
import { type Segment, share, WeightBar } from "./WeightBar";

const othersWith = (m: Model, id: string, but: string) => m.bricks.get(id)!.used_by.filter((u) => u !== but).length;
const shared = (n: number) => (n ? t("also in {bricks}", { bricks: plural(n, "other brick") }) : t("only here"));

/** One section per brick brought in, its own text first. */
function byBrick(m: Model, b: Brick): Segment[] {
  return b.weight.parts.map((p, i) => {
    const x = m.bricks.get(p.id)!;
    const title = i ? m.title(p.id) : t("Its own text");
    return {
      key: String(i),
      label: title,
      name: i ? (
        <Spec>
          <Prose>{title}</Prose>
        </Spec>
      ) : (
        title
      ),
      words: p.words,
      colour: colourOf(i ? x.kind : "feature"),
      icon: <KindSymbol kind={i ? x.kind : "feature"} />,
      says: i ? (
        <>
          {kindWord(x.kind)}, {t(SAYS[x.kind])} · {shared(othersWith(m, p.id, b.id))}.
        </>
      ) : (
        originSays("feature")
      ),
    };
  });
}

const line = css({
  display: "grid",
  gridTemplateColumns: { base: "auto minmax(0, 1fr) auto 50px", md: "auto minmax(0, 1fr) auto 100px 90px" },
  alignItems: "center",
  columnGap: "3",
  py: "2",
  _hover: { bg: "accent-surface" },
});
const figure = css({ textAlign: "right", fontVariantNumeric: "tabular-nums" });

export function BrickAnalysis({ id }: { id: string }) {
  const m = useProject();
  const b = m.bricks.get(id);
  return b ? <Weighed key={b.id} b={b} /> : <Missing id={id} />;
}
function Weighed({ b }: { b: Brick }) {
  const m = useProject();
  const [on, setOn] = useState<string | null>(null);
  const [open, setOpen] = useState(new Set<string>());
  const segments = useMemo(() => byBrick(m, b), [m, b]);
  const w = b.weight;
  const times = m.data.middle ? w.total / m.data.middle : 0;
  const isFeature = b.kind === "feature";
  const unproved = w.parts
    .flatMap((p) => m.bricks.get(p.id) ?? [])
    .flatMap((x) => x.facts.filter(isProvable).map((f) => ({ b: x, f })))
    .filter((r) => !m.proofs(r).length);
  const show = (key: string) => {
    setOpen(new Set([...open, key]));
    document.querySelector(`[data-row="${key}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  return (
    <>
      <Heading b={b} here="Analysis" />
      <StagePanel b={b} />
      <Part sign="chart-column" title={t("{words} once everything is brought in", { words: plural(w.total, "word") })}>
        {isFeature && times > 0 && (
          <Soft measure>
            {t("{times} times what is usual in this project ({words}).", {
              times: times.toLocaleString(language(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
              words: plural(m.data.middle, "word"),
            })}
          </Soft>
        )}
        <Soft>{t("Each section is one brick. Point at it to know which, choose it to read it below.")}</Soft>
        <WeightBar segments={segments} scale={w.total} height={48} on={on} onPoint={setOn} onPick={show} />
        <Legend />
        <div>
          {w.parts.map((p, i) => {
            const x = m.bricks.get(p.id)!;
            const key = String(i);
            return (
              <details
                key={key}
                data-row={key}
                data-on={on === key ? "" : undefined}
                open={open.has(key)}
                onToggle={(e) => {
                  const next = new Set(open);
                  if (e.currentTarget.open) next.add(key);
                  else next.delete(key);
                  if (next.size !== open.size) setOpen(next);
                }}
                className={css({ borderTop: "1px solid", borderTopColor: "border", "&[data-on] > summary": { bg: "accent-surface" } })}
              >
                <summary className={line}>
                  <Icon name="chevron-right" className={cx(turning, css({ color: "text-soft" }))} />
                  <Row className={css({ fontWeight: "medium", flexWrap: "nowrap" })}>
                    <Mark b={x} />
                    {i ? (
                      <Spec>
                        <Prose>{m.title(p.id)}</Prose>
                      </Spec>
                    ) : (
                      t("Its own text")
                    )}
                  </Row>
                  <span className={css({ color: "text-soft", display: { base: "none", md: "inline" } })}>
                    {i > 0 && shared(othersWith(m, p.id, b.id))}
                  </span>
                  <span className={figure}>{plural(p.words, "word")}</span>
                  <span className={figure}>{share(p.words, w.total)}</span>
                </summary>
                {open.has(key) && (
                  <Stack gap={5} className={css({ pt: "3", pb: "6", pl: "6" })}>
                    {m.data.views.map((v) => {
                      const all = x.facts.filter((f) => f.view === v);
                      return (
                        all.length > 0 && (
                          <Stack key={v}>
                            <H3 className={css({ display: "flex", gap: "2", alignItems: "center" })}>
                              <Icon name={VIEW_ICON[v]} />
                              {t(v)}
                            </H3>
                            {all.map((f) => (
                              <Stack key={f.name} gap={1} className={css({ maxWidth: "78ch" })}>
                                <Sentence f={f} args={p.args} />
                                <RuleId id={p.id} f={f} />
                              </Stack>
                            ))}
                          </Stack>
                        )
                      );
                    })}
                    {i > 0 && (
                      <p>
                        <a href={m.href(p.id)}>{t("Open this brick")}</a>
                      </p>
                    )}
                  </Stack>
                )}
              </details>
            );
          })}
        </div>
      </Part>
      {isFeature && (
        <Part sign="clipboard-check" title={t("What can be checked by counting")}>
          <ul className={css({ display: "grid", gap: "2" })}>
            {w.checks.map((c) => (
              <li key={c.what} className={css({ display: "flex", gap: "3" })}>
                <Icon name={c.met ? "circle-check" : "x"} className={c.met ? css({ color: "ok" }) : undefined} />
                <b className={c.met ? css({ color: "ok" }) : undefined}>{c.met ? t("Yes") : t("No")}</b>
                <span>
                  {t(c.what)}
                  {c.of && ` (${t("{n} of {all}", { n: c.of[0], all: c.of[1] })})`}
                </span>
              </li>
            ))}
          </ul>
          {unproved.length > 0 && (
            <Fold title={`${t("Rules no criterion proves")} (${unproved.length})`} data-unproved={unproved.length}>
              <ul className={css({ display: "grid", gap: "2", pt: "2" })}>
                {unproved.map((r) => (
                  <li key={addressOf(r)}>
                    <RuleLink r={r} />
                  </li>
                ))}
              </ul>
            </Fold>
          )}
          {w.longest && (
            <Soft>
              {t("Longest sentence to read:")} <code>{w.longest[0]}</code>, {plural(w.longest[1], "word")}.
            </Soft>
          )}
        </Part>
      )}
    </>
  );
}
