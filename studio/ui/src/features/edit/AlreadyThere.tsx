import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { HowFound, nearCard, Said } from "~/features/near/Near";
import { type Nearly, nearly } from "~/features/near/nearly";
import { t } from "~/lib/language";
import { type Model, useProject } from "~/lib/model";
import { nearQueries } from "~/lib/queries";
import { say } from "~/lib/say";
import type { Near } from "~/lib/types";
import { Button, LinkButton } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Part, Row, Stack } from "~/ui/layout";
import { Prose, Soft } from "~/ui/text";
import { askedOf, type Draft, takenInstead } from "./draft";

type Found = { key: string; x: Nearly; mine: string };
/** One line for each thing found, under the sentence it is closest to. Of a whole brick, one line for each brick. */
function found(m: Model, all: Draft[], near: Record<string, Near[]>): Found[] {
  const seen = new Set<string>();
  const written = (key: string) => {
    const [what, n] = [key.split(" ")[0], Number(key.split(" ")[1])];
    return what === "brick" ? all[n]?.title : all.flatMap((d) => d.lines).find((l) => l.key === n)?.text;
  };
  return Object.entries(near)
    .sort(([a], [b]) => Number(a.startsWith("brick")) - Number(b.startsWith("brick")))
    .flatMap(([key, some]) =>
      some.flatMap((one) => {
        const [x, mine] = [nearly(m, one), written(key)];
        const is = key.startsWith("brick") ? (x?.b?.id ?? x?.id) : x?.id;
        // Linked already, it is no news.
        const known = x?.b && all.some((d) => d.uses.some((u) => u.id === x.b!.id));
        if (!x || !mine || !is || known || seen.has(is) || (x.b && seen.has(x.b.id))) return [];
        seen.add(is);
        return [{ key, x, mine }];
      }),
    );
}
const FIRST = 3;

/** What the project already says that is close to what is new here. It comes when it comes, and holds nothing up. */
export function useAlready(all: Draft[], changed: Draft[]) {
  const m = useProject();
  // The places in `all` name the bricks: what did not change asks for nothing by itself.
  const asked = changed.length ? askedOf(m, all) : [];
  const { data } = useQuery(nearQueries.writing(asked, all[0]!.id));
  return { some: asked.length && data ? found(m, all, data.near) : [], how: data?.how };
}
type Already = ReturnType<typeof useAlready>;

/** Said again beside the button that saves: the section is easily left out of sight, further down the page. */
export const Reminder = ({ some }: Already) =>
  some.length > 0 && (
    <Button
      look="chip"
      icon="copy-check"
      onClick={() => document.querySelector("[data-already]")?.scrollIntoView({ block: "center", behavior: "smooth" })}
      data-see-already=""
    >
      {t("Already written? {n} to look at", { n: some.length })}
    </Button>
  );

/** The section, before saving. */
export function AlreadyThere({ some, how, all, onAll }: Already & { all: Draft[]; onAll: (all: Draft[]) => void }) {
  const m = useProject();
  if (!some.length || !how) return null;
  const one = ({ key, x, mine }: Found) => {
    const instead = takenInstead(m, all, key, x.id);
    return (
      <li key={x.id} className={nearCard}>
        <Said x={x} />
        <Soft small>
          {t("Close to what you are writing:")} <Prose>{mine}</Prose>
        </Soft>
        <Row>
          <LinkButton href={x.href} look="chip" icon="book-open">
            {t("Go and read it")}
          </LinkButton>
          {instead && (
            <Button
              look="chip"
              icon="link"
              onClick={() => {
                onAll(instead);
                say(t("What is already there takes the place of what you were writing. Nothing is saved yet."));
              }}
              data-instead={x.id}
            >
              {t("Use it instead of mine")}
            </Button>
          )}
        </Row>
      </li>
    );
  };
  const list = css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "3" });
  return (
    <Part
      sign="copy-check"
      title={t("Is it already written?")}
      n={some.length}
      says={t("The closest to what you are writing. Read them, then keep yours or use theirs.")}
    >
      <ul className={list} data-already="">
        {some.slice(0, FIRST).map(one)}
      </ul>
      {some.length > FIRST && (
        <Fold title={t("The others")}>
          <Stack className={css({ pt: "2" })}>
            <ul className={list}>{some.slice(FIRST).map(one)}</ul>
          </Stack>
        </Fold>
      )}
      <HowFound how={how} />
    </Part>
  );
}
