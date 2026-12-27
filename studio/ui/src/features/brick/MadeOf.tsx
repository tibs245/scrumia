import { css } from "styled-system/css";
import { Branch } from "~/features/Branch";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { read, useReading } from "~/lib/reading";
import type { Brick } from "~/lib/types";
import { Button, Group } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Part, surface } from "~/ui/layout";
import { Prose } from "~/ui/text";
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

/** The features one is made of, as a tree: each in a few words, or all of them read at once on this page. */
export function MadeOf({ b }: { b: Brick }) {
  const m = useProject();
  const { flat } = useReading();
  const parts = b.parts.flatMap((id) => m.bricks.get(id) ?? []);
  return (
    <Part
      sign="list-tree"
      title={t("What it is made of")}
      says={t(
        "The tree of its parts: press one to open its page, or the arrow for what it includes. Laid flat, all their rules are read here at once.",
      )}
      n={parts.length}
    >
      <Group label={t("How to read it")}>
        <Button look="chip" icon="list-tree" on={!flat} onClick={() => read({ flat: false })}>
          {t("As a tree")}
        </Button>
        <Button look="chip" icon="list" on={flat} onClick={() => read({ flat: true })} data-flat="">
          {t("Laid flat, with every rule")}
        </Button>
      </Group>
      {!flat && (
        <ul className={`${surface} ${css({ p: "3" })}`}>
          {parts.map((x) => (
            <Branch key={x.id} b={x} under={b} on={{ here: b.id, about: (one) => <About b={one} /> }} />
          ))}
        </ul>
      )}
    </Part>
  );
}

/** On the page of a part: the whole tree it stands in, with the place of this one. */
export function InTree({ b }: { b: Brick }) {
  const m = useProject();
  let top = b;
  for (let n = 0; top.part_of && n < 9; n++) top = m.bricks.get(top.part_of) ?? { ...top, part_of: null };
  if (top === b) return null;
  return (
    <section className={`${surface} ${css({ py: "2", px: "3" })}`} data-in-tree={top.id}>
      <Fold title={t("Its place in the tree")}>
        <ul>
          <Branch b={top} on={{ here: b.id }} />
        </ul>
      </Fold>
    </section>
  );
}
