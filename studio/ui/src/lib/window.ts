/** The window answers through Tauri; the page exported to a file has a snapshot instead, and changes nothing. */
declare global {
  interface Window {
    SNAPSHOT: unknown;
    ICONS: Record<string, string>;
    __TAURI__?: { core: { invoke: (name: string, args?: object) => Promise<unknown> } };
  }
}
const invoke = window.__TAURI__?.core.invoke;
export const live = Boolean(invoke);
export const ask = <T>(name: string, args?: object): Promise<T> =>
  invoke ? (invoke(name, args) as Promise<T>) : Promise.reject(new Error("read only"));
export const ICONS = window.ICONS;
