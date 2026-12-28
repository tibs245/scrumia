import { createStore } from "~/lib/store";

/** The brick shown beside the page. Kept by its id: it is drawn again when the project changes. */
export const drawn = createStore<string | null>(null);
export const DRAWER = "drawer";

/** Where the keyboard was, to give it back. */
let from: HTMLElement | null = null;
export const openDrawer = (id: string) => {
  const at = document.activeElement;
  if (at instanceof HTMLElement && !at.closest(`#${DRAWER}`)) from = at;
  drawn.set(id);
};
/** The page takes back the room of the drawer, and may lay a drawing out anew: the same screen is looked for once it did. */
export const closeDrawer = () => {
  const id = drawn.get();
  if (id == null) return;
  drawn.set(null);
  setTimeout(() => {
    // Something else took it meanwhile, the search or a button just reached: it keeps it.
    const now = document.activeElement;
    if (now && now !== document.body && now.tagName !== "MAIN") return;
    const again = document.querySelector<HTMLElement>(`main [data-screen="${id}"] button`);
    (from?.isConnected ? from : (again ?? document.querySelector("main")))?.focus({ preventScroll: true });
  }, 60);
};
