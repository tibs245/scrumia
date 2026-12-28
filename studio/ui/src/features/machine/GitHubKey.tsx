import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { githubQueries, useForgetGitHubKey, useKeepGitHubKey } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { Button, Input } from "~/ui/controls";
import { Fold } from "~/ui/Fold";
import { Part, Row, Stack } from "~/ui/layout";
import { outside } from "~/ui/links";
import { Tag } from "~/ui/Tag";
import { H3, Prose, Soft } from "~/ui/text";
import { HELD, KEYS } from "./tools";

/** Pasted once, never shown again: the page forgets it as soon as it is kept. */
function GiveKey() {
  const keep = useKeepGitHubKey({
    onSuccess: (who) => say(t("The key works, and is kept. GitHub knows you as {who}.", { who })),
    onError: failed,
  });
  const form = useForm({
    defaultValues: { key: "" },
    onSubmit: ({ value, formApi }) => keep.mutate({ key: value.key }, { onSuccess: () => formApi.reset() }),
  });
  return (
    <form
      className={css({ display: "grid", gap: "3", maxWidth: "76ch" })}
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="key">
        {(f) => (
          <label className={css({ display: "grid", gap: "1" })}>
            <b>{t("Paste the key here")}</b>
            <Input
              type="password"
              required
              autoComplete="off"
              spellCheck={false}
              value={f.state.value}
              onChange={(e) => f.handleChange(e.target.value)}
            />
          </label>
        )}
      </form.Field>
      <Soft small>{t("It is tried on GitHub, then kept by your system with your passwords. No file of the project holds it.")}</Soft>
      <div>
        <Button type="submit" look="go" disabled={keep.isPending}>
          {t("Try it and keep it")}
        </Button>
      </div>
    </form>
  );
}

/** Nothing is sent to know who holds the key: a key too old is told when it is used. */
export function GitHubKey() {
  const { data: holder, isLoading } = useQuery(githubQueries.key());
  const forget = useForgetGitHubKey({ onSuccess: () => say(t("The key is removed from this machine.")), onError: failed });
  return (
    <Part
      sign="key-round"
      title={t("Your GitHub account")}
      says={t("To read the tickets and propose a branch. The rest works without it.")}
    >
      {!isLoading && (
        <Row data-key={holder ?? "none"}>
          <Tag tone={holder ? "done" : "waits"} icon={holder ? "check" : "triangle-alert"}>
            {holder ? t("Key found") : t("No key")}
          </Tag>
          <span>
            <Prose>{t(holder ? HELD[holder] : "Give one below, or sign in with GitHub's own command: `gh auth login`.")}</Prose>
          </span>
          {holder === "studio" && (
            <Button look="chip" icon="trash-2" disabled={forget.isPending} onClick={() => forget.mutate(undefined)}>
              {t("Remove this key")}
            </Button>
          )}
        </Row>
      )}
      <Fold title={holder ? t("Give another key") : t("Give a key")} open={!isLoading && !holder}>
        <Stack>
          <p>{t("Create the key on GitHub: the page opens with the rights already chosen. Then paste it here.")}</p>
          <div className={css({ display: "grid", gap: "6", gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))" })}>
            {KEYS.map((k) => (
              <div key={k.name} className={css({ display: "grid", gap: "3", alignContent: "start" })}>
                <H3>{t(k.name)}</H3>
                <p>{t(k.when)}</p>
                <dl className={css({ display: "grid", gap: "2", "& dt": { fontWeight: "medium" }, "& dd": { color: "text-soft" } })}>
                  {k.rights.map(([right, why]) => (
                    <div key={right}>
                      <dt>{t(right)}</dt>
                      <dd>
                        <Prose>{t(why)}</Prose>
                      </dd>
                    </div>
                  ))}
                </dl>
                <a {...outside(k.address)} className={css({ color: "accent", textDecoration: "underline" })}>
                  {t("Create it on GitHub")}
                </a>
              </div>
            ))}
          </div>
          <Soft measure>{t("This key does not serve to send and receive your branches: git does that with its own account.")}</Soft>
          <GiveKey />
        </Stack>
      </Fold>
    </Part>
  );
}
