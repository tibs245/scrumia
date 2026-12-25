// Every sentence of the interface has its French, and nothing is translated that is never said.
// Usage: node words.js
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ui = path.join(__dirname, "../ui");
const FR = new Function(`${fs.readFileSync(path.join(ui, "words.js"), "utf8")}; return FR;`)();
const source = fs.readFileSync(path.join(ui, "app.js"), "utf8") + fs.readFileSync(path.join(__dirname, "../engine/src/weight.rs"), "utf8");
const texts = (pattern) => [...source.matchAll(pattern)].map((m) => m.slice(1).filter(Boolean));
const said = new Set([
  ...texts(/\b(?:t|rich)\((?:[^()"]*\? )?"((?:[^"\\]|\\.)*)"/g).flat(),
  ...texts(/plural\([^"]*?"([^"]+)"(?:, "([^"]+)")?\)/g).flatMap(([one, many]) => [`{n} ${one}`, `{n} ${many ?? `${one}s`}`]),
]);
assert.ok(said.size > 100, "the sentences are not found any more: this test reads the wrong thing");
assert.deepEqual([...said].filter((s) => !(s in FR)), [], "said in English only");
assert.deepEqual(Object.keys(FR).filter((s) => !source.includes(`"${s}"`) && !source.includes(` ${s}: [`) && !said.has(s)), [], "translated and never said");
const names = (s) => (s.match(/\{\w+\}/g) ?? []).sort();
for (const [en, fr] of Object.entries(FR)) assert.deepEqual(names(fr), names(en), `${en}: the names between braces differ`);
console.log(`words: ${Object.keys(FR).length} sentences in both languages`);
