import { css } from "styled-system/css";
import { Labelled, Words } from "~/features/bits";
import { type Draft, isCoded, type Line, line, type Named, ORDER, put, toldIn } from "~/features/draft";
import { PARTS } from "~/features/editedViews";
import { languageName, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { Button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { lot, Panel, Row, Stack } from "~/ui/layout";
import { VIEW_ICON } from "~/ui/states";
import { H3, Soft } from "~/ui/text";
import { Choose } from "./Choose";
import { useDesk } from "./desk";
import { without } from "./LineForm";
import { LineRow, linesIn, sentenceOf } from "./Rows";

/** One group whole: what it is called, what it holds, and what may be added to it, moved into it or taken away. */
export function GroupForm({ d, g }: { d: Draft; g: Named }) {
  const m = useProject();
  const { all, go } = useDesk();
  const change = (now: Draft) => go(put(all, d, now));
  const set = (more: Partial<Named>) => change({ ...d, named: d.named.map((x) => (x === g ? { ...g, ...more } : x)) });
  const language = toldIn(m);
  const translated = d.toldTitle != null;
  const mine = d.lines.filter((l) => l.within === g.key);
  // What proves its rules is read with them, though the file keeps it apart.
  const checks = d.lines.filter((l) => l.view === "Criteria" && l.proves.some((p) => mine.some((x) => x.key === p)));
  const views = ORDER[d.kind].filter((v) => v !== "Why" && v !== "Scope" && v !== "Criteria");
  const others = d.lines.filter((l) => !l.gone && l.within !== g.key && (views as string[]).includes(l.view));
  const add = (more: Line) => go(put(all, d, { ...d, lines: [...d.lines, more] }), { who: d.who, key: more.key });
  const rows = (some: Line[]) => linesIn(d, some).map((x) => <LineRow key={x[0]!.key} d={d} some={x} alone />);
  const undone = (now: Draft): Draft => ({
    ...now,
    named: now.named.filter((x) => x !== g),
    lines: now.lines.map((l) => (l.within === g.key ? { ...l, within: null } : l)),
  });
  return (
    <Stack gap={5}>
      <Panel className={css({ gap: "4" })}>
        <Labelled
          says={translated && m.main ? t("Its name, in {language}", { language: languageName(m.main) }) : t("Its name")}
          note={t("Two to five plain words: what one finds there.")}
        >
          <Words value={g.title} autoFocus={!g.name && !g.title} onType={(title) => set({ title })} data-group-title="" />
        </Labelled>
        {translated && (
          <Labelled says={t("Its name, in {language}", { language: languageName(m.reader()) })}>
            <Words value={g.toldTitle} onType={(toldTitle) => set({ toldTitle })} />
          </Labelled>
        )}
        {language && (
          <Labelled
            says={t("In short, in {language}", { language: languageName(language) })}
            note={t("One sentence: what one finds in it.")}
          >
            <Words value={g.says} onType={(says) => set({ says })} />
          </Labelled>
        )}
      </Panel>
      <Stack>
        <H3>{t("What this group holds")}</H3>
        {mine.length ? (
          <div className={lot}>{rows(mine)}</div>
        ) : (
          <Soft>{t("Nothing yet. Write a rule, or bring one that is already there.")}</Soft>
        )}
        <Row data-add-to-group="">
          {views.map((v) => (
            <Button key={v} look="chip" icon="plus" onClick={() => add(line(v, { within: g.key }))} data-add-view={v}>
              {t(PARTS[v][2])}
            </Button>
          ))}
          <Button
            look="chip"
            icon="plus"
            disabled={!mine.some((l) => !l.gone)}
            onClick={() =>
              add(
                line("Criteria", {
                  proves: mine
                    .filter((l) => !l.gone && !isCoded(l.view))
                    .slice(0, 1)
                    .map((l) => l.key),
                }),
              )
            }
            data-add-view="Criteria"
          >
            {t(PARTS.Criteria[2])}
          </Button>
        </Row>
        {others.length > 0 && (
          <Choose
            within
            says={t("Bring here a line already written in this page")}
            hint={t("Bring here a line already written in this page")}
            all={others.map((l) => ({
              value: String(l.key),
              name: sentenceOf(d, l).replaceAll("`", ""),
              note: t(PARTS[l.view][3]),
              sign: <Icon name={VIEW_ICON[l.view]} />,
              group: d.named.find((x) => x.key === l.within)?.title || t("In no group"),
            }))}
            onPick={(key) => change({ ...d, lines: d.lines.map((l) => (String(l.key) === key ? { ...l, within: g.key } : l)) })}
          />
        )}
      </Stack>
      {checks.length > 0 && (
        <Stack>
          <H3>{t("What proves it")}</H3>
          <div className={lot}>{rows(checks)}</div>
        </Stack>
      )}
      <Row>
        <Button look="bare" icon="undo-2" onClick={() => change(undone(d))} data-ungroup="">
          {t("Undo the group, keep its rules")}
        </Button>
        {mine.length > 0 && (
          <Button look="bare" icon="trash-2" onClick={() => change(undone(without(d, mine)))} data-drop-group="">
            {t("Take the group away with its rules")}
          </Button>
        )}
      </Row>
    </Stack>
  );
}
