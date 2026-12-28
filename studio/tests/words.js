// Every sentence of the interface has its French, and nothing is translated that is never said.
// Usage: node words.js
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const src = path.join(__dirname, "../ui/src");
const engine = path.join(__dirname, "../engine/src");
const read = (dir, ends) => fs.readdirSync(dir, { recursive: true }).filter((f) => ends.test(f)).map((f) => [f.replaceAll("\\", "/"), fs.readFileSync(path.join(dir, f), "utf8")]);
/** A table of sentences is plain JavaScript once its type is taken off. */
const table = (file, name) => new Function(`return ${fs.readFileSync(path.join(src, "lib", file), "utf8").split(new RegExp(`export const ${name}[^=]*= `))[1].split(/\n};\n/)[0]}\n};`)();
const FR = table("words.ts", "FR");
const TOLD = table("told.ts", "TOLD");
const rust = read(engine, /\.rs$/).map(([, text]) => text).join("\n");
const source = read(src, /\.tsx?$/).filter(([f]) => !/lib\/(words|told)\.ts$/.test(f)).map(([, text]) => text).join("\n") + rust;
const texts = (pattern) => [...source.matchAll(pattern)].map((m) => m.slice(1).filter(Boolean));
const said = new Set([
  ...texts(/\b(?:t|rich)\(\s*(?:[^()"]*\? )?"((?:[^"\\]|\\.)*)"/g).flat(),
  ...texts(/\b(?:t|rich)\([^()"]*\? "(?:[^"\\]|\\.)*" : "((?:[^"\\]|\\.)*)"/g).flat(),
  // The names kept in tables, translated where they are drawn.
  ...["ui/states.ts", "places.ts", "features/kinds.ts", "features/machine/tools.ts", "features/project/modules.ts", "features/project/guide.ts", "features/editedViews.ts", "features/project/SettingsScreen.tsx"].flatMap((f) => [...fs.readFileSync(path.join(src, f), "utf8").matchAll(/"([A-Z][^"\\]*[a-z][^"\\]*)"/g)].map((m) => m[1])),
  // The questions a step asks, and what is missing when the answer is no.
  ...[...fs.readFileSync(path.join(engine, "standing.rs"), "utf8").matchAll(/"([A-Z][a-z' ,:]{14,})"/g)].map((m) => m[1]),
  ...texts(/plural\([^"]*?"([^"]+)"(?:, "([^"]+)")?\)/g).flatMap(([one, many]) => [`{n} ${one}`, `{n} ${many ?? `${one}s`}`]),
]);
assert.ok(said.size > 200, "the sentences are not found any more: this test reads the wrong thing");
const missing = [...said].filter((s) => !(s in FR));
if (process.argv[2] === "--missing") return console.log(JSON.stringify(missing, null, 1));
assert.deepEqual(missing, [], "said in English only");
assert.deepEqual(Object.keys(FR).filter((s) => !source.includes(`"${s}"`) && !source.includes(` ${s}: [`) && !said.has(s)), [], "translated and never said");
const names = (s) => (s.match(/\{\w+\}/g) ?? []).sort();
for (const [en, fr] of Object.entries(FR)) assert.deepEqual(names(fr), names(en), `${en}: the names between braces differ`);
// What the engine says of branches is recognised word for word: one word changed there would bring its English back.
const inside = (s) => rust.includes(`"${s}"`) || rust.includes(`"${s}`) || ["main.rs", "key.rs"].some((f) => fs.readFileSync(path.join(__dirname, "../app/src", f), "utf8").includes(`"${s}"`));
assert.deepEqual(Object.keys(TOLD).filter((s) => !inside(s)), [], "the engine does not say this any more");
console.log(`words: ${Object.keys(FR).length} sentences of the screens and ${Object.keys(TOLD).length} of the engine in both languages`);
