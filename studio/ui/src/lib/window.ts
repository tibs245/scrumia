import type {
  About,
  AreaSent,
  Asking,
  Board,
  Branch,
  BranchView,
  Compared,
  Decider,
  Doubt,
  Followed,
  Hit,
  Holder,
  KnownProject,
  Near,
  Published,
  PullRequest,
  Sent,
  SettingValue,
  SideFolder,
  Studio,
  Tool,
  Unread,
  Workspace,
} from "./types";

export type Kept = { path: string | null; chosen: Record<string, string> };
export type Opened = { title: string; body: string }[];
/** What the window answers, as `studio/app/src/main.rs` names it. */
/** Where from: the branch in use when nothing is said. */
export type Starting = { kind: string; title: string; from?: string };
type Commands = {
  studio: () => Studio;
  projects: () => KnownProject[];
  waiting: () => Doubt | null;
  leave_closed: () => void;
  /** A yes to what `waiting` showed. */
  trust: () => void;
  unread_modules: () => Unread[];
  /** A yes to what `unread_modules` showed; its mark says which. */
  trust_marketplace: (x: { name: string; trusted: boolean }) => void;
  accept_module: (x: { key: string; mark: string }) => void;
  open: (x: { path: string }) => boolean;
  forget: (x: { root: string }) => void;
  workspace: () => Workspace;
  branches: () => Branch[];
  branch: (x: { name: string; against?: string }) => BranchView;
  folders: () => SideFolder[];
  pull_request: () => PullRequest | null;
  tickets: (x: { finished: boolean }) => Board;
  page: (x: { id: string }) => string;
  find: (x: { query: string }) => Hit[];
  near: (x: { query: string }) => Compared<Near[]>;
  while_writing: (x: { texts: Asking[]; except: string }) => Compared<Record<string, Near[]>>;
  beside: (x: { id: string }) => Compared<[Near, Near][]>;
  duplicates: () => Compared<[Near, Near][]>;
  share: (x: { at: string }) => string;
  follow: (x: { link: string }) => Followed;
  /** The link clicked in another program, given once. */
  clicked_link: () => string | null;
  preferences: () => Kept;
  tools: () => Tool[];
  about_studio: () => About;
  /** Asks GitHub which version is the last one. */
  published: () => Published;
  github_key: () => Holder | null;
  keep_github_key: (asked: { key: string }) => string;
  forget_github_key: () => void;
  prefer: (x: { changes: Record<string, string> }) => void;
  settle: (x: { id: string; option: string; own: string; said: string; by: string; mark: string }) => void;
  archive: (x: { id: string; away: boolean; mark: string }) => void;
  delete_decision: (x: { id: string; mark: string }) => void;
  say_who_decides: (x: { all: Decider[] }) => void;
  /** The folders it is to be in from now on, none for the whole project. Installs it when this machine lacks it. */
  place_module: (x: { module: string; folders: (string | null)[] }) => void;
  /** A null takes the line away: the usual value holds again. */
  set_up_module: (x: { module: string; folder: string | null; values: Record<string, SettingValue | null> }) => void;
  install_modules: (x: { modules: string[] }) => void;
  update_modules: (x: { modules: string[] }) => void;
  /** Asks the marketplaces what they publish now. Installs nothing. */
  look_for_updates: () => void;
  pick_folder: () => string | null;
  /** Into the file the person names. False when they close the window. */
  write_contracts: (x: { form: string }) => boolean;
  decide: (x: { id: string; to: string; reason: string; mark: string }) => void;
  approve: (x: { id: string; mark: string }) => Opened;
  give_icon: (x: { id: string; icon: string }) => void;
  /** All of them or none: one just made and the one that includes it are written together. */
  write_bricks: (x: { drafts: Sent[] }) => void;
  delete_brick: (x: { id: string; mark: string }) => void;
  write_area: (x: { area: AreaSent }) => void;
  translate: (x: { to: string; texts: string[] }) => (string | null)[];
  changes: () => string;
  start_branch: (x: Starting) => string;
  /** The same in a folder of its own, whose place it gives. */
  start_apart: (x: Starting) => string;
  add_folder: (x: { name: string }) => string;
  /** `seen` is what the person was told would go with it. */
  remove_folder: (x: { folder: string; seen: string[] }) => string;
  delete_branch: (x: { name: string }) => string;
  switch_branch: (x: { name: string }) => string;
  record: (x: { message: string; paths: string[] }) => string;
  send: () => string;
  receive: () => string;
  catch_up: (x: { with?: string }) => string;
  propose: (x: { title: string; body: string; into?: string }) => string;
  browse: (x: { address: string }) => void;
};

/** The window answers through Tauri; the page exported to a file has a snapshot instead, and changes nothing. */
declare global {
  interface Window {
    SNAPSHOT: unknown;
    ICONS: Record<string, string>;
    __TAURI__?: {
      core: { invoke: (name: string, args?: object) => Promise<unknown> };
      event: { listen: (name: string, hear: () => void) => Promise<() => void> };
      window: {
        getCurrentWindow: () => { onCloseRequested: (hear: (e: { preventDefault: () => void }) => Promise<void>) => Promise<() => void> };
      };
    };
  }
}
const invoke = window.__TAURI__?.core.invoke;
export const live = Boolean(invoke);
export const ask = <K extends keyof Commands>(name: K, ...[args]: Parameters<Commands[K]>): Promise<ReturnType<Commands[K]>> =>
  invoke ? (invoke(name, args) as Promise<ReturnType<Commands[K]>>) : Promise.reject(new Error("read only"));
/** Hears that the window is about to close, and holds it unless `may` says yes. */
export const beforeClosing = (may: () => Promise<boolean>) =>
  window.__TAURI__?.window.getCurrentWindow().onCloseRequested(async (e) => {
    if (!(await may())) e.preventDefault();
  });
/** Hears each link clicked in another program, the one that started the window first. */
export function onLinkClicked(hear: (link: string) => void, failed: (e: unknown) => void): () => void {
  const take = () =>
    ask("clicked_link")
      .then((link) => link && hear(link))
      .catch(failed);
  const heard = window.__TAURI__?.event.listen("clicked", take);
  // Asked once listening: one that came before is not missed.
  heard?.then(take).catch(failed);
  return () => void heard?.then((stop) => stop()).catch(() => {});
}
export const ICONS = window.ICONS;
