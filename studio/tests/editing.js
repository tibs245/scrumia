// Writes the specs of the example shop by hand, in the real window, and reads what the files became.
// Usage: node editing.js <scrumia-studio binary> [<directory for screenshots>]
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const [binary, shots] = process.argv.slice(2);

const project = fs.mkdtempSync(path.join(os.tmpdir(), "editing-"));
fs.cpSync(path.join(__dirname, "shop"), project, { recursive: true });
const plugins = path.join(__dirname, "../../plugins");
const file = (at) => path.join(project, "specs", at);
const read = (at) => fs.readFileSync(file(at), "utf8");
const check = () => execFileSync(path.join(path.dirname(path.resolve(binary)), "scrumia-spec"), ["check", "--root", project], { encoding: "utf8" });
// One criterion that can leave it, and one that stays.
const again = "bricks/feature/order-again.md";
fs.appendFileSync(file(again), "- `gone-since` (limit): Given an article no longer sold, when the order is taken again, then it says so. Test: none automated.\n");
const without = read(again);
let session;
const other = fs.mkdtempSync(path.join(os.tmpdir(), "editing-other-"));
fs.cpSync(path.join(__dirname, "shop"), other, { recursive: true });

// Plays the model: these words mean the same to it, whatever the language.
const SAME = [["total", "sum", "montant"], ["sight", "visible", "displayed", "visibles"]];
const place = (text) => {
  const at = new Array(256).fill(0);
  for (const w of new Set(text.toLowerCase().match(/[a-zà-ÿ]{4,}/g) ?? ["none"])) {
    const word = SAME.find((all) => all.includes(w))?.[0] ?? w;
    at[[...word].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 256] += 1;
  }
  return at;
};
const model = require("node:http").createServer(async (asked, answer) => {
  let body = "";
  for await (const some of asked) body += some;
  answer.setHeader("content-type", "application/json");
  answer.end(JSON.stringify({ data: JSON.parse(body).input.map((text, index) => ({ index, embedding: place(text) })) }));
});

(async () => {
  await new Promise((done) => model.listen(0, "127.0.0.1", done));
  // Its modules come last in the configuration: this is one more of them.
  fs.appendFileSync(path.join(project, ".scrumia/config.yaml"), `  "tibs245/scrumia:scrumia-specs":\n    params:\n      compare:\n        model: test\n        address: http://127.0.0.1:${model.address().port}/v1\n`);
  session = await require("./driver.js")(binary, {
    project,
    shots,
    prefix: "edit",
    port: Number(process.env.STUDIO_TEST_PORT ?? 4470),
    env: {
      SCRUMIA_MODULE_DIR: plugins,
      XDG_CACHE_HOME: path.join(project, "kept"),
      XDG_CONFIG_HOME: path.join(project, "settings"), LANG: "en_US.UTF-8", LC_ALL: "en_US.UTF-8",
    },
  });
  const { js, until, click, type, keys, tabTo, shows, go, shot, size } = session;
  const adds = (list) => `[data-adds=${list}] input`;
  const sheet = (css) => `[data-sheet] ${css}`;
  // What was opened over the page is closed, and kept.
  const done = async () => {
    await click(sheet("[data-done]"));
    await until("the page is back", () => js("return !document.querySelector('[data-sheet]')"));
  };
  const saved = async () => {
    await click("[data-write]");
    await until("it is saved and left", () => js("return !location.hash.startsWith('#/edit') && !location.hash.startsWith('#/new') && !document.querySelector('[data-save]')"));
  };
  const pay = "bricks/feature/pay-the-basket.md";
  const line = (name) => `[data-line="${name}"]`;

  // From the page of a feature, one sentence is opened, rewritten, and only that line moves in its file.
  const before = read(pay);
  await go("#/brick/feature/pay-the-basket");
  await click("[data-edit]");
  await shows("Its identity");
  await shot("page");
  await click(`${line("total-in-sight")} [data-edit-line]`);
  await type(sheet("[data-text]"), "Nobody wants this one.");
  await click(sheet("[data-cancel]"));
  await until("nothing is kept of what was cancelled", () => js("return !document.querySelector('[data-sheet], [data-save]')"));
  await click(`${line("total-in-sight")} [data-edit-line]`);
  await type(sheet("[data-text]"), "The total stays in sight, however long the basket is.");
  await shot("line");
  await done();
  // Another line of the same brick, asked for by its own address, opens too.
  await go("#/edit/feature/pay-the-basket.paid-once");
  await until("the criterion is open", () => js("return document.querySelector('[data-sheet] [data-step=when]')?.value === 'the button is pressed twice'"));
  await done();
  // Left for another page, what was written waits.
  await go("#/data");
  // The window does not close on it without a word, nor does another project take its place.
  const close = () => js("window.__TAURI__.window.getCurrentWindow().close()");
  const stay = async () => {
    await shows("What you wrote is not saved");
    await click(sheet("[data-stay]"));
    await until("nothing is asked any more", () => js("return !document.querySelector('[data-sheet]')"));
  };
  await close();
  await until("it says what would be lost", () => js("return document.querySelector('[data-sheet] li')?.textContent === 'Pay the basket'"));
  await shot("leaving");
  await stay();
  await go("#/projects");
  await click("[data-paste] summary");
  await type("#folder", other);
  await click("[data-paste] button[type=submit]");
  await stay();
  await go("#/edit/feature/pay-the-basket");
  await shows("The total stays in sight, however long the basket is.");
  await saved();
  assert.equal(read(pay), before.replace("The total stays in sight while the basket is long.", "The total stays in sight, however long the basket is."));

  // The whole of it again, without the mouse.
  const [enter, escape] = ["\uE007", "\uE00C"];
  const byHand = read(pay);
  await go("#/edit/feature/pay-the-basket");
  await until("the page has the keyboard", () => js("return document.activeElement.id === 'main'"));
  await tabTo(`${line("total-in-sight")} [data-edit-line]`);
  await keys(enter);
  await until("the line is open", () => js("return !!document.activeElement.closest('[data-sheet]')"));
  await keys(escape);
  await until("the keyboard is back on the line", () => js("return !document.querySelector('[data-sheet]') && document.activeElement.matches(arguments[0])", `${line("total-in-sight")} [data-edit-line]`));
  await keys(enter);
  await tabTo("[data-sheet] [data-text]");
  await keys(" Always.");
  await tabTo("[data-done]");
  await keys(enter);
  await until("the page is back", () => js("return !document.querySelector('[data-sheet]')"));
  await tabTo("[data-write]");
  await keys(enter);
  await until("it is saved and left", () => js("return !location.hash.startsWith('#/edit')"));
  assert.equal(read(pay), byHand.replace("however long the basket is.", "however long the basket is. Always."));
  fs.writeFileSync(file(pay), byHand);
  // The old page still has a heading until the reload commits. Wait for the new document.
  await js("document.documentElement.dataset.reloading = 1; location.reload()");
  await until("the project is read again", () => js("return !document.documentElement.dataset.reloading && !!document.querySelector('main h1')"));

  // The same thing in other words is noticed before it is saved, and what is there can be used instead.
  const visible = "The sum is visible while the basket is long.";
  const reorder = "#/edit/feature/order-again";
  await go(reorder);
  await click("[data-add=Rules]");
  await type(adds("Rules"), visible);
  await click('[data-choice="+Rules"]');
  await until("what was typed is its sentence", () => js("return document.querySelector('[data-sheet] [data-text]')?.value === arguments[0]", visible));
  // Said where it is being written, and again on the page.
  await until("the rule it repeats, over the page", () => js("return !!document.querySelector('[data-sheet] [data-already]')"));
  await done();
  await shows("Is it already written?");
  await until("the rule it repeats", () => js("return !!document.querySelector('[data-already] [data-near=\"feature/pay-the-basket.total-in-sight\"]')"));
  await click("[data-see-already]");
  await until("it is in sight", () => js("const r = document.querySelector('[data-already]').getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight"));
  await shot("already");
  await click('[data-instead="feature/pay-the-basket.total-in-sight"]');
  await shows("Written at the same time");
  assert.equal(await js("return document.querySelectorAll('[data-part=Rules] [data-line]').length"), 0);
  await click("[data-give-up]");
  await until("nothing is left to save", () => js("return !document.querySelector('[data-save]')"));
  // Kept all the same, each of the two pages then leads to the other, and the analysis names the pair.
  await go("#/");
  await go(reorder);
  await click("[data-add=Rules]");
  await type(adds("Rules"), visible);
  await click('[data-choice="+Rules"]');
  await done();
  await saved();
  await go("#/brick/feature/order-again");
  await until("the page names the other", () => js("return !!document.querySelector('[data-see-also] [data-near=\"feature/pay-the-basket.total-in-sight\"]')"));
  await js("document.querySelector('[data-see-also]').scrollIntoView({ block: 'center' })");
  await shot("see-also");
  await go("#/analysis");
  await click("[data-look-twice]");
  await until("the pair is named", () => js("return [...document.querySelectorAll('[data-twice] li')].some((x) => x.textContent.includes('The sum is visible') && x.textContent.includes('The total stays in sight'))"));
  await shot("twice");
  // Searched in a language the specs are not written in.
  await js("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))");
  await type("#query", "montant visibles");
  await until("found by its meaning", () => js("return [...document.querySelectorAll('[aria-label=\"Close in meaning\"] [data-href]')].some((x) => x.dataset.href.includes('pay-the-basket'))"));
  await shot("meaning");
  await js("document.querySelector('#query').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
  fs.writeFileSync(file(again), without);

  // A rule nobody wrote yet is made from the words searched for, and linked, without leaving the page.
  await go("#/edit/feature/pay-the-basket");
  await type(adds("Contract"), "order");
  await until("what is there answers", () => js("return !!document.querySelector('[data-choice=\"data/order\"]') && document.querySelector('[data-choice=\"contract/place-an-order\"]')?.hasAttribute('data-disabled')"));
  await shot("search");
  // The open list may lie over what is below it.
  await js("document.querySelector(arguments[0]).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))", adds("Contract"));
  await until("the list is closed", () => js("return !document.querySelector('[data-choice=\"data/order\"]')?.checkVisibility()"));
  await click("[data-add=Constraints]");
  await type(adds("Constraints"), "Fair prices");
  await click('[data-choice="+constraint"]');
  const made = "[data-sheet]";
  await shows("Still to do:");
  await type(`${made} [data-part=Why] [data-text]`, "Nobody pays more than what they saw.");
  await type(`${made} [data-part=Constraints] [data-text]`, "The price paid is the price shown in the basket.");
  await shot("made");
  await done();
  await until("it is read on the page, under its own words", () => js("return document.querySelector('[data-linked=\"constraint/fair-prices\"]')?.textContent.includes('The price paid is the price shown')"));
  await saved();
  assert.match(read(pay), /- uses: constraint\/fair-prices\n/);
  assert.equal(read("bricks/constraint/fair-prices.md"), "# Fair prices\n\n## Why\n\n- `protects`: Nobody pays more than what they saw.\n\n## Rules\n\n- `price-paid-shown-basket`: The price paid is the price shown in the basket.\n");

  // A criterion of one feature becomes one that two of them share.
  await go("#/edit/feature/pay-the-basket");
  const [rule, text] = ["gone-since", "Given an article no longer sold"];
  await type(adds("Criteria"), rule);
  await click(`[data-choice="share feature/order-again.${rule}"]`);
  await type(`${made} [data-title]`, "Shared by two");
  await type(`${made} [data-part=Why] [data-text]`, "Both screens promise the same thing.");
  await shot("shared");
  await done();
  await shows("changes too: the rule leaves it");
  await saved();

  // A shared brick opens whole over the page, and one of its lines over it; it is saved with the page.
  await go("#/edit/feature/pay-the-basket");
  await click('[data-linked="constraint/fair-prices"] [data-edit-linked]');
  await until("its whole page", () => js("return !!document.querySelector('[data-sheet] [data-identity] [data-title]') && !!document.querySelector('[data-sheet] [data-reaches]')"));
  await click(sheet("[data-part=Constraints] [data-edit-line]"));
  await until("one of its lines", () => js("return !!document.querySelector('[data-editing=line] [data-text]')"));
  await type(sheet("[data-text]"), "The price paid is the price shown.");
  await click(sheet("[data-back-in]"));
  await until("back to the brick", () => js("return !!document.querySelector('[data-editing=brick]')"));
  await shot("whole");
  await done();
  await shows("Changed, not saved yet");
  await saved();
  assert.ok(read("bricks/constraint/fair-prices.md").includes("The price paid is the price shown.\n"));
  assert.ok(read("bricks/constraint/shared-by-two.md").includes(text));
  assert.ok(read(pay).includes("- uses: constraint/shared-by-two\n"));
  const left = read(again);
  assert.ok(left.includes("- uses: constraint/shared-by-two\n") && !left.includes(text));

  // Rules are gathered by hand: a group is made, a rule is brought in, another is written there.
  const count = "bricks/feature/count-the-shelves.md";
  await go("#/edit/feature/count-the-shelves");
  await click("[data-new-group]");
  await type(sheet("[data-group-title]"), "On the shelf");
  await type("[data-editing=group] input[role=combobox]", "shelf wins");
  await click("[data-choices][data-state=open] [data-choice]");
  await click(sheet("[data-add-view=Rules]"));
  await type(sheet("[data-text]"), "A shelf counted twice keeps the last count.");
  await click(sheet("[data-back-in]"));
  await until("back to the group", () => js("return document.querySelectorAll('[data-editing=group] [data-line]').length >= 2"));
  await shot("group");
  await done();
  // Only what nobody can work out is said by hand.
  await click('[data-built="web"]');
  await click("[data-add-debt]");
  await saved();
  const gathered = read(count);
  assert.match(gathered, /- implemented: api, mobile, web\n/);
  assert.match(gathered, /### shelf: On the shelf\n\n- `the-shelf-is-right`[^\n]+\n- `shelf-counted-twice-keeps`[^\n]+\n/);
  // The card of its state changes it at once: said to be built, sent away, kept.
  const stage = (at) => until(`it is ${at}`, () => js(`return !!document.querySelector('[data-stage="${at}"]')`));
  await go("#/brick/feature/count-the-shelves");
  await stage("implemented");
  assert.equal(await js("return document.querySelectorAll('[data-say=implemented]').length"), 0, "once built, nothing moves it elsewhere");
  // Whoever takes the line away in its file finds the button again.
  fs.writeFileSync(file(count), gathered.replace(/- implemented: .*\n/, ""));
  await js("window.dispatchEvent(new Event('focus'))");
  await until("it is not built any more", () => js("return !!document.querySelector('[data-say=implemented]')"));
  await click("[data-say=implemented]");
  for (const app of ["api", "mobile", "web"]) await click(`[data-place=${app}]`);
  await shot("stage");
  await click("[data-save-stage]");
  await stage("implemented");
  await click("[data-say=obsolete]");
  await type("[data-saying=obsolete] textarea", "A camera counts them.");
  await click("[data-save-stage]");
  await stage("obsolete");
  assert.ok(read(count).includes("- obsolete: A camera counts them.\n"));
  await click("[data-clear=obsolete]");
  await stage("implemented");
  assert.equal(read(count), gathered);
  // From its own page it is edited, and one comes back to it.
  await go("#/group/feature/count-the-shelves.shelf");
  await click("[data-edit]");
  await click(`${sheet("[data-line=shelf-counted-twice-keeps]")} [data-edit-line]`);
  await type(sheet("[data-text]"), "A shelf counted twice keeps the later count.");
  await click(sheet("[data-done]"));
  await until("back to the group", () => js("return !!document.querySelector('[data-editing=group]')"));
  await done();
  await saved();
  await until("back on the group", () => js("return location.hash === '#/group/feature/count-the-shelves.shelf'"));
  assert.ok(read(count).includes("keeps the later count"));
  // Undone, its rules stay.
  await click("[data-edit]");
  await click(sheet("[data-ungroup]"));
  await until("the group is gone", () => js("return !document.querySelector('[data-editing=group]')"));
  await saved();
  assert.ok(!read(count).includes("###") && read(count).includes("keeps the later count"));

  // A contract from nothing: its type, its limits and its example are asked for one by one.
  await go("#/new");
  await shot("new");
  await click("[data-new=contract]");
  await type("[data-identity] [data-title]", "Cancel an order");
  await click("[data-effect=changes]");
  await type("[data-part=Why] [data-text]", "A customer changes their mind.");
  await type("[data-part=Sends] [data-name]", "reason");
  const pick = (css, value) => until(`${css} takes ${value}`, () => js("const s = document.querySelector(arguments[0]); if (!s) return false; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, arguments[1]); s.dispatchEvent(new Event('change', { bubbles: true })); return true", css, value));
  await pick("[data-part=Sends] [data-type]", "text");
  await type("[data-part=Sends] [data-min]", "1");
  await type("[data-part=Sends] [data-max]", "200");
  await type("[data-part=Sends] [data-text]", "Why they give it up.");
  await type("[data-step=given]", "an order not yet sent");
  await type("[data-step=when]", "it is cancelled");
  await type("[data-step=then]", "its state says so");
  await shot("contract");
  await saved();
  assert.equal(read("bricks/contract/cancel-an-order.md"), "# Cancel an order\n\n- effect: changes\n\n## Why\n\n- `serves`: A customer changes their mind.\n\n## Sends\n\n- `reason` (text, 1 to 200): Why they give it up.\n\n## Criteria\n\n- `order-not-yet-sent` (nominal): Given an order not yet sent, when it is cancelled, then its state says so. Test: none automated.\n");

  // Nothing relies on it: it can go. What others rely on cannot.
  await go("#/edit/contract/cancel-an-order");
  await until("the way out is there", () => js("const d = [...document.querySelectorAll('details')].at(-1); if (!d) return false; d.open = true; return true"));
  await js("[...document.querySelectorAll('details:last-of-type button')].at(-1).click()");
  await click("[data-delete]");
  await until("its file is gone", async () => !fs.existsSync(file("bricks/contract/cancel-an-order.md")));
  await go("#/edit/contract/place-an-order");
  await until("it says who holds it", () => js("return document.querySelector('main').textContent.includes('Others rely on it')"));
  // In French, on a narrow window, in the widest typeface: nothing leaves the page, nothing is left in English.
  await go("#/preferences");
  await click("input[name=language][value=fr]");
  await click("input[value=opendyslexic]");
  await size(390, 844);
  for (const [name, at] of [["narrow", "#/edit/feature/pay-the-basket"], ["narrow-data", "#/edit/data/order.state"], ["narrow-new", "#/new"], ["narrow-contract", "#/new/contract/Rendre%20un%20article"]]) {
    await go(at);
    await until("the page is there", () => js("return location.hash === arguments[0] && document.fonts.status === 'loaded' && !!document.querySelector('main h1')", at));
    const fits = () => js("return [document.documentElement, ...document.querySelectorAll('[data-sheet], [data-sheet] > *')].every((e) => e.scrollWidth <= e.clientWidth + 1)");
    await until(`nothing overflows on ${at}`, fits);
    await shot(name);
    if (await js("if (document.querySelector('[data-sheet]')) return true; const b = document.querySelector('[data-edit-line]'); b?.click(); return !!b")) {
      await until("a line is open", () => js("return !!document.querySelector('[data-sheet] textarea')"));
      await until(`nothing overflows on a line of ${at}`, fits);
      await shot(`${name}-line`);
      await done();
    }
  }
  assert.deepEqual(await js("return [...window.UNTRANSLATED]"), []);
  check();
  console.log("editing: rewrites, links, makes, shares and deletes by hand");
})()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => {
    await session?.end();
    model.close();
    model.closeAllConnections();
    // The window may still be writing what it keeps.
    fs.rmSync(other, { recursive: true, force: true });
    fs.rmSync(project, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });
