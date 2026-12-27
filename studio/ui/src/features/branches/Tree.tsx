import { Menu as Ark } from "@ark-ui/react/menu";
import { Portal } from "@ark-ui/react/portal";
import { useQuery } from "@tanstack/react-query";
import { useInView } from "motion/react";
import { useRef, useState } from "react";
import { css } from "styled-system/css";
import { isJoined, KINDS, kindOf, type Twig, treeOf } from "~/features/kinds";
import { SwitchTo } from "~/features/SwitchTo";
import { cx } from "~/lib/cx";
import { dayOf, number, plural, t } from "~/lib/language";
import { branchQueries, useAddFolder, useDeleteBranch, useOpenProject } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { reason } from "~/lib/told";
import type { Branch, Workspace } from "~/lib/types";
import { branchAt, go } from "~/router";
import { startAgain } from "~/steps";
import { Button, Group } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { lot, Row, Stack } from "~/ui/layout";
import { Go } from "~/ui/links";
import { choice, sheet } from "~/ui/menu";
import { Tag } from "~/ui/Tag";
import { None, Soft, Unseen } from "~/ui/text";

/** What a branch changes in the specs, in a few figures. Read once it comes on screen: a project may have many. */
function InShort({ name }: { name: string }) {
  const at = useRef<HTMLDivElement>(null);
  const seen = useInView(at, { once: true });
  const { data, error } = useQuery({ ...branchQueries.detail(name), enabled: seen });
  return (
    <div ref={at} className={css({ minHeight: "7" })}>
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

const DELETE = "delete";
const APART = "apart";
/** What one does less often to a branch, out of the way of what it says. */
function More({ b }: { b: Branch }) {
  const open = useOpenProject({ onSuccess: startAgain, onError: failed });
  const apart = useAddFolder({ onSuccess: (path) => open.mutate({ path }), onError: failed });
  const remove = useDeleteBranch({ onSuccess: say, onError: failed });
  return (
    <Ark.Root
      positioning={{ placement: "bottom-end" }}
      onSelect={({ value }) => {
        if (value === DELETE) remove.mutate({ name: b.name });
        else if (value === APART) apart.mutate({ name: b.name });
        else go(value);
      }}
    >
      <Ark.Trigger asChild>
        <Button icon="chevron-down" disabled={apart.isPending || remove.isPending} data-more="">
          {t("More")}
          <Unseen> {b.name}</Unseen>
        </Button>
      </Ark.Trigger>
      <Portal>
        <Ark.Positioner>
          <Ark.Content className={sheet}>
            {!b.main && (
              <Ark.Item value={branchAt(b.name)} className={choice}>
                <Icon name="eye" />
                {t("See what it changes")}
              </Ark.Item>
            )}
            {!b.current && !b.folder && (
              <Ark.Item value={APART} className={choice}>
                <Icon name="folder-git-2" />
                {t("Open it in a folder of its own")}
              </Ark.Item>
            )}
            {!b.current && !b.main && b.local && !b.folder && (
              <Ark.Item value={DELETE} className={choice}>
                <Icon name="trash-2" />
                {t("Delete it from this machine")}
              </Ark.Item>
            )}
          </Ark.Content>
        </Ark.Positioner>
      </Portal>
    </Ark.Root>
  );
}

function Counted({ b, main }: { b: Branch; main: string }) {
  if (b.main) return null;
  const says = (icon: string, n: number, title: string) =>
    n > 0 && (
      <span className={css({ display: "inline-flex", alignItems: "center" })} title={title}>
        <Icon name={icon} />
        <span aria-hidden="true">{number(n)}</span>
        <Unseen>{title}</Unseen>
      </span>
    );
  return (
    <>
      {says("arrow-up", b.ahead, t("{changes} that {main} does not have", { changes: plural(b.ahead, "record"), main }))}
      {says("arrow-down", b.behind, t("{changes} of {main} that it does not have", { changes: plural(b.behind, "record"), main }))}
    </>
  );
}

const line = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "4",
  rowGap: "2",
  py: "3",
  px: "4",
  "&[data-current]": { bg: "accent-surface", boxShadow: "inset 4px 0 0 var(--accent)" },
});
const twigs = css({ ml: "6", borderLeft: "2px solid", borderLeftColor: "border-strong" });

function Line({ b, w }: { b: Branch; w: Workspace }) {
  const kind = kindOf(b.name);
  return (
    <div className={line} data-branch={b.name} data-current={b.current || undefined}>
      <Icon
        name={kind ? KINDS[kind]![1] : b.main ? "users" : "git-branch"}
        className={css({ fontSize: "lg", color: b.current ? "accent" : "text-soft" })}
      />
      <Stack gap={1} className={css({ flex: "1 1 320px" })}>
        <Row>
          <b className={css({ overflowWrap: "anywhere" })} lang="">
            {b.main ? b.name : <Go href={branchAt(b.name)}>{b.name}</Go>}
          </b>
          {b.current && (
            <Tag tone="key" icon="map-pin">
              {t("You are here")}
            </Tag>
          )}
          {b.main && <Tag>{t("Everyone's branch")}</Tag>}
          {b.folder && (
            <Tag icon="folder-git-2" title={b.folder}>
              {t("Open in {folder}", { folder: b.folder.split(/[\\/]/).at(-1)! })}
            </Tag>
          )}
          {!b.published && <Tag icon="monitor">{t("On this machine only")}</Tag>}
        </Row>
        <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", fontSize: "sm", color: "text-soft" })}>
          <span>
            <span lang="">{b.who}</span>, {dayOf(b.when)}
          </span>
          <Counted b={b} main={w.main ?? ""} />
        </div>
        {!b.main && b.ahead > 0 && <InShort name={b.name} />}
      </Stack>
      <Row>
        {!b.current && !b.folder && <SwitchTo name={b.name} blocked={w.changed.length > 0} />}
        {!(b.main && (b.current || b.folder)) && <More b={b} />}
      </Row>
    </div>
  );
}
const Twigs = ({ all, w }: { all: Twig[]; w: Workspace }) => (
  <ul className={css({ "& > li": { borderTop: "1px solid", borderTopColor: "border" } })}>
    {all.map(({ b, twigs: under }) => (
      <li key={b.name}>
        <Line b={b} w={w} />
        {under.length > 0 && (
          <div className={twigs}>
            <Twigs all={under} w={w} />
          </div>
        )}
      </li>
    ))}
  </ul>
);

const REST = "";
/** The branches as they grew: everyone's first, and each under the one it goes on from. */
export function Tree({ all, w }: { all: Branch[]; w: Workspace }) {
  const [kind, setKind] = useState<string | null>(null);
  const main = all.find((b) => b.main);
  const others = all.filter((b) => !b.main);
  const counts = Map.groupBy(others, (b) => kindOf(b.name) ?? REST);
  const kept = others.filter((b) => kind === null || (kindOf(b.name) ?? REST) === kind);
  const [joined, going] = [kept.filter(isJoined), kept.filter((b) => !isJoined(b))];
  const chip = (value: string | null, name: string, icon: string, n: number) => (
    <Button key={value ?? "all"} look="chip" icon={icon} on={kind === value} onClick={() => setKind(value)} data-only={value ?? "all"}>
      {name} <small>{number(n)}</small>
    </Button>
  );
  return (
    <Stack gap={5}>
      {counts.size > 1 && (
        <Group label={t("Show")} shown>
          {chip(null, t("All"), "git-branch", others.length)}
          {Object.entries(KINDS)
            .filter(([k]) => counts.has(k))
            .map(([k, [name, icon]]) => chip(k, t(name), icon, counts.get(k)!.length))}
          {counts.has(REST) && chip(REST, t("Others"), "tag", counts.get(REST)!.length)}
        </Group>
      )}
      <div className={lot} data-branches="">
        {main && <Line b={main} w={w} />}
        {going.length > 0 && (
          <div className={cx(main && twigs)}>
            <Twigs all={treeOf(all, going)} w={w} />
          </div>
        )}
      </div>
      {!going.length && <None>{t("No branch under way.")}</None>}
      {joined.length > 0 && (
        <Fold
          title={t("{n} with nothing left to bring: {main} holds all they say", { n: number(joined.length), main: w.main ?? "" })}
          data-joined=""
        >
          <div className={lot}>
            <Twigs all={treeOf(all, joined)} w={w} />
          </div>
        </Fold>
      )}
    </Stack>
  );
}
