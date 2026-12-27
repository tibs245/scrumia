import { drawn } from "~/features/brick/drawn";

/** The pages really gone through, kept by the browser with each one: a reload still knows the way back. */
type Step = { at: number; from: string | null };
/** What a person had in front of them when they left. */
type Left = { scroll: number; drawn: string | null };

const isStep = (x: unknown): x is Step => typeof (x as Step | null)?.at === "number";
const written = (): Step | null => (isStep(history.state) ? history.state : null);
const left = new Map<number, Left>();
let here: Step = written() ?? { at: 0, from: null };
let address = location.hash;
let returned: Left | null = null;
/** What the next page takes for its step, when it is not one more. */
let next: Step | null = null;

/** The page puts back its own height once drawn: the browser would do it on the former one. */
history.scrollRestoration = "manual";

/** One more page, or one of those already gone through: only the latter carries its step. */
export function arrive() {
  if (location.hash === address) return;
  left.set(here.at, { scroll: scrollY, drawn: drawn.get() });
  const known = written();
  returned = known ? (left.get(known.at) ?? null) : null;
  here = next ?? known ?? { at: here.at + 1, from: address };
  if (next || !known) history.replaceState(here, "");
  next = null;
  address = location.hash;
}
/** Given once: the same page reached again by a link starts from its top. */
export function whatWasLeft(): Left | null {
  const now = returned;
  returned = null;
  return now;
}
/** The address this page was opened from; none when it is the first. */
export const cameFrom = () => here.from;
export const goBack = () => history.back();
/** In the place of this page, which has nothing left to show: what was deleted, or written and done with. */
export function instead(href: string) {
  if (location.hash === href) return;
  next = here;
  location.replace(href);
}
/** The former project is closed: no way back leads into it. */
export function startAgain() {
  if (location.hash === "#/" || location.hash === "") {
    here = { ...here, from: null };
    history.replaceState(here, "");
    return;
  }
  next = { at: here.at + 1, from: null };
  location.hash = "#/";
}
