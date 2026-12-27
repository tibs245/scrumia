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
  const page = path.join(at, "shop.html");
  execFileSync(engine, ["export", page], { cwd: shop, stdio: "pipe" });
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
  await page.close();
}

let browser;
(async () => {
  const page = prepare();
  browser = await chromium.launch();
  const errors = [];
  const sizes = Object.entries({ wide: { width: 1440, height: 900 }, narrow: { width: 390, height: 844 } });
  await Promise.all(sizes.flatMap((size) => ["light", "dark"].map((scheme) => drive(page, browser, errors, size, scheme))));
  assert.deepEqual(errors, []);
  console.log("shop: contracts, data, impact and marks, at two sizes and in two themes");
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    fs.rmSync(at, { recursive: true, force: true });
  });
