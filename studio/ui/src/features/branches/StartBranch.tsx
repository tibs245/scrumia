import { useForm } from "@tanstack/react-form";
import { css } from "styled-system/css";
import { t } from "~/lib/language";
import { useStartBranch, useSwitchBranch } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import { Button, Input } from "~/ui/controls";
import { Soft } from "~/ui/text";

export function StartBranch() {
  const start = useStartBranch({
    onSuccess: (said) => {
      say(said);
      form.reset();
    },
    onError: failed,
  });
  const form = useForm({ defaultValues: { title: "" }, onSubmit: ({ value }) => start.mutate(value) });
  return (
    <form
      className={css({ display: "grid", gap: "3", maxWidth: "76ch" })}
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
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
      <Soft small>{t("The name of the branch is made from it. What you have not recorded yet comes along.")}</Soft>
      <div>
        <Button type="submit" look="go" icon="git-branch-plus" disabled={start.isPending}>
          {t("Start this branch")}
        </Button>
      </div>
    </form>
  );
}
/** Changing branch replaces the files: what is not recorded must be, before. */
export function SwitchTo({ name, blocked }: { name: string; blocked: boolean }) {
  const change = useSwitchBranch({ onSuccess: say, onError: failed });
  return (
    <Button
      disabled={change.isPending || blocked}
      title={blocked ? t("Record your changes first: they would be left behind.") : undefined}
      onClick={() => change.mutate({ name })}
    >
      {t("Work on this one")}
    </Button>
  );
}
