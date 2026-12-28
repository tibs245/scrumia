import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { css } from "styled-system/css";
import { rich, t } from "~/lib/language";
import { toolQueries } from "~/lib/queries";
import { say } from "~/lib/say";
import { reason } from "~/lib/told";
import type { Tool } from "~/lib/types";
import { Button } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Lead, Panel, Part, Row, Stack, Titled } from "~/ui/layout";
import { Tag } from "~/ui/Tag";
import { H3, Soft } from "~/ui/text";
import { GitHubKey } from "./GitHubKey";
import { MAY, STATES, USED_FOR } from "./tools";

function Cure({ command }: { command: string }) {
  const written = useRef<HTMLElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      say(t("{command} is copied. Paste it in a terminal.", { command }));
    } catch {
      if (written.current) getSelection()?.selectAllChildren(written.current);
      say(t("Copying was refused here. The text is selected: copy it with the keyboard."));
    }
  };
  return (
    <Row>
      <code ref={written} className={css({ py: "2", px: "3", borderRadius: "sm", bg: "surface-sunken", overflowWrap: "anywhere" })}>
        {command}
      </code>
      <Button look="chip" icon="copy" aria-label={t("Copy {command}", { command })} onClick={() => void copy()}>
        {t("Copy")}
      </Button>
    </Row>
  );
}

function OneTool({ tool }: { tool: Tool }) {
  const [label, tone, icon, todo] = STATES[tool.state];
  const [title, what] = USED_FOR[tool.name]!;
  return (
    <Panel aria-label={t(title)} data-tool={tool.name} data-state={tool.state}>
      <Stack gap={2}>
        <Row>
          <H3>{t(title)}</H3>
          <Tag tone={tone} icon={icon}>
            {t(label)}
          </Tag>
          <Soft small>
            <code>{tool.name}</code> {tool.version}
          </Soft>
        </Row>
        <p>{t(what)}</p>
        {todo && <p>{t(tool.cure ? todo : "Install it from its site, then come back here.")}</p>}
        {tool.cure && <Cure command={tool.cure} />}
      </Stack>
    </Panel>
  );
}

/** What this machine lets the studio do: nothing here belongs to a project. */
export function MachineScreen() {
  const { data, error, isFetching, refetch } = useQuery(toolQueries.all());
  return (
    <>
      <Titled title={t("This machine")}>
        <Lead>{t("The studio works alone to read and write the specs. For the rest, it uses commands you install.")}</Lead>
      </Titled>
      <Part
        sign="terminal"
        title={t("The commands it uses")}
        action={
          <Button icon="refresh-cw" disabled={isFetching} onClick={() => void refetch()}>
            {t("Check again")}
          </Button>
        }
      >
        {error && <p role="alert">{reason(error)}</p>}
        {!data && !error && <Soft>{t("Looking at this machine…")}</Soft>}
        <Stack>
          {data?.map((tool) => (
            <OneTool key={tool.name} tool={tool} />
          ))}
        </Stack>
      </Part>
      <GitHubKey />
      <Part sign="shield-check" title={t("What it may do here")}>
        <ul className={css({ display: "grid", gap: "4" })}>
          {MAY.map(([icon, title, says]) => (
            <li key={title} className={css({ display: "flex", gap: "3", alignItems: "start" })}>
              <Icon name={icon} className={css({ flex: "none", mt: "1" })} />
              <div className={css({ maxWidth: "76ch" })}>
                <b>{t(title)}</b>
                <p>{t(says)}</p>
              </div>
            </li>
          ))}
        </ul>
        <Soft measure>
          {rich(
            "On a Mac, the system asks before the studio reads {documents} or {desktop}. A no is changed in System Settings, Privacy & Security.",
            {
              documents: <b>{t("Documents")}</b>,
              desktop: <b>{t("the Desktop")}</b>,
            },
          )}
        </Soft>
      </Part>
    </>
  );
}
