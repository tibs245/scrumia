import { css } from "styled-system/css";
import { ofIdea, Translator, useInWords } from "~/features/decisions/translation";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { CardLink } from "~/ui/Card";
import { FreshLine, FreshOnly, useFresh } from "~/ui/Fresh";
import { Lead, Part, Titled } from "~/ui/layout";
import { PROPOSAL_STATES, STATE, STATE_ICON } from "~/ui/states";
import { H3, Prose, Soft } from "~/ui/text";

export function RoadmapScreen() {
  const { data } = useProject();
  const inWords = useInWords();
  const { n, only, kept } = useFresh(data.proposals, (p) => data.fresh.proposals[p.id]);
  return (
    <>
      <Titled title={t("The roadmap")}>
        <Lead>
          {t(
            "Nothing here is built, and nobody should build it: a proposal enters the specs only when it is approved. Declined ones stay, so the same idea is not studied twice.",
          )}
        </Lead>
        <FreshOnly n={n} only={only} />
        <Translator texts={data.proposals.flatMap(ofIdea)} />
      </Titled>
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: { base: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
          _dyslexic: { gridTemplateColumns: { base: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" } },
          gap: "6",
        })}
      >
        {PROPOSAL_STATES.map((state) => {
          const all = kept.filter((p) => p.state === state);
          return (
            <Part key={state} sign={STATE_ICON[state]} title={t(STATE[state])} n={all.length}>
              {all.length ? (
                all.map((p) => (
                  <CardLink key={p.id} href={`#/proposal/${p.id}`}>
                    <H3 lang="">{inWords(p.title)}</H3>
                    <FreshLine at={data.fresh.proposals[p.id]} />
                    <Soft lang="">
                      <Prose>{inWords(p.reason)}</Prose>
                    </Soft>
                    {state !== "declined" && (
                      <small>
                        {p.blockers.length
                          ? t("{things} to settle first", { things: plural(p.blockers.length, "thing") })
                          : t("Ready, {tickets}", { tickets: plural(p.tickets.length, "ticket") })}
                      </small>
                    )}
                  </CardLink>
                ))
              ) : (
                <Soft>{t("None.")}</Soft>
              )}
            </Part>
          );
        })}
      </div>
    </>
  );
}
