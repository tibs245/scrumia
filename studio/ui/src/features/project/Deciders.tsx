import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { css } from "styled-system/css";
import { rich, t } from "~/lib/language";
import { useProject } from "~/lib/model";
import { useSayWhoDecides } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Decider } from "~/lib/types";
import { live } from "~/lib/window";
import { Person } from "~/ui/Avatar";
import { Card } from "~/ui/Card";
import { Button, Group, Input, Select } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Cards, Row, Stack } from "~/ui/layout";
import { Sheet } from "~/ui/Sheet";
import { DOMAIN } from "~/ui/states";
import { Tag } from "~/ui/Tag";
import { Soft } from "~/ui/text";

/** From which impact someone is asked. */
const FROM: Record<Decider["from"], string> = {
  low: "Every question",
  medium: "Medium and high impact",
  high: "High impact only",
};

function OfDecider({ who, onSave, onClose, busy }: { who?: Decider; onSave: (d: Decider) => void; onClose: () => void; busy: boolean }) {
  const form = useForm({
    defaultValues: who ?? ({ login: "", domains: [], from: "low" } as Decider),
    onSubmit: ({ value }) => onSave({ ...value, login: value.login.trim().replace(/^@/, "") }),
  });
  return (
    <form
      className={css({ display: "grid", gap: "4" })}
      data-decider=""
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="login">
        {(f) => (
          <label className={css({ display: "grid", gap: "2", maxWidth: "40ch" })}>
            <b>{t("GitHub account")}</b>
            <Input
              name="login"
              required
              autoComplete="off"
              spellCheck={false}
              value={f.state.value}
              onChange={(e) => f.handleChange(e.currentTarget.value)}
            />
          </label>
        )}
      </form.Field>
      <form.Field name="domains">
        {(f) => (
          <Stack gap={2}>
            <b>{t("Decides on")}</b>
            <Group label={t("Decides on")}>
              <Button look="chip" on={!f.state.value.length} onClick={() => f.handleChange([])}>
                {t("Everything")}
              </Button>
              {Object.entries(DOMAIN).map(([k, [name, icon]]) => (
                <Button
                  key={k}
                  look="chip"
                  icon={icon}
                  on={f.state.value.includes(k)}
                  onClick={() => f.handleChange((all) => (all.includes(k) ? all.filter((x) => x !== k) : [...all, k]))}
                  data-domain={k}
                >
                  {t(name)}
                </Button>
              ))}
            </Group>
          </Stack>
        )}
      </form.Field>
      <form.Field name="from">
        {(f) => (
          <Select label={t("Asked about")} value={f.state.value} onChange={(e) => f.handleChange(e.currentTarget.value as Decider["from"])}>
            {Object.entries(FROM).map(([k, name]) => (
              <option key={k} value={k}>
                {t(name)}
              </option>
            ))}
          </Select>
        )}
      </form.Field>
      <Row>
        <Button type="submit" look="go" disabled={busy}>
          {t("Save")}
        </Button>
        <Button look="bare" onClick={onClose}>
          {t("Cancel")}
        </Button>
      </Row>
    </form>
  );
}

/** Whom to ask, and about what. It helps those who contribute; what git lets them do is settled on GitHub. */
export function Deciders() {
  const all = useProject().data.deciders;
  const [open, setOpen] = useState<string | null>(null);
  const write = useSayWhoDecides({
    onSuccess: () => {
      setOpen(null);
      say(t("Saved in the project. Record and send it so that the others see it."));
    },
    onError: failed,
  });
  const save = (former: string) => (d: Decider) =>
    write.mutate({ all: former ? all.map((x) => (x.login === former ? d : x)) : [...all, d] });
  return (
    <>
      <Soft measure>
        {t("An agent that hesitates knows whom to ask, and each question shows it. It locks nothing: anyone may still answer.")}
      </Soft>
      {!all.length && <p>{t("Nobody is named yet: every question waits for anyone.")}</p>}
      <Cards>
        {all.map((d) => (
          <Card key={d.login} data-who={d.login}>
            <b>
              <Person login={d.login} />
            </b>
            <Row className={css({ columnGap: "2" })}>
              {d.domains.length ? (
                d.domains.map((x) => (
                  <Tag key={x} tone="hued" hue={DOMAIN[x]?.[2]} icon={DOMAIN[x]?.[1]}>
                    {t(DOMAIN[x]?.[0] ?? x)}
                  </Tag>
                ))
              ) : (
                <Tag>{t("Everything")}</Tag>
              )}
            </Row>
            <Soft>{t(FROM[d.from])}</Soft>
            {live && (
              <Row>
                <Button look="soft" icon="pencil" onClick={() => setOpen(d.login)}>
                  {t("Change")}
                </Button>
                <Button
                  look="bare"
                  disabled={write.isPending}
                  onClick={() => write.mutate({ all: all.filter((x) => x.login !== d.login) })}
                  data-remove=""
                >
                  {t("Take off")}
                </Button>
              </Row>
            )}
          </Card>
        ))}
      </Cards>
      <Sheet
        open={open != null}
        onClose={() => setOpen(null)}
        size="small"
        sign={<Icon name={open ? "user" : "user-plus"} className={css({ fontSize: "xl" })} />}
        title={open || t("Add someone")}
      >
        <OfDecider
          key={open}
          who={all.find((d) => d.login === open)}
          onSave={save(open ?? "")}
          onClose={() => setOpen(null)}
          busy={write.isPending}
        />
      </Sheet>
      {live && (
        <div>
          <Button look="soft" icon="user-plus" onClick={() => setOpen("")} data-add-decider="">
            {t("Add someone")}
          </Button>
        </div>
      )}
      <Soft small>{rich("Kept in {file}.", { file: <code>specs/deciders.md</code> })}</Soft>
    </>
  );
}
