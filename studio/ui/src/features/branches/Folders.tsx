import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { css } from "styled-system/css";
import { plural, rich, t } from "~/lib/language";
import { branchQueries, useOpenProject, useRemoveFolder } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { SideFolder } from "~/lib/types";
import { startAgain } from "~/steps";
import { Button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { lot, Part, Row, Stack } from "~/ui/layout";
import { Sheet } from "~/ui/Sheet";
import { Tag } from "~/ui/Tag";
import { Id } from "~/ui/text";

const called = (f: SideFolder) => f.root.split(/[\\/]/).filter(Boolean).at(-1) ?? f.root;

function TakeAway({ f, onClose }: { f: SideFolder; onClose: () => void }) {
  const remove = useRemoveFolder({
    onSuccess: (said) => {
      say(said);
      onClose();
    },
    onError: (e) => {
      failed(e);
      onClose();
    },
  });
  return (
    <Sheet
      open
      onClose={onClose}
      size="small"
      sign={<Icon name="trash-2" />}
      title={t("Take this folder away?")}
      foot={
        <Row>
          <Button look="go" disabled={remove.isPending} onClick={() => remove.mutate({ folder: f.root, seen: f.unkept })} data-take-away="">
            {t("Take it away")}
          </Button>
          <Button onClick={onClose}>{t("Keep it")}</Button>
        </Row>
      }
    >
      <Stack>
        <p>{rich("The branch {branch} stays, with all that was recorded.", { branch: <b lang="">{f.branch}</b> })}</p>
        <Id>{f.root}</Id>
        {f.unkept.length > 0 && (
          <>
            <p>{t("These files are not kept by git. They go with the folder, for good:")}</p>
            <ul className={css({ display: "grid", gap: "1", maxHeight: "240px", overflowY: "auto" })}>
              {f.unkept.map((name) => (
                <li key={name}>
                  <Id>{name}</Id>
                </li>
              ))}
            </ul>
          </>
        )}
      </Stack>
    </Sheet>
  );
}

/** The folders git keeps side by side. With one alone, there is nothing to choose. */
export function Folders() {
  const { data } = useQuery(branchQueries.folders());
  const open = useOpenProject({ onSuccess: startAgain, onError: failed });
  const [away, setAway] = useState<SideFolder | null>(null);
  if (!data || data.length < 2) return null;
  return (
    <Part
      sign="folder-git-2"
      title={t("Folders side by side")}
      n={data.length}
      says={t("Each holds the project on its own branch. Git calls them worktrees.")}
    >
      <ul className={lot}>
        {data.map((f, i) => (
          <li
            key={f.root}
            className={css({
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "3",
              py: "3",
              px: "4",
              borderTop: i ? "1px solid" : undefined,
              borderTopColor: "border",
              bg: f.current ? "accent-surface" : undefined,
            })}
            data-folder={called(f)}
          >
            <Icon name={f.current ? "folder-open" : "folder"} className={css({ fontSize: "lg", color: "text-soft" })} />
            <Stack gap={1} className={css({ flex: "1 1 300px" })}>
              <Row>
                <b lang="">{called(f)}</b>
                {f.current && (
                  <Tag tone="key" icon="map-pin">
                    {t("You are here")}
                  </Tag>
                )}
                <Tag icon="git-branch">{f.branch ?? t("On no branch")}</Tag>
                {f.changed > 0 && (
                  <Tag tone="waits" icon="pencil">
                    {plural(f.changed, "file not recorded", "files not recorded")}
                  </Tag>
                )}
                {f.held && <Tag icon="lock">{t("Kept by a tool or an agent")}</Tag>}
                {f.gone && <Tag tone="waits">{t("No longer there")}</Tag>}
              </Row>
              <Id>{f.root}</Id>
            </Stack>
            <Row>
              {!f.current && !f.gone && (
                <Button disabled={open.isPending} onClick={() => open.mutate({ path: f.root })}>
                  {t("Open this folder")}
                </Button>
              )}
              {!f.current && !f.first && !f.held && (
                <Button
                  icon="trash-2"
                  disabled={f.changed > 0 || !f.branch}
                  title={f.changed > 0 ? t("Something is not recorded there: open it and record first.") : undefined}
                  onClick={() => setAway(f)}
                >
                  {t("Take away")}
                </Button>
              )}
            </Row>
          </li>
        ))}
      </ul>
      {away && <TakeAway f={away} onClose={() => setAway(null)} />}
    </Part>
  );
}
