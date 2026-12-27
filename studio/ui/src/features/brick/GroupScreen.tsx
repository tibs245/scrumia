import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { hueOf } from "~/lib/preferences";
import { live } from "~/lib/window";
import { LinkButton } from "~/ui/controls";
import { band, beside, lot, Row, Stack } from "~/ui/layout";
import { Framed } from "~/ui/Marks";
import { Missing } from "~/ui/Missing";
import { H1, H2, None, Prose } from "~/ui/text";
import { Place } from "./Place";
import { Told } from "./Subjects";
import { linesOf, subjectsOf } from "./sorting";

/** The rules a brick keeps together under one name, whole, with what proves them. */
export function GroupScreen({ at }: { at: string }) {
  const m = useProject();
  const [id = "", group = ""] = at.split(".");
  const b = m.bricks.get(id);
  if (!b?.groups.some((g) => g.name === group)) return <Missing id={at} />;
  const [name, says] = m.groupWords(b, group);
  const lines = linesOf(m, b, [], { summed: true, off: new Set(), drawn: [], replaced: true });
  const mine = subjectsOf(m, lines, [b], []).find((s) => s.group === group)?.lines ?? [];
  return (
    <>
      <div className={band({ size: "page" })} data-hue={hueOf(b.kind)} data-band="">
        <Framed kind={b.kind} icon="layers" size="huge" />
        <Stack gap={2} className={beside}>
          <Row>
            <b>{t("A group of rules")}</b>
          </Row>
          <H1 lang="">
            <Prose>{name}</Prose>
          </H1>
          {says && (
            <p lang="">
              <Prose>{says}</Prose>
            </p>
          )}
        </Stack>
        {live && !b.module && (
          <LinkButton look="go" icon="pencil" href={`#/edit/${b.id}.@${group}`} data-edit="">
            {t("Edit")}
          </LinkButton>
        )}
      </div>
      <Place b={b} group={group} />
      <section className={css({ display: "grid", gap: "3" })}>
        <H2>{t("What this group holds")}</H2>
        {mine.length ? (
          <div className={lot} data-in-group={group}>
            <Told here={b} b={b} lines={mine} open={false} />
          </div>
        ) : (
          <None>{t("Nothing yet.")}</None>
        )}
      </section>
    </>
  );
}
