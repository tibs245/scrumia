import { css } from "styled-system/css";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { read, useReading } from "~/lib/reading";
import type { Brick } from "~/lib/types";
import { Button, Group } from "~/ui/controls";
import { Cards, Part, Row, surface } from "~/ui/layout";
import { Go } from "~/ui/links";
import { Mark } from "~/ui/Marks";
import { H3, Prose, Soft } from "~/ui/text";
import { reasonsOf } from "./Reasons";

/** The features one is made of: each in a few words, or all of them read at once on this page. */
export function MadeOf({ b }: { b: Brick }) {
  const m = useProject();
  const { flat } = useReading();
  const parts = b.parts.flatMap((id) => m.bricks.get(id) ?? []);
  return (
    <Part
      sign="list-tree"
      title={t("What it is made of")}
      says={t("Each opens on its own page. Laid flat, all their rules are read here at once.")}
      n={parts.length}
    >
      <Group label={t("How to read it")}>
        <Button look="chip" icon="list-tree" on={!flat} onClick={() => read({ flat: false })}>
          {t("Overview")}
        </Button>
        <Button look="chip" icon="list" on={flat} onClick={() => read({ flat: true })} data-flat="">
          {t("Laid flat, with every rule")}
        </Button>
      </Group>
      <Cards>
        {parts.map((x) => {
          const why = reasonsOf(x)[0];
          const under = m.flat(x).length - 1;
          return (
            <article key={x.id} className={`${surface} ${css({ p: "4", display: "grid", gap: "2" })}`} data-part={x.id}>
              <Row className={css({ flexWrap: "nowrap" })}>
                <Mark b={x} />
                <H3 lang="">
                  <Go href={m.href(x.id)}>
                    <Prose>{m.titleUnder(x.id)}</Prose>
                  </Go>
                </H3>
              </Row>
              {why && (
                <Soft small lang="">
                  <Prose>{m.summed(x, why)?.text ?? why.text}</Prose>
                </Soft>
              )}
              <small className={css({ color: "text-soft" })}>
                {[under && plural(under, "part"), plural(x.weight.rules, "rule"), plural(x.weight.criteria, "criterion", "criteria")]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </article>
          );
        })}
      </Cards>
    </Part>
  );
}
