import { beforeEach } from "vitest";
import { applyPreferences } from "~/lib/preferences";

// The engine puts them in the page before the script.
window.ICONS = {};
// jsdom has no layout: every page is wide here.
window.matchMedia ??= (media) =>
  Object.assign(new EventTarget(), { matches: true, media, onchange: null, addListener() {}, removeListener() {} });
beforeEach(() => applyPreferences({ language: "en" }));
