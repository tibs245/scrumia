import { css } from "styled-system/css";
import { type Draft, lacks, put } from "~/features/draft";
import { PARTS } from "~/features/editedViews";
import { plural, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import { Button } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Panel, Row, Stack } from "~/ui/layout";
import { BrickLinks } from "~/ui/links";
import { kindWord, Mark } from "~/ui/Marks";
import { Sheet } from "~/ui/Sheet";
import { Prose, Soft } from "~/ui/text";
import { AlreadyThere, type useAlready } from "./AlreadyThere";
import { type At, useDesk } from "./desk";
import { GroupForm } from "./GroupForm";
import { LineForm } from "./LineForm";
import { Parts } from "./Parts";
import { linesIn } from "./Rows";

/** With what everything said when it was opened, to go back to it. */
export type Opened = At & { before: Draft[] };

/** Said before anyone changes it: a shared brick is not only the page one came from. */
export function Reaches({ id }: { id: string }) {
  const m = useProject();
  const b = m.bricks.get(id);
  const reached = b && b.kind !== "feature" ? m.reached(b) : [];
  if (!reached.length) return null;
  return (
    <Panel className={css({ gap: "1", py: "3" })} data-reaches="">
      <Fold title={t("Shared: what you change here changes in {features}", { features: plural(reached.length, "feature") })}>
        <div className={css({ pt: "2" })}>
          <BrickLinks ids={reached} wide />
        </div>
      </Fold>
    </Panel>
  );
}

/** One thing over the page, with all there is to it: a line in full, or the whole page of a shared brick. */
export function EditSheet({
  opened,
  already,
  onClose,
}: {
  opened: Opened[];
  already: ReturnType<typeof useAlready>;
  onClose: (left: Opened[], back?: Draft[]) => void;
}) {
  const m = useProject();
  const { all, go } = useDesk();
  // What was opened may be gone since: dropped, or something already there took its place.
  const seen = opened.flatMap((at) => {
    const d = all.find((x) => x.who === at.who);
    const l = d?.lines.find((x) => x.key === at.key && !x.gone);
    const g = d?.named.find((x) => x.key === at.group);
    return d && (l || !at.key) && (g || !at.group) ? [{ at, d, l, g }] : [];
  });
  const last = seen.at(-1);
  if (!last) return null;
  const { at, d, l, g } = last;
  const some = l ? (linesIn(d, d.lines).find((x) => x.includes(l)) ?? [l]) : [];
  const left = seen.slice(0, -1).map((x) => x.at);
  const name = d.toldTitle || d.title || t("Without a name yet");
  const missing = lacks(m, d).filter((x) =>
    l ? some.some((y) => y.key === x.at) : !g || d.lines.some((y) => y.key === x.at && y.within === g.key),
  );
  const here = (key: string) => {
    const [what, n] = [key.split(" ")[0], Number(key.split(" ")[1])];
    if (what === "brick") return !l && !g && all[n] === d;
    return (l ? some : d.lines).some((x) => x.key === n);
  };
  const before = seen.at(-2);
  return (
    <Sheet
      open
      onClose={() => onClose([])}
      hue={hueOf(d.kind)}
      sign={<Mark b={d} size="big" />}
      over={<b>{l || g ? name : kindWord(d.kind)}</b>}
      title={l ? t(PARTS[l.view][3]) : g ? t("A group of rules") : <Prose>{name}</Prose>}
      back={
        before && {
          says: t("Back to “{name}”", { name: before.g?.toldTitle || before.g?.title || before.d.title }),
          go: () => onClose(left),
        }
      }
      foot={
        <Stack gap={2}>
          {missing.length > 0 && (
            <Soft small data-lacks="">
              {t("Still to do:")} {missing.map((x) => x.says).join(". ")}.
            </Soft>
          )}
          <Row>
            <Button look="go" icon="check" onClick={() => onClose(left)} data-done="">
              {t("Done")}
            </Button>
            <Button look="bare" onClick={() => onClose(left, at.before)} data-cancel="">
              {t("Cancel")}
            </Button>
            <Soft small className={css({ flex: "1 1 20ch" })}>
              {t("It joins what the page has to save.")}
            </Soft>
          </Row>
        </Stack>
      }
    >
      <div
        key={`${at.who} ${at.key} ${at.group}`}
        className={css({ display: "contents" })}
        data-editing={l ? "line" : g ? "group" : "brick"}
      >
        <Reaches id={d.id} />
        {l ? <LineForm d={d} some={some} onChange={(now) => go(put(all, d, now))} /> : g ? <GroupForm d={d} g={g} /> : <Parts d={d} />}
        <AlreadyThere some={already.some.filter((x) => here(x.key))} how={already.how} all={all} onAll={go} />
      </div>
    </Sheet>
  );
}
