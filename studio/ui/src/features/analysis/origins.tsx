import { rich, t } from "~/lib/language";
import type { Model } from "~/lib/model";
import { colourOf, KINDS } from "~/lib/preferences";
import type { Brick, Kind } from "~/lib/types";
import { KindSymbol, kindWord } from "~/ui/Marks";
import type { Segment } from "./WeightBar";

/** Where the words of a feature come from: the first is written in it, the others are brought by what it includes. */
export const ORIGINS = KINDS;
export const originName = (kind: Kind) => (kind === "feature" ? t("Its own text") : t("{kind} it includes", { kind: kindWord(kind, 2) }));
export const originSays = (kind: Kind) =>
  ({
    feature: t("Written in this feature alone: changing it concerns nobody else."),
    constraint: t("What must always hold. Shared: other features follow the same ones."),
    contract: t("What two applications send each other. Shared with the features that call it."),
    data: t("What is kept, and its shape. Shared with the features that read or write it."),
    mechanism: t("How something works. Shared with the features that use it."),
  })[kind];

/** The bar of one feature, cut by origin. */
export function byOrigin(m: Model, b: Brick): Segment[] {
  const [own, ...rest] = b.weight.parts;
  return ORIGINS.map((kind) => {
    const all = kind === "feature" ? (own ? [own] : []) : rest.filter((p) => m.bricks.get(p.id)?.kind === kind);
    const biggest = kind === "feature" ? undefined : [...all].sort((x, y) => y.words - x.words)[0];
    return {
      key: kind,
      name: originName(kind),
      label: originName(kind),
      colour: colourOf(kind),
      icon: <KindSymbol kind={kind} />,
      words: all.reduce((n, p) => n + p.words, 0),
      says: (
        <>
          {originSays(kind)}
          {biggest && <> {rich("The biggest: {name}.", { name: <b lang="">{m.title(biggest.id)}</b> })}</>}
        </>
      ),
    };
  });
}
