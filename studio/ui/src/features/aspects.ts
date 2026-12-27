import { offerOf, told } from "~/features/offers";
import type { Model } from "~/lib/model";
import type { Measured } from "~/lib/types";

/** The aspects of the project, in the words the module has for them. Its own stay as it wrote them. */
export function aspectsOf(m: Model, of: Measured) {
  const o = offerOf(m, of.module);
  const said = (text: string) => (o ? told(o, text) : text);
  return new Map(of.aspects.map((a) => [a.name, { title: said(a.title), asks: said(a.asks) }]));
}
