import { fileURLToPath } from "node:url";
import panda from "@pandacss/dev/postcss";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// One script and one sheet: the engine puts both inside a single page that opens anywhere.
export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: [panda()] } },
  resolve: { alias: { "~": at("./src"), "styled-system": at("./styled-system") } },
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    target: "safari16",
    // Older engines would need `light-dark()` rewritten, which only works with a theme fixed in advance.
    cssTarget: "safari17.5",
    cssCodeSplit: false,
    lib: { entry: at("./src/main.tsx"), formats: ["iife"], name: "studio", fileName: () => "studio.js", cssFileName: "studio" },
  },
});
