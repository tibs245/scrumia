import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useId } from "react";
import { css } from "styled-system/css";
import { StartWithAgent } from "~/features/StartWithAgent";
import { t } from "~/lib/language";
import { projectQueries, useAddProject, useForgetProject, useOpenProject } from "~/lib/queries";
import { failed } from "~/lib/say";
import type { KnownProject } from "~/lib/types";
import { Card } from "~/ui/Card";
import { Button, Input } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Icon } from "~/ui/Icon";
import { Cards, Lead, measure, Part, Row, Stack, Titled } from "~/ui/layout";
import { Tag } from "~/ui/Tag";
import { H3, Id, Soft } from "~/ui/text";
import { startAgain } from "./steps";

/** The folder is shown rather than typed; its address stays possible, for whoever has it at hand. */
export function AddProject({ onOpened }: { onOpened?: () => void }) {
  const add = useAddProject({ onSuccess: onOpened, onError: failed });
  return (
    <Stack gap={3}>
      <Soft measure>{t("Choose the folder of the project on this machine. Nothing is copied, and nothing is written there.")}</Soft>
      <div>
        <Button look="go" icon="folder-open" disabled={add.isPending} onClick={() => add.mutate()} data-pick="">
          {t("Choose a folder…")}
        </Button>
      </div>
      <Fold title={t("Paste its address instead")} data-paste="">
        <OpenFolder onOpened={onOpened} />
      </Fold>
    </Stack>
  );
}

function OpenFolder({ onOpened }: { onOpened?: () => void }) {
  const id = useId();
  const open = useOpenProject({ onSuccess: onOpened, onError: failed });
  const form = useForm({ defaultValues: { path: "" }, onSubmit: ({ value }) => open.mutate({ path: value.path.trim() }) });
  return (
    <form
      className={css({ display: "grid", gap: "3", maxWidth: "76ch" })}
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <label htmlFor="folder">
        <b>{t("Folder of the project")}</b>
      </label>
      <form.Field name="path">
        {(f) => (
          <Input
            id="folder"
            required
            aria-describedby={id}
            placeholder="/path/to/project"
            autoComplete="off"
            spellCheck={false}
            value={f.state.value}
            onChange={(e) => f.handleChange(e.target.value)}
          />
        )}
      </form.Field>
      <Soft small id={id}>
        {t("In a file manager, copy the address of the folder and paste it here.")}
      </Soft>
      <div>
        <Button type="submit" look="go" disabled={open.isPending}>
          {t("Open")}
        </Button>
      </div>
    </form>
  );
}

function Known({ p }: { p: KnownProject }) {
  const open = useOpenProject({ onSuccess: startAgain, onError: failed });
  const forget = useForgetProject({ onError: failed });
  return (
    <Card data-project={p.name}>
      <H3 className={css({ display: "flex", alignItems: "center", gap: "2" })}>
        <Icon name="folder" />
        <span lang="">{p.name}</span>
      </H3>
      {p.branch && (
        <span className={css({ display: "flex", alignItems: "center", gap: "2", color: "text-soft" })}>
          <Icon name="git-branch" />
          <span lang="">{p.branch}</span>
        </span>
      )}
      <Id>{p.root}</Id>
      <Row>
        {p.open ? (
          <Tag tone="done" icon="circle-check">
            {t("On screen")}
          </Tag>
        ) : p.here ? (
          <Button look="go" disabled={open.isPending} onClick={() => open.mutate({ path: p.root })}>
            {t("Open")}
          </Button>
        ) : (
          <Tag tone="waits" icon="circle-question-mark">
            {t("The folder is not there any more")}
          </Tag>
        )}
        {!p.open && (
          <Button
            look="bare"
            title={t("The folder stays as it is: only this list forgets it.")}
            disabled={forget.isPending}
            onClick={() => forget.mutate({ root: p.root })}
          >
            {t("Take off this list")}
          </Button>
        )}
      </Row>
    </Card>
  );
}

export function ProjectsScreen() {
  const known = useQuery(projectQueries.all());
  return (
    <>
      <Titled title={t("My projects")}>
        <Lead>{t("One window for all of them. This list is yours: no project holds it.")}</Lead>
      </Titled>
      {known.isError && <p role="alert">{String(known.error)}</p>}
      <Cards>
        {known.data?.map((p) => (
          <Known key={p.root} p={p} />
        ))}
      </Cards>
      <Part sign="folder-open" title={t("Add a project")}>
        <AddProject onOpened={startAgain} />
      </Part>
      <StartWithAgent />
    </>
  );
}
/** The first screen when no project could be read where the window was started. */
export function WhichProject({ why }: { why: string }) {
  const known = useQuery(projectQueries.all());
  return (
    <>
      <Titled title={t("Which project?")}>
        <p className={measure}>{why}</p>
      </Titled>
      {Boolean(known.data?.length) && (
        <Cards>
          {known.data!.map((p) => (
            <Known key={p.root} p={p} />
          ))}
        </Cards>
      )}
      <AddProject />
      <StartWithAgent />
    </>
  );
}
