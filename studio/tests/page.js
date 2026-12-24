// Drives the exported page in a browser. Usage: node page.js <page.html> [<directory for screenshots>]
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const [page_, shots] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  for (const [name, viewport] of Object.entries({ wide: { width: 1280, height: 860 }, narrow: { width: 390, height: 844 } })) {
    for (const colorScheme of ["light", "dark"]) {
      const page = await browser.newPage({ viewport, colorScheme });
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      const data = await page.goto(`file://${page_}`).then(() => page.evaluate(() => window.SNAPSHOT));
      const routes = ["", "proposals", "problems", "find/queue", ...data.bricks.map((b) => `brick/${b.id}`), ...data.legacy.map((l) => `old/${l.id}`), ...data.proposals.map((p) => `proposal/${p.id}`)];
      for (const route of routes) {
        await page.evaluate((r) => (location.hash = `#/${r}`), route);
        await page.waitForTimeout(20);
        assert.ok(await page.locator("h1").count(), `${route} shows nothing`);
        assert.equal(await page.locator("h1", { hasText: "Not here any more" }).count(), 0, route);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(over <= 0, `${name}: ${route || "map"} scrolls sideways by ${over}`);
        const dead = await page.evaluate(() => [...document.querySelectorAll("main a")].map((a) => a.getAttribute("href")).filter((h) => {
          const [, screen, ...rest] = h.split("/");
          const id = rest.join("/");
          return !({ brick: window.SNAPSHOT.bricks, old: window.SNAPSHOT.legacy, proposal: window.SNAPSHOT.proposals }[screen] || []).some((x) => x.id === id);
        }));
        assert.deepEqual(dead, [], `${route} leads nowhere`);
      }
      if (shots) {
        for (const [file, route] of [["map", ""], ["brick", "brick/feature/questions-inbox"], ["proposals", "proposals"], ["proposal", "proposal/protect-two-processes"]]) {
          await page.evaluate((r) => (location.hash = `#/${r}`), route);
          await page.waitForTimeout(80);
          await page.screenshot({ path: `${shots}/${name}-${colorScheme}-${file}.png` });
        }
      }
      if (name === "wide") {
        await page.evaluate(() => (location.hash = "#/"));
        const shared = page.locator('.node[data-id="constraint/one-write-queue"]');
        await shared.focus();
        const lit = await page.locator(".node.on").evaluateAll((all) => all.map((n) => n.dataset.id));
        for (const f of ["issues-table", "questions-inbox", "roadmap"]) assert.ok(lit.includes(`feature/${f}`), `${f} is not lit`);
        assert.ok(!lit.includes("feature/studio-map"));
        await page.getByLabel("Find a rule").fill("two processes");
        await page.getByLabel("Find a rule").press("Enter");
        await page.getByText("are not protected").first().click();
        await page.locator("h1", { hasText: "Writes go through one queue" }).waitFor();
        await page.getByRole("button", { name: "Test" }).click();
        await page.getByText("Nothing of its own for this reader.").waitFor();
        assert.equal(await page.getByRole("button", { name: /Approve/ }).count(), 0);
      }
      await page.close();
    }
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log("page: every screen opens, fits and leads somewhere");
})().catch((e) => { console.error(e); process.exit(1); });
