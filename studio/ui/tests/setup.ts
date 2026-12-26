import { beforeEach } from "vitest";
import { applyPreferences } from "~/lib/preferences";

// The engine puts them in the page before the script.
window.ICONS = {};
beforeEach(() => applyPreferences({ language: "en" }));
