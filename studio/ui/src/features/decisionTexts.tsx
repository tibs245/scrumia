import { useState } from "react";
import { css } from "styled-system/css";
import { language, languageName, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { chose } from "~/lib/preferences";
import { useTranslate } from "~/lib/queries";
import { failed } from "~/lib/say";
import { createStore, useStore } from "~/lib/store";
import type { Decision, Proposal } from "~/lib/types";
import { live } from "~/lib/window";
import { Button } from "~/ui/controls";
import { Row } from "~/ui/layout";
import { Soft } from "~/ui/text";

/** Translations live here until the window closes: they help to read, and nothing keeps them. */
const heard = createStore<{ words: ReadonlyMap<string, string>; original: boolean }>({ words: new Map(), original: false });
const target = () => {
  const own = chose("reading-language");
  return own && own !== "interface" ? own : language();
};
const key = (text: string, to = target()) => `${to} ${text}`;
export function useInWords() {
  const { words, original } = useStore(heard);
  const { worded } = useProject();
  // A title is translated once for everyone, since it shows in many places; the rest is asked for.
  return (text: string) => (original ? text : (words.get(key(text)) ?? worded(text)));
}
export const forgetWords = (texts: string[]) =>
  heard.set((now) => {
    const words = new Map(now.words);
    for (const x of texts) words.delete(key(x));
    return { ...now, words };
  });

/** A person's own words are never translated: neither what they said, nor the answer they wrote. */
export const offered = (d: Decision) => d.options.filter((o) => o.name !== "own-answer");
export const briefly = (d: Decision) => [
  d.title,
  d.situation,
  ...offered(d)
    .filter((o) => o.name === d.answer)
    .map((o) => o.text),
];
export const ofIdea = (p: Proposal) => [p.title, p.reason, ...p.questions, ...p.blockers];
export const wholly = (d: Decision) => [
  d.title,
  d.situation,
  ...d.why.filter((w) => !d.said || !w.includes(d.said)),
  ...d.context,
  ...offered(d).flatMap((o) => [o.text, ...o.gains, ...o.costs]),
];

export function Translator({ texts }: { texts: string[] }) {
  const { main, worded } = useProject();
  const { words, original } = useStore(heard);
  const [asked, setAsked] = useState<{ to: string; texts: string[] } | null>(null);
  const translate = useTranslate({
    onSuccess: (said, { to, texts: all }) =>
      heard.set((now) => ({
        original: false,
        words: new Map([...now.words, ...all.map((x, i): [string, string] => [key(x, to), said[i] ?? x])]),
      })),
    onError: failed,
    onSettled: () => setAsked(null),
  });
  const all = [...new Set(texts)].filter((x) => worded(x) === x);
  if (!main || main === target() || !all.length) return null;
  const left = all.filter((x) => !words.has(key(x)));
  const ask = () => {
    const next = { to: target(), texts: left };
    setAsked(next);
    translate.mutate(next);
  };
  return (
    <Row className={css({ columnGap: "4" })}>
      {left.length < all.length && (
        <p>
          <b>{t("Automatic translation.")}</b> {t("It may be wrong: the original is what counts.")}
        </p>
      )}
      {left.length === all.length && (
        <Soft>{t("This project writes its decisions and its ideas in {language}.", { language: languageName(main) })}</Soft>
      )}
      {live && left.length > 0 && (
        <Button id="translate" icon="languages" disabled={asked != null} onClick={ask}>
          {asked ? t("Translating…") : t("Translate into {language}", { language: languageName(target()) })}
        </Button>
      )}
      {left.length < all.length && (
        <Button id="original" icon="eye" on={original} onClick={() => heard.set((now) => ({ ...now, original: !now.original }))}>
          {t("Show the original")}
        </Button>
      )}
      {live && left.length === all.length && <Soft measure>{t("Only to read it here. Nothing is written in the project.")}</Soft>}
    </Row>
  );
}
