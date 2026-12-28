import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { fact, said } from "~/features/Lines";
import { Proofs } from "~/features/Proof";
import { RuleId, Sentence, ToRead } from "~/features/Rule";
import { cx } from "~/lib/cx";
import { t, worded } from "~/lib/language";
import { fill, type Included, originOf, useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import { useReading } from "~/lib/reading";
import type { Args, Brick, Fact } from "~/lib/types";
import { SizedDrawing, useSize } from "~/ui/Drawing";
import { turning } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { band, lot, Stack } from "~/ui/layout";
import { Framed, Mark } from "~/ui/Marks";
import { CASE } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Count, H3, Prose, Soft } from "~/ui/text";

const wide = matchMedia("(min-width: 861px)");
function Drawn({ from, f, args, n }: { from: Brick; f: Fact; args?: Args; n?: number }) {
  const m = useProject();
  const { length } = useReading();
  const short = length === "short" ? m.summed(from, f) : undefined;
  return (
    <details key={length} className={fact} open={length === "full" || Boolean(n && !short && wide.matches)} data-fact="">
      <summary
        className={css({
          display: "flex",
          alignItems: "start",
          gap: "2",
          minHeight: "10",
          py: "2",
          px: "4",
          fontWeight: "medium",
          lineHeight: "1.5",
          _hover: { bg: "surface-sunken" },
        })}
      >
        {n ? (
          <span
            data-number=""
            className={css({
              flex: "none",
              width: "6",
              height: "6",
              display: "grid",
              placeItems: "center",
              borderRadius: "pill",
              bg: "accent",
              color: "accent-ink",
              fontWeight: "strong",
              fontSize: "sm",
              lineHeight: "1",
            })}
          >
            {n}
          </span>
        ) : (
          <Icon name="chevron-right" className={cx(turning, css({ mt: "0.12em", color: "text-soft" }))} />
        )}
        <span lang="" className={said} data-said="">
          {short ? <Prose>{fill(short.text, args)}</Prose> : worded(f.name)}
        </span>
        <ToRead old={short?.old} />
        {f.case && CASE[f.case] && <Tag>{t(CASE[f.case]!)}</Tag>}
      </summary>
      <div className={css({ display: "grid", gap: "2", maxWidth: "74ch", pb: "4", pr: "4", pl: "calc(var(--space-4) + 1.75rem)" })}>
        <Sentence f={f} args={args} />
        <Proofs r={{ b: from, f }} />
        <RuleId id={from.id} f={f} />
      </div>
    </details>
  );
}
const Lot = ({ hue, sign, title, n, children }: { hue: string; sign: ReactNode; title: ReactNode; n: number; children: ReactNode }) =>
  n > 0 && (
    <section className={lot}>
      <header className={band({ size: "list" })} data-hue={hue} data-band="">
        {sign}
        <H3 className={css({ flex: "1", fontSize: "md" })}>{title}</H3>
        <Count>{n}</Count>
      </header>
      {children}
    </section>
  );

/** The drawing beside the sentences it draws, joined by a number. */
export function Sketch({
  b,
  sketch: { html, rules, sizes },
  included,
  alone,
}: {
  b: Brick;
  sketch: NonNullable<Brick["sketch"]>;
  included: Included[];
  /** Only what it draws: the rest of the screen is read elsewhere on the page. */
  alone: boolean;
}) {
  const m = useProject();
  const { off } = useReading();
  // Beside its rules, a drawing wider than a phone would be too small to read.
  const beside = useSize(sizes) === "phone";
  const gone = m.overwritten(b);
  const left = (x: Brick) =>
    x.facts.filter((f) => f.view === "Screen" && !gone.has(`${x.id}.${f.name}`) && !rules.includes(`${x.id}.${f.name}`));
  const drawn = rules.flatMap((r, i) => {
    const [id, name] = r.split(".") as [string, string];
    const from = m.bricks.get(id);
    const f = from?.facts.find((x) => x.name === name);
    return from && f ? [<Drawn key={r} from={from} f={f} args={b.weight.parts.find((p) => p.id === id)?.args} n={i + 1} />] : [];
  });
  const hue = hueOf(b.kind);
  const sign = <Framed kind={b.kind} icon="monitor" />;
  return (
    <div
      className={cx(
        css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "5", alignItems: "start" }),
        beside && css({ md: { gridTemplateColumns: "390px minmax(0, 1fr)" } }),
      )}
    >
      <Stack>
        <Soft>
          {t(
            "Numbers mark what this feature brings: a thick frame is a card, a pattern a section, dots a detail. Grey is what is there without it.",
          )}
        </Soft>
        <SizedDrawing html={html} sizes={sizes} title={t("Sketch of {name}", { name: m.title(b.id) })} />
      </Stack>
      <Stack>
        <Lot hue={hue} sign={sign} title={t("What the drawing shows")} n={drawn.length}>
          {drawn}
        </Lot>
        <Lot hue={hue} sign={sign} title={t("The rest of the screen")} n={alone ? 0 : left(b).length}>
          {left(b).map((f) => (
            <Drawn key={f.name} from={b} f={f} />
          ))}
        </Lot>
        {included
          .filter((x) => !alone && !off.has(originOf(x.b)))
          .map(({ b: x, args }, i) => (
            <Lot
              key={`${x.id} ${i}`}
              hue={hueOf(x.kind)}
              sign={<Mark b={x} />}
              title={
                <a href={m.href(x.id)} lang="">
                  <Prose>{m.title(x.id)}</Prose>
                </a>
              }
              n={left(x).length}
            >
              {left(x).map((f) => (
                <Drawn key={f.name} from={x} f={f} args={args} />
              ))}
            </Lot>
          ))}
      </Stack>
    </div>
  );
}
