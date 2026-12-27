import { useSyncExternalStore } from "react";
import { arrive } from "./steps";

export type Route = { screen: string; rest: string };
const listen = (tell: () => void) => {
  const moved = () => {
    arrive();
    tell();
  };
  addEventListener("hashchange", moved);
  return () => removeEventListener("hashchange", moved);
};
/** The address after the hash: the page has no server, and must open from a file. */
export const useHash = () => useSyncExternalStore(listen, () => location.hash);
export function routeOf(hash: string): Route {
  const [screen = "", ...rest] = decodeURIComponent(hash.slice(2)).split("/");
  return { screen, rest: rest.join("/") };
}
export const go = (href: string) => {
  location.hash = href;
};
export const hrefOf = (at: string) => `#/${at.split("/").map(encodeURIComponent).join("/")}`;
export const sharedAt = (link: string) => `#/shared/${encodeURIComponent(link)}`;
export const pageAt = (id: string) => `#/page/${encodeURIComponent(id)}`;
/** The page of one group of rules, under the brick that holds it. */
export const groupAt = (id: string, group: string) => `#/group/${id}.${group}`;
export const branchAt = (name: string) => `#/branch/${encodeURIComponent(name)}`;
export const areaAt = (name: string) => `#/area/${encodeURIComponent(name)}`;
