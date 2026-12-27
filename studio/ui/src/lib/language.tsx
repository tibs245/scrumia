import { Fragment, type ReactNode } from "react";
import { FR } from "./words";

export type Language = "en" | "fr";
/** English is written where it is used; `FR` answers for French. The whole page is drawn again when it changes. */
let spoken: Language = "en";
export const speak = (language: Language) => {
  spoken = language;
};
export const language = () => spoken;
/** What is written into the project is in its language, whatever the one on screen. */
export function inLanguage<T>(other: string | null | undefined, write: () => T): T {
  const mine = spoken;
  spoken = other === "fr" ? "fr" : "en";
  try {
    return write();
  } finally {
    spoken = mine;
  }
}

declare global {
  interface Window {
    UNTRANSLATED: Set<string>;
  }
}
const missing = new Set<string>();
window.UNTRANSLATED = missing;
function left(text: string) {
  missing.add(text);
  return text;
}

type Values = Record<string, string | number>;
export function t(text: string, values?: Values): string {
  const said = spoken === "fr" ? (FR[text] ?? left(text)) : text;
  return values ? said.replace(/\{(\w+)\}/g, (as, key) => String(values[key] ?? as)) : said;
}
/** The same, with elements in place of the names. */
export const rich = (text: string, parts: Record<string, ReactNode>) =>
  t(text)
    .split(/\{(\w+)\}/)
    .map((part, i) => <Fragment key={i}>{i % 2 ? parts[part] : part}</Fragment>);
export const number = (n: number) => n.toLocaleString(spoken);
/** French counts nought and one as one. */
export const plural = (n: number, one: string, many = `${one}s`) =>
  t((spoken === "fr" ? n < 2 : n === 1) ? `{n} ${one}` : `{n} ${many}`, { n: number(n) });
export function dayOf(day: string) {
  const at = new Date(day.length > 10 ? day : `${day}T00:00:00Z`);
  return Number.isNaN(at.getTime()) ? day : at.toLocaleDateString(spoken, { dateStyle: "long", timeZone: "UTC" });
}
export const languageName = (code: string) => new Intl.DisplayNames([spoken], { type: "language" }).of(code) ?? code;
/** `one-write-queue` read as a sentence. */
export const worded = (name: string) => {
  const s = name.replaceAll("-", " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};
export const short = (text: string, max: number) => (text.length > max ? `${text.slice(0, max)}…` : text);
