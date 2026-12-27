import { useState } from "react";
import { css } from "styled-system/css";
import { Labelled, Sentences, Words } from "~/features/bits";
import { t } from "~/lib/language";

type Steps = { given: string; when: string; seen: string; test: string };
/** The three steps of a criterion and its test; null when it is written another way. */
export function stepsOf(text: string): Steps | null {
  if (!text.trim()) return { given: "", when: "", seen: "", test: "" };
  const [body = "", ...rest] = text.split(/ Test: /);
  const [when, then] = [body.indexOf(", when "), body.lastIndexOf(", then ")];
  if (!body.startsWith("Given ") || when < 0 || then <= when) return null;
  const end = (s: string) => s.trim().replace(/\.$/, "");
  return { given: body.slice(6, when), when: body.slice(when + 7, then), seen: end(body.slice(then + 7)), test: end(rest.join(" Test: ")) };
}
export function criterionText(s: Steps) {
  const [given, when, seen, test] = [s.given, s.when, s.seen, s.test].map((x) => x.trim().replace(/\.$/, ""));
  if (!given && !when && !seen && !test) return "";
  return `Given ${given}, when ${when}, then ${seen}. Test: ${test || "none automated"}.`;
}

export function Criterion({ text, onType }: { text: string; onType: (text: string) => void }) {
  const [steps, setSteps] = useState(() => stepsOf(text));
  if (!steps)
    return (
      <Labelled says={t("The whole sentence")}>
        <Sentences value={text} onType={onType} data-text="" />
      </Labelled>
    );
  const set = (more: Partial<Steps>) => {
    const next = { ...steps, ...more };
    setSteps(next);
    onType(criterionText(next));
  };
  return (
    <div className={css({ display: "grid", gap: "3" })}>
      <Labelled says={t("Given")} note={t("The situation at the start.")}>
        <Sentences value={steps.given} onType={(given) => set({ given })} data-step="given" />
      </Labelled>
      <Labelled says={t("When")} note={t("What the person does, or what happens.")}>
        <Sentences value={steps.when} onType={(when) => set({ when })} data-step="when" />
      </Labelled>
      <Labelled says={t("Then")} note={t("What one must see.")}>
        <Sentences value={steps.seen} onType={(seen) => set({ seen })} data-step="then" />
      </Labelled>
      <Labelled says={t("The test that proves it")} note={t("Its file or its name. Left empty: no automated test yet.")}>
        <Words value={steps.test === "none automated" ? "" : steps.test} onType={(test) => set({ test })} data-step="test" />
      </Labelled>
    </div>
  );
}
