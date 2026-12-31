import { focusManager, type QueryClient, queryOptions, type UseMutationOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { applyPreferences } from "./preferences";
import type { AreaSent, Asking, Compared, Decider, How, Near, Sent, SettingValue, Studio } from "./types";
import { mayLeave } from "./unsaved";
import { ask, type Kept, live, type Opened, type Starting } from "./window";

const keys = {
  studio: { all: ["studio"] as const, unread: ["studio", "unread"] as const },
  preferences: { all: ["preferences"] as const },
  tools: { all: ["tools"] as const },
  about: { all: ["about"] as const, published: ["about", "published"] as const },
  github: { all: ["github"] as const },
  projects: { all: ["projects"] as const, waiting: ["projects", "waiting"] as const },
  workspace: { all: ["workspace"] as const },
  branches: {
    all: ["branches"] as const,
    folders: ["branches", "", "folders"] as const,
    detail: (name: string, against = "") => ["branches", name, against] as const,
  },
  pullRequest: { all: ["pull-request"] as const },
  tickets: { all: ["tickets"] as const, list: (finished: boolean) => ["tickets", finished] as const },
  pages: { all: ["pages"] as const, detail: (id: string) => ["pages", id] as const },
  links: {
    all: ["links"] as const,
    write: (at: string) => ["links", "to", at] as const,
    follow: (link: string) => ["links", "from", link] as const,
  },
  answers: { all: ["answers"] as const, search: (words: string) => ["answers", words] as const },
  near: {
    all: ["near"] as const,
    search: (words: string) => ["near", "words", words] as const,
    writing: (texts: Asking[], except: string) => ["near", "writing", except, texts] as const,
    beside: (id: string) => ["near", "beside", id] as const,
    duplicates: ["near", "duplicates"] as const,
  },
};
const minutes = (n: number) => n * 60_000;

/** Coming back from a window beside this one counts too: it was never hidden, so nothing else tells. */
export function readAgainOnReturn() {
  focusManager.setEventListener((back) => {
    let last = 0;
    const tell = () => {
      if (document.visibilityState === "hidden" || Date.now() - last < 1000) return;
      last = Date.now();
      back();
    };
    window.addEventListener("focus", tell);
    document.addEventListener("visibilitychange", tell);
    return () => {
      window.removeEventListener("focus", tell);
      document.removeEventListener("visibilitychange", tell);
    };
  });
}

/** Read again each time it is opened: a module may be updated at any moment. */
export const unreadQueries = {
  all: () => queryOptions({ queryKey: keys.studio.unread, queryFn: () => ask("unread_modules"), staleTime: 0, gcTime: 0, enabled: live }),
};

/** An agent may be writing the same files: what comes from them is read again when the person comes back. */
export const studioQueries = {
  all: () =>
    queryOptions({
      queryKey: keys.studio.all,
      queryFn: () => ask("studio"),
      staleTime: 0,
      enabled: live,
      initialData: live ? undefined : (window.SNAPSHOT as Studio),
    }),
};
export const projectQueries = {
  all: () => queryOptions({ queryKey: keys.projects.all, queryFn: () => ask("projects"), enabled: live }),
  waiting: () => queryOptions({ queryKey: keys.projects.waiting, queryFn: () => ask("waiting"), enabled: live }),
};
export const workspaceQueries = {
  all: () => queryOptions({ queryKey: keys.workspace.all, queryFn: () => ask("workspace"), staleTime: 0, enabled: live }),
};
export const branchQueries = {
  all: () => queryOptions({ queryKey: keys.branches.all, queryFn: () => ask("branches"), staleTime: 0, enabled: live }),
  folders: () => queryOptions({ queryKey: keys.branches.folders, queryFn: () => ask("folders"), staleTime: 0, enabled: live }),
  detail: (name: string, against?: string) =>
    queryOptions({
      queryKey: keys.branches.detail(name, against),
      queryFn: () => ask("branch", { name, against }),
      staleTime: 0,
      enabled: live,
    }),
};
/** Reach the network: asked only by a screen the person opened. */
export const pullRequestQueries = {
  all: () =>
    queryOptions({
      queryKey: keys.pullRequest.all,
      queryFn: () => ask("pull_request"),
      enabled: live,
      retry: false,
      refetchOnWindowFocus: false,
    }),
};
export const ticketQueries = {
  list: (finished: boolean) =>
    queryOptions({
      queryKey: keys.tickets.list(finished),
      queryFn: () => ask("tickets", { finished }),
      staleTime: Infinity,
      retry: false,
      refetchOnWindowFocus: false,
    }),
};
export const pageQueries = {
  detail: (id: string) => queryOptions({ queryKey: keys.pages.detail(id), queryFn: () => ask("page", { id }), staleTime: 0 }),
};
export const answerQueries = {
  search: (words: string) =>
    queryOptions({
      queryKey: keys.answers.search(words),
      // Each answer reads the whole project: a letter followed by another is not worth one.
      queryFn: async ({ signal }) => {
        await new Promise((done) => setTimeout(done, 120));
        signal.throwIfAborted();
        return ask("find", { query: words });
      },
      enabled: live && words !== "",
      staleTime: minutes(1),
    }),
};

const after = async (ms: number, signal: AbortSignal) => {
  await new Promise((done) => setTimeout(done, ms));
  signal.throwIfAborted();
};
/** The model reads the specs for the first time behind the screen: words are compared until it has. */
export const isReading = (how: How) => !how.by_meaning && !how.lack && how.read < how.all;
const again = <T>(q: { state: { data?: Compared<T> } }) => (q.state.data && isReading(q.state.data.how) ? 4000 : false);
/** What says nearly the same. It never holds anything up: a screen shows without it, and it comes when it comes. */
export const nearQueries = {
  search: (words: string) =>
    queryOptions({
      queryKey: keys.near.search(words),
      queryFn: async ({ signal }) => {
        await after(400, signal);
        return ask("near", { query: words });
      },
      enabled: live && words.length > 3,
      staleTime: minutes(5),
      retry: false,
    }),
  writing: (texts: Asking[], except: string) =>
    queryOptions({
      queryKey: keys.near.writing(texts, except),
      queryFn: async ({ signal }) => {
        await after(600, signal);
        return ask("while_writing", { texts, except });
      },
      enabled: live && texts.length > 0,
      placeholderData: (before: Compared<Record<string, Near[]>> | undefined) => (texts.length ? before : undefined),
      staleTime: minutes(5),
      refetchInterval: (q) => again(q),
      retry: false,
    }),
  beside: (id: string) =>
    queryOptions({
      queryKey: keys.near.beside(id),
      queryFn: () => ask("beside", { id }),
      enabled: live,
      staleTime: minutes(5),
      refetchInterval: (q) => again(q),
      retry: false,
    }),
  duplicates: (wanted: boolean) =>
    queryOptions({
      queryKey: keys.near.duplicates,
      queryFn: () => ask("duplicates"),
      enabled: live && wanted,
      refetchInterval: (q) => again(q),
      retry: false,
    }),
};

/** Following asks the server what is new: once when the person arrives, and after what they do about it. */
export const linkQueries = {
  write: (at: string) =>
    queryOptions({
      queryKey: keys.links.write(at),
      queryFn: () => ask("share", { at }),
      staleTime: 0,
      retry: false,
      enabled: live,
    }),
  follow: (link: string) =>
    queryOptions({
      queryKey: keys.links.follow(link),
      queryFn: () => ask("follow", { link }),
      staleTime: 0,
      retry: false,
      refetchOnWindowFocus: false,
      enabled: live,
    }),
};

const STORED = "scrumia-preferences";
/** The copy keeps them in the browser; a page that may not store anything applies them until it closes. */
const stored = (): Kept => {
  try {
    return { path: null, chosen: JSON.parse(localStorage.getItem(STORED) ?? "{}") };
  } catch {
    return { path: null, chosen: {} };
  }
};
/** The colours, the symbols and the language are read while drawing: they change before what is drawn does. */
const spoken = (kept: Kept) => {
  applyPreferences(kept.chosen);
  return kept;
};
export const speakFirst = () => applyPreferences(live ? {} : stored().chosen);
/** Asked again each time: a person installs a command and comes back. */
export const toolQueries = {
  all: () => queryOptions({ queryKey: keys.tools.all, queryFn: () => ask("tools"), staleTime: 0, enabled: live }),
};
export const aboutQueries = {
  all: () =>
    queryOptions({ queryKey: keys.about.all, queryFn: () => ask("about_studio"), staleTime: Number.POSITIVE_INFINITY, enabled: live }),
  /** Never on its own: the studio reaches the network when it is asked to. */
  published: () => queryOptions({ queryKey: keys.about.published, queryFn: () => ask("published"), enabled: false, retry: false }),
};
export const githubQueries = {
  key: () => queryOptions({ queryKey: keys.github.all, queryFn: () => ask("github_key"), staleTime: 0, enabled: live }),
};
export const preferenceQueries = {
  all: () =>
    queryOptions({
      queryKey: keys.preferences.all,
      queryFn: async () => spoken(await ask("preferences")),
      enabled: live,
      staleTime: Infinity,
      initialData: live ? undefined : stored,
    }),
};

type Options<Out, In> = Omit<UseMutationOptions<Out, unknown, In>, "mutationFn">;
type Key = keyof typeof keys;
/** Every write goes through here: the engine does it, then what it may have changed is read again. */
function useWrite<Out, In>(work: (input: In) => Promise<Out>, changes: Key[], { onSuccess, onError, ...options }: Options<Out, In> = {}) {
  const client = useQueryClient();
  const again = () => Promise.all(changes.map((k) => client.invalidateQueries({ queryKey: keys[k].all })));
  return useMutation({
    ...options,
    mutationFn: work,
    onSuccess: async (...said) => {
      // Told at once: the reading that follows may take its time.
      const told = onSuccess?.(...said);
      await again();
      return told;
    },
    onError: async (...said) => {
      // Refused, it may be, because the files are no longer what is on screen.
      onError?.(...said);
      await again();
    },
  });
}
const SPECS: Key[] = ["near", "studio", "workspace", "branches", "answers"];
const EVERYTHING: Key[] = ["studio", "workspace", "branches", "answers", "near", "pages", "projects", "pullRequest", "links"];

export const useSettle = (o?: Options<void, { id: string; option: string; own: string; said: string; by: string; mark: string }>) =>
  useWrite((x) => ask("settle", x), SPECS, o);
export const useArchive = (o?: Options<void, { id: string; away: boolean; mark: string }>) => useWrite((x) => ask("archive", x), SPECS, o);
export const useDeleteDecision = (o?: Options<void, { id: string; mark: string }>) => useWrite((x) => ask("delete_decision", x), SPECS, o);
export const useSayWhoDecides = (o?: Options<void, { all: Decider[] }>) => useWrite((x) => ask("say_who_decides", x), SPECS, o);
/** A module brings rules, guides, links and tickets: everything drawn may change with it. */
const COMPOSED: Key[] = ["studio", "workspace", "branches", "answers", "pages", "tickets"];
export const usePlaceModule = (o?: Options<void, { module: string; folders: (string | null)[] }>) =>
  useWrite((x) => ask("place_module", x), COMPOSED, o);
export const useSetUpModule = (o?: Options<void, { module: string; folder: string | null; values: Record<string, SettingValue | null> }>) =>
  useWrite((x) => ask("set_up_module", x), COMPOSED, o);
export const useInstallModules = (o?: Options<void, { modules: string[] }>) => useWrite((x) => ask("install_modules", x), COMPOSED, o);
export const useUpdateModules = (o?: Options<void, { modules: string[] }>) => useWrite((x) => ask("update_modules", x), COMPOSED, o);
export const useLookForUpdates = (o?: Options<void, void>) => useWrite(() => ask("look_for_updates"), COMPOSED, o);
export const useWriteContracts = (o?: Options<boolean, { form: string }>) => useWrite((x) => ask("write_contracts", x), ["workspace"], o);
export const useMoveProposal = (o?: Options<void, { id: string; to: string; reason: string; mark: string }>) =>
  useWrite((x) => ask("decide", x), SPECS, o);
export const useApprove = (o?: Options<Opened, { id: string; mark: string }>) => useWrite((x) => ask("approve", x), SPECS, o);
export const useGiveIcon = (o?: Options<void, { id: string; icon: string }>) => useWrite((x) => ask("give_icon", x), SPECS, o);
export const useWriteBricks = (o?: Options<void, { drafts: Sent[] }>) => useWrite((x) => ask("write_bricks", x), SPECS, o);
export const useDeleteBrick = (o?: Options<void, { id: string; mark: string }>) => useWrite((x) => ask("delete_brick", x), SPECS, o);
export const useWriteArea = (o?: Options<void, { area: AreaSent }>) => useWrite((x) => ask("write_area", x), SPECS, o);
export const useTranslate = (o?: Options<(string | null)[], { to: string; texts: string[] }>) =>
  useWrite((x) => ask("translate", x), [], o);
export const useNews = (o?: Options<string, void>) => useWrite(() => ask("changes"), [], o);
export const useForgetProject = (o?: Options<void, { root: string }>) => useWrite((x) => ask("forget", x), ["projects"], o);

export const useTrustMarketplace = (o?: Options<void, { name: string; trusted: boolean }>) =>
  useWrite((x) => ask("trust_marketplace", x), COMPOSED, o);
export const useAcceptModule = (o?: Options<void, { key: string; mark: string }>) => useWrite((x) => ask("accept_module", x), COMPOSED, o);
export const useTrust = (o?: Options<void, void>) => useWrite(() => ask("trust"), ["projects"], o);
export const useLeaveClosed = (o?: Options<void, void>) => useWrite(() => ask("leave_closed"), ["projects"], o);

/** Nothing of the former project may stay on screen, not even while the next one is read.
 * One that has a question to answer first is not open yet: `Trust` asks it. */
export function useOpenProject(o: { onSuccess?: () => void; onError?: (e: unknown) => void } = {}) {
  const client = useQueryClient();
  return useWrite(async (x: { path: string }) => (await mayLeave()) && ask("open", x), ["projects"], {
    onError: o.onError,
    onSuccess: async (opened) => {
      if (!opened) return;
      await forgetProject(client);
      o.onSuccess?.();
    },
  });
}
/** The folder is chosen in the window of the system. Closed without choosing, nothing happens. */
export function useAddProject(o: { onSuccess?: () => void; onError?: (e: unknown) => void } = {}) {
  const open = useOpenProject(o);
  return useMutation({
    mutationFn: async () => {
      const path = await ask("pick_folder");
      if (path) open.mutate({ path });
    },
    onError: o.onError,
  });
}
const forgetProject = (client: QueryClient) => client.resetQueries({ predicate: (q) => q.queryKey[0] !== keys.preferences.all[0] });

export const useStartBranch = (o?: Options<string, Starting>) => useWrite((x) => ask("start_branch", x), EVERYTHING, o);
const FOLDERS: Key[] = ["branches", "projects"];
export const useStartApart = (o?: Options<string, Starting>) => useWrite((x) => ask("start_apart", x), FOLDERS, o);
export const useAddFolder = (o?: Options<string, { name: string }>) => useWrite((x) => ask("add_folder", x), FOLDERS, o);
export const useRemoveFolder = (o?: Options<string, { folder: string; seen: string[] }>) =>
  useWrite((x) => ask("remove_folder", x), FOLDERS, o);
export const useDeleteBranch = (o?: Options<string, { name: string }>) => useWrite((x) => ask("delete_branch", x), FOLDERS, o);
export const useSwitchBranch = (o?: Options<string, { name: string }>) => useWrite((x) => ask("switch_branch", x), EVERYTHING, o);
export const useRecord = (o?: Options<string, { message: string; paths: string[] }>) => useWrite((x) => ask("record", x), EVERYTHING, o);
export const useSend = (o?: Options<string, void>) => useWrite(() => ask("send"), EVERYTHING, o);
export const useReceive = (o?: Options<string, void>) => useWrite(() => ask("receive"), EVERYTHING, o);
export const useCatchUp = (o?: Options<string, { with?: string }>) => useWrite((x) => ask("catch_up", x), EVERYTHING, o);
export const usePropose = (o?: Options<string, { title: string; body: string; into?: string }>) =>
  useWrite((x) => ask("propose", x), EVERYTHING, o);
const KEY: Key[] = ["github", "pullRequest"];
export const useKeepGitHubKey = (o?: Options<string, { key: string }>) => useWrite((x) => ask("keep_github_key", x), KEY, o);
export const useForgetGitHubKey = (o?: Options<void, void>) => useWrite(() => ask("forget_github_key"), KEY, o);
export const browse = (address: string) => ask("browse", { address });

export function usePrefer(o: Options<void, Record<string, string>> = {}) {
  const client = useQueryClient();
  const { queryKey } = preferenceQueries.all();
  return useMutation({
    onSuccess: o.onSuccess,
    mutationFn: async (changes: Record<string, string>) => {
      if (live) await ask("prefer", { changes });
      else localStorage.setItem(STORED, JSON.stringify({ ...stored().chosen, ...changes }));
    },
    // Shown at once: a colour that waits for a file to be written feels broken.
    onMutate: (changes: Record<string, string>) => {
      const kept = client.getQueryData(queryKey);
      client.setQueryData(queryKey, spoken({ path: kept?.path ?? null, chosen: { ...kept?.chosen, ...changes } }));
      return kept;
    },
    onError: (e, changes, kept, context) => {
      // Not written: what is on screen says so. A copy keeps nothing anyway, and shows it until it closes.
      if (live && kept) client.setQueryData(queryKey, spoken(kept));
      return o.onError?.(e, changes, undefined, context);
    },
  });
}
