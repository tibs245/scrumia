import { createStore } from "~/lib/store";

/** The brick shown beside the page. Kept by its id: it is drawn again when the project changes. */
export const drawn = createStore<string | null>(null);
export const openDrawer = (id: string) => drawn.set(id);
export const closeDrawer = () => drawn.set(null);
