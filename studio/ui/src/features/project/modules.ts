import { short, told } from "~/features/offers";
import { t } from "~/lib/language";
import { isSetUp } from "~/lib/maturity";
import type { Model } from "~/lib/model";
import type { Folder, ModuleState, Offer, Setting, SettingValue } from "~/lib/types";

export type Placed = Folder["modules"][number];
export const CONFIG = ".scrumia/config.yaml";
type Group = Exclude<Offer["group"], "other">;
export const GROUP: Record<Group, [name: string, icon: string]> = {
  work: ["Organise the work", "square-kanban"],
  code: ["Write the code", "code"],
  quality: ["Quality", "flask-conical"],
  interface: ["Interface", "palette"],
  mobile: ["Mobile", "smartphone"],
};
export type Chosen = Group | null;
export const STATE: Record<ModuleState, [name: string, icon: string, colour: "ok" | "accent" | "human", says?: string]> = {
  ready: ["Ready", "circle-check", "ok"],
  update: ["Update", "download", "accent"],
  absent: ["Not on this machine", "triangle-alert", "human", "Until it is installed, what it brings does not show."],
  withdrawn: ["Withdrawn", "circle-x", "human", "It is not published any more."],
  unread: ["To read", "eye", "human", "It comes from elsewhere. Your agents follow it once you have read what it tells them."],
  conflict: ["Two versions", "triangle-alert", "human", "Neither is chosen, so what it brings does not show."],
  unknown: [
    "Not known",
    "circle-question-mark",
    "human",
    "This machine could not say whether it is installed. What waits for you says why.",
  ],
};

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
/** `tests` finds the sentence that says `test`. */
const wordsOf = (asked: string) =>
  plain(asked)
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 ? w.replace(/[sx]$/, "") : w));
export function found(offers: Offer[], asked: string, group: Chosen) {
  const words = wordsOf(asked);
  return offers.filter((o) => {
    if (group && o.group !== group) return false;
    const named = o.group === "other" ? "" : t(GROUP[o.group][0]);
    const text = plain([o.module, told(o, o.says), named, ...o.commands.map((c) => told(o, c.says))].join("\n"));
    return words.every((w) => text.includes(w));
  });
}

/** Declared, and waiting for the project to say what it wants of it. */
export const isToSetUp = (m: Model, module: string) => m.data.maturity?.module === module && !isSetUp(m.data);

export type Place = Folder["name"];
export const placeName = (place: Place) => place ?? t("the whole project");
/** What the one button does, said as it does it. */
export function moveOf(was: Place[], next: Place[]) {
  const added = next.filter((p) => !was.includes(p));
  const gone = was.filter((p) => !next.includes(p));
  const names = (all: Place[]) => all.map(placeName).join(", ");
  const says =
    added.length && !gone.length
      ? t("Add to {folders}", { folders: names(added) })
      : gone.length && !added.length
        ? t("Take off {folders}", { folders: names(gone) })
        : was.length
          ? t("Save")
          : t("Add");
  return { added, gone, says, icon: gone.length || (was.length && !added.length) ? undefined : "plus" };
}

/** A value as a person reads it: the sentence of a choice, yes or no for a switch. */
export function saidOf(o: Offer, s: Setting, value: SettingValue | string) {
  if (s.kind === "switch") return String(value) === "true" ? t("Yes") : t("No");
  const among = s.among.find((a) => a.value === String(value));
  return among ? told(o, among.says) : String(value);
}
/** One setting on the card: the first one written, else the first that has a usual value. */
export function mainSetting(o: Offer, values: Record<string, SettingValue>) {
  const s = o.settings.find((x) => values[x.key] != null) ?? o.settings.find((x) => x.usual != null);
  const value = s && (values[s.key] ?? s.usual);
  return s && value != null ? t("{name}: {value}", { name: told(o, s.says), value: saidOf(o, s, value) }) : null;
}

/** Only what differs from what is written. An emptied field takes its line away. */
export function changesOf(settings: Setting[], values: Record<string, SettingValue>, typed: Record<string, string>) {
  const out: Record<string, SettingValue | null> = {};
  for (const s of settings) {
    const now = typed[s.key]?.trim();
    if (now == null || now === String(values[s.key] ?? "")) continue;
    out[s.key] = now === "" ? null : s.kind === "number" ? Number(now) : s.kind === "switch" ? now === "true" : now;
  }
  return out;
}
export const byName = (a: { module: string }, b: { module: string }) => short(a.module).localeCompare(short(b.module));
