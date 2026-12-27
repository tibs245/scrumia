import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { css } from "styled-system/css";
import { rich, t } from "~/lib/language";
import { useOpenProject, useStartApart, useStartBranch, workspaceQueries } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { createStore, useStore } from "~/lib/store";
import { startAgain } from "~/steps";
import { Button, Group, Input } from "~/ui/controls";
import { Icon } from "~/ui/Icon";
import { Sheet } from "~/ui/Sheet";
import { Spec } from "~/ui/text";
import { KINDS } from "./kinds";

const starting = createStore(false);
/** From wherever one is: a branch is most often wanted when one is about to write something. */
export const openStart = () => starting.set(true);
const close = () => starting.set(false);

const choice = css({ display: "flex", alignItems: "baseline", gap: "2", py: "1", "& small": { color: "text-soft" } });

function Form() {
  const { data: w } = useQuery(workspaceQueries.all());
  const start = useStartBranch({
    onSuccess: (said) => {
      say(said);
      close();
    },
    onError: failed,
  });
  const open = useOpenProject({ onSuccess: startAgain, onError: failed });
  const startApart = useStartApart({
    onSuccess: (path) => {
      close();
      open.mutate({ path });
    },
    onError: failed,
  });
  const form = useForm({
    defaultValues: { kind: "specs", title: "", here: false, apart: false },
    onSubmit: ({ value: { kind, title, here, apart } }) =>
      (apart ? startApart : start).mutate({ kind, title, from: here ? undefined : from }),
  });
  if (!w?.git) return null;
  const [on, main] = [w.branch, w.main];
  const from = main && on !== main ? main : undefined;
  return (
    <form
      className={css({ display: "grid", gap: "5" })}
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <div className={css({ display: "grid", gap: "2" })}>
        <label htmlFor="branch-title">
          <b>{t("What are you going to work on?")}</b>
        </label>
        <form.Field name="title">
          {(f) => (
            <Input
              id="branch-title"
              required
              placeholder={t("Clearer sign-in screen")}
              value={f.state.value}
              onChange={(e) => f.handleChange(e.target.value)}
            />
          )}
        </form.Field>
      </div>
      <form.Field name="kind">
        {(f) => (
          <div className={css({ display: "grid", gap: "2" })}>
            <Group label={t("What is it for?")} shown data-kinds="">
              {Object.entries(KINDS).map(([kind, [name, icon, says]]) => (
                <Button
                  key={kind}
                  look="chip"
                  icon={icon}
                  on={f.state.value === kind}
                  title={t(says)}
                  onClick={() => f.handleChange(kind)}
                  data-kind={kind}
                >
                  {t(name)}
                </Button>
              ))}
            </Group>
            <small className={css({ color: "text-soft" })}>
              {rich("{says}. Its name will start with {kind}.", { says: t(KINDS[f.state.value]![2]), kind: <code>{f.state.value}/</code> })}
            </small>
          </div>
        )}
      </form.Field>
      {from && (
        <form.Field name="here">
          {(f) => (
            <fieldset className={css({ border: "0", p: "0" })}>
              <legend>
                <b>{t("Where does it start from?")}</b>
              </legend>
              <label className={choice}>
                <input type="radio" name="from" checked={!f.state.value} onChange={() => f.handleChange(false)} />
                <span>
                  {rich("{main}, everyone's branch", { main: <Spec>{from}</Spec> })} <small>{t("For something apart.")}</small>
                </span>
              </label>
              <label className={choice}>
                <input type="radio" name="from" checked={f.state.value} onChange={() => f.handleChange(true)} data-from-here="" />
                <span>
                  {rich("{branch}, where you are", { branch: <Spec>{on}</Spec> })}{" "}
                  <small>{t("To go on from what it already holds.")}</small>
                </span>
              </label>
            </fieldset>
          )}
        </form.Field>
      )}
      <form.Field name="apart">
        {(f) => (
          <label className={choice}>
            <input type="checkbox" checked={f.state.value} onChange={() => f.handleChange(!f.state.value)} data-apart="" />
            <span>
              {t("In a folder of its own")}{" "}
              <small>{t("To work on both at once. What you have not recorded stays in the folder where it is.")}</small>
            </span>
          </label>
        )}
      </form.Field>
      <form.Subscribe selector={({ values }) => values.apart}>
        {(apart) =>
          !apart &&
          w.changed.length > 0 && (
            <p className={css({ display: "flex", gap: "2", color: "text-soft" })}>
              <Icon name="pencil" />
              {t("What you have not recorded yet comes along.")}
            </p>
          )
        }
      </form.Subscribe>
      <div>
        <Button type="submit" look="go" icon="git-branch-plus" disabled={start.isPending || startApart.isPending}>
          {t("Start this branch")}
        </Button>
      </div>
    </form>
  );
}

/** Over whatever page one is on. */
export const StartBranch = () => (
  <Sheet open={useStore(starting)} onClose={close} size="small" sign={<Icon name="git-branch-plus" />} title={t("Start a branch")}>
    <Form />
  </Sheet>
);
