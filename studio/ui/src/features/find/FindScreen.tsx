import { css } from "styled-system/css";
import { openSearch } from "~/app/Search";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { opens, signOf, useAnswers } from "~/lib/search";
import { CardLink } from "~/ui/Card";
import { Button } from "~/ui/controls";
import { Cards } from "~/ui/layout";
import { H1, H3, Id, Prose, Soft } from "~/ui/text";

export function FindScreen({ words }: { words: string }) {
  const m = useProject();
  const { hits, looking } = useAnswers(words);
  if (!hits.length && looking) return <Soft>{t("Searching…")}</Soft>;
  return (
    <>
      <H1>{hits.length ? t("Closest to “{words}”", { words }) : t("Nothing for “{words}”", { words })}</H1>
      {!hits.length && (
        <Button icon="search" onClick={() => openSearch()} className={css({ justifySelf: "start" })}>
          {t("Search something else")}
        </Button>
      )}
      <Cards>
        {hits.map((x) => (
          <CardLink key={`${x.source} ${x.at}`} lang="" href={opens(m, x)}>
            <H3 className={css({ display: "flex", alignItems: "center", gap: "2" })}>
              {signOf(m, x)}
              {x.title}
            </H3>
            <p>
              <Prose>{x.text}</Prose>
            </p>
            <Id>{x.at}</Id>
          </CardLink>
        ))}
      </Cards>
    </>
  );
}
