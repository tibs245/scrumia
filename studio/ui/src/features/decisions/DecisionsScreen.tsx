import { useState } from "react";
import { css } from "styled-system/css";
import { DecisionCard } from "~/features/DecisionCard";
import { briefly, Translator } from "~/features/decisionTexts";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useNews } from "~/lib/queries";
import { failed } from "~/lib/say";
import { createStore, useStore } from "~/lib/store";
import { live } from "~/lib/window";
import { Button, Select } from "~/ui/controls";
import { FreshOnly, useFresh } from "~/ui/Fresh";
import { Cards, Part, Row, Titled } from "~/ui/layout";
import { Pre } from "~/ui/Pre";
import { DOMAIN, IMPACT, SETTLED } from "~/ui/states";
import { None, Soft } from "~/ui/text";

/** Kept while the window is open: one comes back to the list from each decision. */
const narrowed = createStore({ state: "", domain: "", impact: "" });
const ARCHIVED = "archived";
type Key = keyof ReturnType<typeof narrowed.get>;
const Filter = ({ of, label, names }: { of: Key; label: string; names: [string, string][] }) => (
  <Select
    label={label}
    value={useStore(narrowed)[of]}
    onChange={(e) => {
      const { value } = e.currentTarget;
      narrowed.set((now) => ({ ...now, [of]: value }));
    }}
  >
    <option value="">{t("All")}</option>
    {names.map(([v, name]) => (
      <option key={v} value={v}>
        {t(name)}
      </option>
    ))}
  </Select>
);

function News() {
  const [text, setText] = useState("");
  const news = useNews({ onSuccess: setText, onError: failed });
  return (
    <Part sign="send" title={t("Tell the agents at work")}>
      <Soft measure>{t("What changed since the last commit, by name only. Each agent opens what concerns it.")}</Soft>
      <div>
        <Button id="changes" icon="pencil" onClick={() => news.mutate()}>
          {t("Write the message")}
        </Button>
      </div>
      {text && <Pre ref={(el) => el?.focus()}>{text}</Pre>}
    </Part>
  );
}

export function DecisionsScreen() {
  const { data } = useProject();
  const asked = useStore(narrowed);
  const { state, ...others } = asked;
  // Those archived are one state more, and hidden until it is asked for.
  const among = data.decisions.filter((d) => Boolean(d.archived) === (state === ARCHIVED));
  const matching = among.filter((d) =>
    Object.entries({ ...others, state: state === ARCHIVED ? "" : state }).every(([k, v]) => !v || d[k as Key] === v),
  );
  const { n, only, kept } = useFresh(matching, (d) => data.fresh.decisions[d.id]);
  return (
    <>
      <Titled title={t("What was decided, and what is open")}>
        <Soft role="status">
          {kept.length === among.length
            ? t("{questions}, the most pressing first.", { questions: plural(kept.length, "question") })
            : t("{kept} of {all}", { kept: kept.length, all: plural(among.length, "question") })}
        </Soft>
        <Row className={css({ columnGap: "4" })}>
          <Filter of="state" label={t("State")} names={[...Object.entries(SETTLED), [ARCHIVED, "Archived"]]} />
          <Filter of="domain" label={t("Domain")} names={Object.entries(DOMAIN).map(([k, [name]]) => [k, name])} />
          <Filter of="impact" label={t("Impact")} names={Object.entries(IMPACT).map(([k, [name]]) => [k, name])} />
        </Row>
        <FreshOnly n={n} only={only} />
      </Titled>
      <Translator texts={among.filter((d) => d.state !== "settled-by-person").flatMap(briefly)} />
      {kept.length ? (
        <Cards>
          {kept.map((d) => (
            <DecisionCard key={d.id} d={d} />
          ))}
        </Cards>
      ) : (
        <None>{t("No decision matches.")}</None>
      )}
      {live && <News />}
    </>
  );
}
