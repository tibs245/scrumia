import { useState } from "react";
import { css } from "styled-system/css";
import { told } from "~/features/offers";
import { rich, t } from "~/lib/language";
import { useSetUpModule } from "~/lib/queries";
import { failed, say } from "~/lib/say";
import type { Folder, Offer, Setting, SettingValue } from "~/lib/types";
import { live } from "~/lib/window";
import { Button, Input, Select } from "~/ui/controls";
import { Stack } from "~/ui/layout";
import { H3, Soft } from "~/ui/text";
import { CONFIG, changesOf, saidOf } from "./modules";

const usually = (o: Offer, s: Setting) => (s.usual == null ? null : t("Usually: {value}", { value: saidOf(o, s, s.usual) }));

function Field({ o, s, value, onType }: { o: Offer; s: Setting; value: string; onType: (value: string) => void }) {
  const says = told(o, s.says);
  const usual = usually(o, s);
  if (s.kind === "switch" || s.kind === "choice") {
    const among = s.kind === "switch" ? ["true", "false"] : s.among.map((a) => a.value);
    // A value nobody offers any more is still the one that holds.
    const all = value && !among.includes(value) ? [value, ...among] : among;
    return (
      <Stack gap={1}>
        <Select label={says} value={value} onChange={(e) => onType(e.currentTarget.value)} data-setting={s.key}>
          <option value="">{usual ? t("As usual") : t("Not chosen")}</option>
          {all.map((v) => (
            <option key={v} value={v}>
              {saidOf(o, s, v)}
            </option>
          ))}
        </Select>
        {usual && <Soft small>{usual}</Soft>}
      </Stack>
    );
  }
  return (
    <label className={css({ display: "grid", gap: "1", color: "text-soft" })}>
      {says}
      <Input
        className={css({ color: "text" })}
        type={s.kind === "number" ? "number" : "text"}
        step="any"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onType(e.currentTarget.value)}
        data-setting={s.key}
      />
      {usual && <small>{usual}</small>}
    </label>
  );
}

/** What was typed while the former was being saved is kept. */
const since = (saved: Record<string, string>) => (now: Record<string, string>) =>
  Object.fromEntries(Object.entries(now).filter(([key, value]) => saved[key] !== value));

function OfFolder({ o, folder, values }: { o: Offer; folder: Folder["name"]; values: Record<string, SettingValue> }) {
  const [typed, setTyped] = useState<Record<string, string>>({});
  const save = useSetUpModule({
    onSuccess: () => say(t("Saved in the project. Record and send it so that the others see it.")),
    onError: failed,
  });
  const changes = changesOf(o.settings, values, typed);
  return (
    <form
      className={css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "4" })}
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({ module: o.module, folder, values: changes }, { onSuccess: () => setTyped(since(typed)) });
      }}
    >
      {o.settings.map((s) => (
        <Field
          key={s.key}
          o={o}
          s={s}
          value={typed[s.key] ?? String(values[s.key] ?? "")}
          onType={(value) => setTyped((all) => ({ ...all, [s.key]: value }))}
        />
      ))}
      <div>
        <Button type="submit" look="go" disabled={save.isPending || !Object.keys(changes).length} data-save-setup="">
          {t("Save")}
        </Button>
      </div>
    </form>
  );
}

const Read = ({ o, values }: { o: Offer; values: Record<string, SettingValue> }) => (
  <dl className={css({ display: "grid", gap: "2" })}>
    {o.settings.map((s) => {
      const value = values[s.key];
      return (
        <div key={s.key}>
          <dt className={css({ color: "text-soft" })}>{told(o, s.says)}</dt>
          <dd className={css({ overflowWrap: "anywhere" })}>{value == null ? (usually(o, s) ?? t("Not chosen")) : saidOf(o, s, value)}</dd>
        </div>
      );
    })}
  </dl>
);

/** Its settings, folder by folder: the same module may be set otherwise in each. */
export function ModuleSettings({ o, inside }: { o: Offer; inside: Folder[] }) {
  return (
    <Stack>
      <H3>{t("Its settings")}</H3>
      {!o.settings.length && <Soft>{t("Nothing to set")}</Soft>}
      {o.settings.length > 0 &&
        inside.map((f) => {
          const x = f.modules.find((y) => y.module === o.module);
          return (
            x && (
              <Stack key={f.name ?? ""}>
                <b>{f.name ?? t("The whole project")}</b>
                {live && x.official && x.written ? <OfFolder o={o} folder={f.name} values={x.values} /> : <Read o={o} values={x.values} />}
                {!x.written && <Soft small>{rich("This one is changed in its file, {file}.", { file: <code>{CONFIG}</code> })}</Soft>}
              </Stack>
            )
          );
        })}
    </Stack>
  );
}
