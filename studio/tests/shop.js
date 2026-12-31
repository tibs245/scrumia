// Drives the page of the example shop: contracts, data, what a change reaches, and what is not everyone's yet.
// Usage: node shop.js <scrumia-spec> [<directory for screenshots>]
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { chromium } = require("playwright");
const engine = path.resolve(process.argv[2]);
const shots = process.argv[3];

const at = fs.mkdtempSync(path.join(os.tmpdir(), "scrumia-shop-"));
const shop = path.join(at, "shop");
const git = (...args) => execFileSync("git", ["-c", "user.name=x", "-c", "user.email=x@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args], { cwd: shop, stdio: "pipe" });
const edit = (file, from, to) => {
  const text = fs.readFileSync(path.join(shop, file), "utf8");
  assert.ok(text.includes(from), `${file} does not say ${from}`);
  fs.writeFileSync(path.join(shop, file), text.replace(from, to));
};

/** Shared by everyone, then a feature recorded on a branch, then a line not recorded. */
function prepare() {
  fs.cpSync(path.join(__dirname, "shop"), shop, { recursive: true });
  const [again, aside] = [path.join(shop, "specs/bricks/feature/order-again.md"), path.join(at, "again.md")];
  fs.renameSync(again, aside);
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("commit", "-qm", "shared");
  git("init", "-q", "--bare", "../origin.git");
  git("remote", "add", "origin", "../origin.git");
  git("push", "-q", "-u", "origin", "main");
  git("remote", "set-head", "origin", "main");
  git("checkout", "-q", "-b", "again");
  fs.renameSync(aside, again);
  git("add", "-A");
  git("commit", "-qm", "again");
  edit("specs/bricks/contract/place-an-order.md", "(text, 4 to 12, optional): A code", "(text, 4 to 12, optional): The code");
  const page = exported("shop");
  // The same shop, its module declared and not set up, then as if nobody had ever heard of it.
  const [config, asked] = [".scrumia/config.yaml", /  "tibs245\/scrumia:scrumia-maturity":[\s\S]*$/];
  const said = fs.readFileSync(path.join(shop, config), "utf8");
  assert.match(said, asked);
  fs.writeFileSync(path.join(shop, config), said.replace(asked, '  "tibs245/scrumia:scrumia-maturity": {}\n'));
  const unset = exported("unset");
  fs.writeFileSync(path.join(shop, config), said.replace(/modules:\n[\s\S]*$/, ""));
  for (const id of ["feature/pay-the-basket", "data/amount"]) {
    const file = path.join(shop, "specs/bricks", `${id}.md`);
    const bare = fs.readFileSync(file, "utf8").replace(/\n## Assessment\n[\s\S]*$/, "").replace(/^- (impact|usage): .*\n/gm, "").replace(/ answers `[a-z-]+`/g, "");
    assert.doesNotMatch(bare, /answers|Assessment|impact/);
    fs.writeFileSync(file, bare);
  }
  return { page, unset, without: exported("without") };
}
/** Its modules are those of this repository, found by the real tool. */
function exported(name) {
  const plugins = path.join(__dirname, "../../plugins");
  const page = path.join(at, `${name}.html`);
  execFileSync(engine, ["export", page], { cwd: shop, stdio: "pipe", env: { ...process.env, SCRUMIA_MODULE_DIR: plugins } });
  return page;
}

async function drive(page_, browser, errors, [name, viewport], colorScheme) {
  const page = await browser.newPage({ viewport, colorScheme, locale: "en-US" });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`file://${page_}`);
  const go = async (route) => {
    await page.evaluate((r) => (location.hash = `#/${r}`), route);
    await page.waitForTimeout(80);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 0, `${name}: ${route} scrolls sideways by ${over}`);
    if (shots) await page.screenshot({ path: path.join(shots, `shop-${name}-${colorScheme}-${route.replaceAll("/", "-") || "tree"}.png`), fullPage: true });
  };
  const said = (at) => page.locator(at).first().innerText();

  await go("brick/contract/place-an-order");
  assert.match(await said('[data-field="lines"]'), /List, 1 to 100 of them[\s\S]*A line of the basket/);
  assert.match(await said('[data-field="discount-code"]'), /Optional[\s\S]*Not recorded[\s\S]*Text, 4 to 12 characters/);
  assert.equal(await page.locator('[data-meanings="Refusals"] code').first().innerText(), "out-of-stock");
  assert.match(await said('[data-example="two-articles"]'), /Has its test[\s\S]*Given/);
  assert.match(await said('[data-example="last-one-gone"]'), /No automated test yet/);
  // An example is read once, as an example, and not a second time as a criterion.
  assert.equal(await page.locator("main", { hasText: "Provided by" }).getByText("the order is placed with it").count(), 1);

  assert.equal(await page.getByText("Show and hide").isVisible(), false, "nothing is listed under the examples");

  await go("brick/data/basket-line");
  assert.match(await said('[data-field="quantity"]'), /Small whole number, 1 to 999/);
  await go("brick/data/order-state");
  assert.deepEqual(await page.locator('[data-meanings="Values"] code').allInnerTexts(), ["to-pay", "paid", "sent", "cancelled"]);
  await go("brick/data/amount");
  assert.match(await said('[data-shape="decimal"]'), /Decimal number, 0\.00 to 99,999\.99, with 2 decimals/);

  await go("brick/feature/pay-the-basket");
  const form = page.locator('[data-form="contract/place-an-order"]');
  await form.locator("summary").click();
  assert.match(await form.innerText(), /What is sent[\s\S]*Customer/);

  await go("contracts");
  assert.equal(await page.locator("[data-contract]").count(), 3);
  assert.equal(await page.locator('[data-circle="api web"]').count(), 1);
  await go("data");
  assert.equal(await page.locator("[data-entity]").count(), 5);
  const ties = page.getByText("has several", { exact: true });
  assert.equal(await ties.isVisible(), name === "wide", "the ties are drawn when there is room for them");
  await page.locator('[data-entity="data/order"] button').click();
  await page.getByRole("dialog").getByText("Placed at").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Stock", exact: true }).click();
  assert.equal(await page.locator('[data-entity="data/order"]').count(), 0, "an area keeps the data its features rely on");

  await go("relations/contract/place-an-order");
  assert.deepEqual(await page.locator("[data-impact] > b").allInnerTexts(), ["2 features", "3 applications"]);
  assert.equal(await page.locator("[data-circle]").count(), 1);
  assert.ok((await page.locator("[data-advice]").count()) >= 3);

  await go("map");
  assert.equal(await page.getByRole("heading", { name: "Mechanisms" }).count(), 0, "a kind nobody uses has no column");
  await go("");
  assert.equal(await page.locator('[data-id="feature/order-again"] [data-fresh=branch]').count(), 1);
  assert.equal(await page.locator('[data-id="feature/pay-the-basket"] [data-fresh]').count(), 0);
  await page.getByRole("button", { name: "See only what changes" }).click();
  assert.deepEqual(await page.locator("[data-tree] [data-id]").evaluateAll((all) => all.map((x) => x.dataset.id)), ["feature/order-again", "contract/place-an-order"]);
  await further(page, go, name);
  await page.close();
}

const BASKET = "brick/feature/pay-the-basket";
/** What may be looked at beyond what the specs ask: a card and a view of their own, and no sign of a lack. */
async function further(page, go, name) {
  await go(BASKET);
  const card = page.locator("[data-further]");
  const row = (of) => card.locator(`[data-measure=${of}]`).innerText();
  assert.match(await card.innerText(), /To go further\s+Optional\s+Nothing here is required/);
  assert.match(await row("gauge"), /Highest spec risk\s+12 · High\s+2 known risks/);
  assert.match(await row("eye"), /6 of 10/);
  assert.match(await row("circle-pause"), /Accepted gaps\s+1/);
  // One of the contracts it relies on changed after somebody confirmed.
  assert.match(await row("user-check"), /To read again\s+Ana Martin, on December 27, 2026[\s\S]*Place an order/);
  assert.match(await row("anchor"), /Unknown\s+This project has no module for its tickets/);
  assert.equal(await page.locator("[data-stage] [data-aspect], [data-stage] [data-risk]").count(), 0, "the two cards are mixed");

  await card.locator("[data-aspects] > summary").click();
  const aspect = (of) => card.locator(`[data-aspect=${of}]`);
  assert.match(await aspect("observability").innerText(), /12 · High\s+Left out on purpose\s+Nobody is told yet[\s\S]*Impact 4 × probability 3 = 12/);
  assert.match(await aspect("maintainability").innerText(), /Not relevant\s+The bank/);
  assert.equal(await aspect("reliability").locator("[data-to-rule='feature/pay-the-basket.one-press-counts']").count(), 1);
  assert.match(await aspect("contracts").innerText(), /Treated[\s\S]*An amount of money/);
  assert.match(await aspect("busy-days").innerText(), /Not looked at yet\s+Does it still hold on the busiest day/);
  assert.equal(await aspect("security").locator("svg, [data-hue]").count(), 0, "an aspect nobody looked at is no warning");
  assert.equal(await aspect("personal-data").count(), 0, "an aspect switched off is listed");
  assert.match(await card.locator("[data-included='data/amount']").innerText(), /3 · Low/);
  if (shots) await card.screenshot({ path: path.join(shots, `shop-${name}-further.png`) });

  await go("brick/data/amount");
  assert.match(await card.innerText(), /To go further[\s\S]*3 · Low[\s\S]*Never confirmed/);
  assert.equal(await card.locator("[data-measure=anchor]").count(), 0, "only a feature is stable or not");

  await go("analysis");
  assert.match(await page.locator("[data-owing-most='feature/pay-the-basket']").innerText(), /Debt: 2\s+Spec risk: 12 · High/);
  await page.locator("[data-tabs]").getByText("Risk analysis").click();
  await page.locator("h1", { hasText: "Risk analysis" }).waitFor();
  await go("risks");
  const [grid, list] = [page.locator("[data-risk-grid]"), page.locator("[data-risk-list]")];
  assert.deepEqual([await grid.isVisible(), await list.isVisible()], name === "wide" ? [true, false] : [false, true]);
  const shown = name === "wide" ? grid : list;
  const lines = () => shown.locator("[data-risks-of]").evaluateAll((all) => all.map((x) => x.dataset.risksOf));
  assert.deepEqual(await lines(), ["feature/pay-the-basket", "feature/count-the-shelves", "feature/order-again"]);
  const line = shown.locator("[data-risks-of='feature/pay-the-basket']");
  assert.equal(await line.getByRole("img", { name: "Observability: Left out on purpose, spec risk 12, High", exact: true }).innerText(), "12");
  if (name === "wide") {
    assert.equal(await grid.locator("[data-column]").count(), 10);
    assert.equal(await grid.locator("[data-column=personal-data]").count(), 0);
    assert.equal(await line.getByRole("img", { name: "Security: Not looked at yet", exact: true }).getAttribute("data-hue"), null);
  } else assert.match(await line.innerText(), /Not looked at yet: Security, Performance, Error handling, Busy days/);
  await page.getByRole("button", { name: "Stock", exact: true }).click();
  assert.deepEqual(await lines(), ["feature/count-the-shelves"]);

  // The same in French, in the widest letters.
  await page.evaluate(() => localStorage.setItem("scrumia-preferences", JSON.stringify({ language: "fr", font: "opendyslexic" })));
  await page.reload();
  for (const route of ["risks", BASKET, "brick/data/amount", "analysis", "project/installed/scrumia-maturity"]) {
    await go(route);
    if (route === BASKET) {
      await card.locator("[data-aspects] > summary").click();
      assert.match(await card.innerText(), /Pour aller plus loin\s+Facultatif[\s\S]*Manques acceptés[\s\S]*Sécurité\s+Pas encore regardé[\s\S]*Laissé de côté exprès[\s\S]*Sans objet/);
    }
    const cut = await page.locator("[data-further] *, [data-risk-grid] *, [data-risk-list] *").evaluateAll((all) => all.filter((x) => x.clientWidth && x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent));
    assert.deepEqual(cut, [], `${name}: ${route} cuts words`);
  }
  assert.deepEqual(await page.evaluate(() => [...window.UNTRANSLATED]), [], "left in English");
}

/** What the specs ask is the same with the module, without it, and with no aspect written at all. */
async function apart({ page: full, unset, without }, browser, errors) {
  const seen = [];
  for (const file of [full, unset, without]) {
    const page = await browser.newPage({ locale: "en-US" });
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`file://${file}#/${BASKET}`);
    const state = page.locator("[data-stage]");
    await state.waitFor();
    const asked = await page.evaluate(() => ({ standings: window.SNAPSHOT.bricks.map((b) => [b.id, b.standing]), findings: window.SNAPSHOT.findings }));
    seen.push({ ...asked, card: (await state.innerText()).replace(/Last change[\s\S]*/, "") });
    if (file !== full) {
      assert.equal(await page.locator("[data-further]").count(), 0, "a card nobody asked for");
      await page.evaluate(() => (location.hash = "#/analysis"));
      await page.locator("[data-how-far]").waitFor();
      assert.equal(await page.locator("[data-risk], main [data-tabs]").count(), 0, "a risk nobody asked for");
      await page.evaluate(() => (location.hash = "#/risks"));
      await page.locator("[data-tree]").waitFor();
    }
    if (file === unset) {
      await page.evaluate(() => (location.hash = "#/project/installed/scrumia-maturity"));
      await page.locator("[data-to-set-up]", { hasText: "Nothing of it shows in the project" }).waitFor();
      assert.match(await page.locator("a[data-module=scrumia-maturity]").first().innerText(), /To set up/);
      assert.ok((await page.locator("[data-sheet] dt").count()) > 10, "its aspects are not among its settings");
    }
    await page.close();
  }
  assert.deepEqual(seen[1], seen[0], "what is optional changed what is asked");
  assert.deepEqual(seen[2], seen[0], "what is optional changed what is asked");
}

/** The window played by the page: the stability comes with the open bugs, once somebody asks. */
async function stability(file, browser, errors) {
  const bug = (number, impact) => ({ number, title: `Bug ${number}`, url: null, features: ["feature/pay-the-basket"], impact, probability: impact && 3 });
  const cases = [
    [{ bugs: [], unread: null, levels: {} }, /Stable\s+0 bugs in the last 5 days/],
    [{ bugs: [bug(7, null)], unread: null, levels: { "feature/pay-the-basket": "to watch" } }, /To watch\s+1 bug in[\s\S]*#?.*Bug 7\s+Spec risk: not known yet/],
    [{ bugs: [bug(8, 4)], unread: null, levels: { "feature/pay-the-basket": "unstable" } }, /Unstable\s+1 bug in[\s\S]*Bug 8\s+Spec risk: 12 · High/],
    [{ bugs: [], unread: "The tickets could not be read.", levels: {} }, /Unknown\s+The tickets could not be read\./],
    [null, /Unknown\s+No key here\./],
  ];
  for (const [recent, says] of cases) {
    const page = await browser.newPage({ locale: "en-US" });
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript((recent) => {
      const board = { columns: [], closed: [], discussions: [], finished: false, read: 0, total: 0, recent };
      const answers = {
        studio: () => ({ ...window.SNAPSHOT, tickets: { shown: "board" } }),
        preferences: () => ({ path: null, chosen: { language: "en" } }),
        projects: () => [],
        branches: () => [],
        workspace: () => ({ root: "/shop", name: "shop", git: false, branch: null, main: null, remote: false, published: false, ahead: 0, behind: 0, changed: [], clashes: [] }),
        beside: () => ({ near: [], how: { by_meaning: true, lack: null, sent_to: null, read: 0, all: 0 } }),
        tickets: () => recent ? board : Promise.reject("No key here."),
      };
      window.__TAURI__ = { core: { invoke: async (name) => (answers[name] ?? (() => null))() }, event: { listen: async () => () => {} } };
    }, recent);
    await page.goto(`file://${file}#/${BASKET}`);
    const line = page.locator("[data-further] [data-measure=anchor]");
    assert.match(await line.innerText(), /Count the bugs\s+Not read yet/);
    await line.locator("[data-read-stability]").click();
    await line.locator("button").waitFor({ state: "detached" });
    assert.match(await line.innerText(), says);
    if (recent) assert.match(await page.locator("[data-stage] [data-measure=bug]").innerText(), /Open bugs\s+0/, "one reading answers both");
    await page.close();
  }
}

/** A link clicked while the studio was closed: no project is on screen, and the one it names opens once asked for. */
async function startedByALink(file, browser, errors) {
  const page = await browser.newPage({ locale: "en-US" });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript((at) => {
    let open = false;
    let link = `scrumia://github.com/acme/shop?at=${at}`;
    window.asked = 0;
    const answers = {
      studio: () => {
        window.asked++;
        if (!open) throw "No project is open yet.";
        return window.SNAPSHOT;
      },
      preferences: () => ({ path: null, chosen: { language: "en" } }),
      projects: () => [],
      branches: () => [],
      workspace: () => ({ root: "/shop", name: "shop", git: true, branch: "main", main: "main", remote: true, published: true, ahead: 0, behind: 0, changed: [], clashes: [] }),
      clicked_link: () => [link, (link = null)][0],
      follow: () => ({ project: "shop", address: "https://github.com/acme/shop", at, branch: open ? "main" : null, root: "/shop", name: "shop", open, on: open ? "main" : null, known: open, behind: 0, offline: null }),
      open: () => (open = true),
    };
    window.__TAURI__ = { core: { invoke: async (name) => (answers[name] ?? (() => null))() }, event: { listen: async () => () => {} } };
  }, "decisions/");
  await page.goto(`file://${file}`);
  const button = page.getByRole("button", { name: "Open this project" });
  await button.waitFor();
  await page.waitForTimeout(1500);
  assert.ok(await button.isVisible(), "the screen of the link went away");
  assert.ok((await page.evaluate(() => window.asked)) < 5, "the project is read again and again");
  assert.match(await page.locator("main").innerText(), /The studio will show shop\./);
  await button.click();
  await page.waitForURL(/#\/decisions\/$/);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.close();
}

let browser;
(async () => {
  const pages = prepare();
  browser = await chromium.launch();
  const errors = [];
  const sizes = Object.entries({ wide: { width: 1440, height: 900 }, narrow: { width: 390, height: 844 } });
  await Promise.all(sizes.flatMap((size) => ["light", "dark"].map((scheme) => drive(pages.page, browser, errors, size, scheme))));
  await Promise.all([apart(pages, browser, errors), stability(pages.page, browser, errors), startedByALink(pages.page, browser, errors)]);
  assert.deepEqual(errors, []);
  console.log("shop: contracts, data, impact, marks and what is optional, at two sizes and in two themes");
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    fs.rmSync(at, { recursive: true, force: true });
  });
