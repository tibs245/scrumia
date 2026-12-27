import { useQuery } from "@tanstack/react-query";
import { useInView } from "motion/react";
import { useRef } from "react";
import { css } from "styled-system/css";
import { StartBranch, SwitchTo } from "~/features/StartBranch";
import { dayOf, plural, rich, t } from "~/lib/language";
import { branchQueries, workspaceQueries } from "~/lib/queries";
import { reason } from "~/lib/told";
import type { Branch, Workspace } from "~/lib/types";
import { branchAt } from "~/router";
import { Card } from "~/ui/Card";
import { LinkButton } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Cards, Lead, Part, Row, Titled } from "~/ui/layout";
import { Tag } from "~/ui/Tag";
import { H3, None, Soft } from "~/ui/text";
import { Clashes } from "./Clashes";
import { Moves } from "./Moves";

/** What a branch changes in the specs, in three figures. Read once it comes on screen: a project may have many. */
function InShort({ name }: { name: string }) {
  const at = useRef<HTMLDivElement>(null);
  const seen = useInView(at, { once: true });
  const { data, error } = useQuery({ ...branchQueries.detail(name), enabled: seen });
  return (
    <div ref={at} className={css({ minHeight: "8" })}>
      {error ? (
        <Soft small>{reason(error)}</Soft>
      ) : !data ? (
        <Soft small>{t("Reading what it changes…")}</Soft>
      ) : (
        <Row>
          {data.waiting.length > 0 && (
            <Tag tone="waits" icon="circle-question-mark">
              {plural(data.waiting.length, "decision to take", "decisions to take")}
            </Tag>
          )}
          {data.decisions.length > 0 && <Tag icon="scale">{plural(data.decisions.length, "decision changed", "decisions changed")}</Tag>}
          {data.contradictions.length > 0 && (
            <Tag tone="waits" icon="triangle">
              {plural(data.contradictions.length, "contradiction")}
            </Tag>
          )}
          <Tag icon="pencil">{data.bricks.length ? plural(data.bricks.length, "spec changed", "specs changed") : t("No spec changed")}</Tag>
        </Row>
      )}
    </div>
  );
}

const apart = (b: Branch, main: string) =>
  [
    b.ahead && t("It has {changes} of its own.", { changes: plural(b.ahead, "record") }),
    b.behind && t("`{main}` has moved on by {changes}.", { main, changes: plural(b.behind, "record") }),
  ]
    .filter(Boolean)
    .join(" ")
    .replaceAll("`", "");

function BranchCard({ b, w }: { b: Branch; w: Workspace }) {
  return (
    <Card data-branch={b.name} className={b.current ? css({ borderColor: "accent", borderWidth: "2px" }) : undefined}>
      <H3 className={css({ display: "flex", alignItems: "center", gap: "2", overflowWrap: "anywhere" })}>
        <Icon name="git-branch" />
        <span lang="">{b.name}</span>
      </H3>
      <Row>
        {b.current && (
          <Tag tone="done" icon="map-pin">
            {t("You are here")}
          </Tag>
        )}
        {b.main && <Tag icon="users">{t("Everyone's branch")}</Tag>}
        {!b.published && <Tag icon="monitor">{t("On this machine only")}</Tag>}
      </Row>
      <Soft small>
        {rich("{who}, {day}.", { who: <span lang="">{b.who}</span>, day: dayOf(b.when) })} {!b.main && apart(b, w.main ?? "")}
      </Soft>
      {!b.main && <InShort name={b.name} />}
      <Row>
        {!b.main && (
          <LinkButton href={branchAt(b.name)} icon="eye">
            {t("See what it changes")}
          </LinkButton>
        )}
        {!b.current && <SwitchTo name={b.name} blocked={w.changed.length > 0} />}
      </Row>
    </Card>
  );
}

export function BranchesScreen() {
  const work = useQuery(workspaceQueries.all());
  const all = useQuery({ ...branchQueries.all(), enabled: work.data?.git === true });
  const title = (
    <Titled title={t("Branches")}>
      <Lead>
        {t(
          "A branch is a copy where one can work without disturbing anyone. What it changes reaches the others only once it is proposed and accepted.",
        )}
      </Lead>
    </Titled>
  );
  const w = work.data;
  if (work.error)
    return (
      <>
        {title}
        <None>{reason(work.error)}</None>
      </>
    );
  if (!w)
    return (
      <>
        {title}
        <Soft>{t("Reading the branches…")}</Soft>
      </>
    );
  if (!w.git)
    return (
      <>
        {title}
        <None>{t("This project is not kept in git, so it has no branch.")}</None>
      </>
    );
  return (
    <>
      {title}
      <Clashes w={w} />
      <Moves key={w.branch} w={w} mine={all.data?.find((b) => b.current)} />
      <Part sign="git-branch" title={t("All the branches")} n={all.data?.length} says={t("As last received. The most recent first.")}>
        {all.error && <None>{reason(all.error)}</None>}
        <Cards>
          {all.data?.map((b) => (
            <BranchCard key={b.name} b={b} w={w} />
          ))}
        </Cards>
      </Part>
      <Part sign="git-branch-plus" title={t("Start a branch")}>
        <StartBranch />
      </Part>
    </>
  );
}
