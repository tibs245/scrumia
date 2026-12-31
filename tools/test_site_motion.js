// The effects of the site cost nobody the content: specs/bricks/constraint/site-arrival-motion.md.
// node tools/test_site_motion.js, with Playwright on NODE_PATH.
const { chromium } = require("playwright");
const { readdirSync } = require("fs");
const { join } = require("path");

const site = join(__dirname, "..", "site");
const pages = readdirSync(site).filter((f) => f.endsWith(".html") && f !== "404.html").map((f) => `fr/${f}`);

// What a reader would miss: content, transparent. A decoration is allowed to be.
const unseen = () =>
  [...document.querySelectorAll("main *")]
    .filter((e) => !e.closest("[aria-hidden]") && e.checkVisibility() && !e.checkVisibility({ opacityProperty: true }))
    .map((e) => `${e.tagName.toLowerCase()}.${e.className}`);

(async () => {
  const browser = await chromium.launch();
  let failures = 0;
  const check = (what, found) => {
    console.log(`  ${found.length ? "FAIL" : "ok  "} ${what}${found.length ? `: ${found.slice(0, 5).join(", ")}` : ""}`);
    failures += found.length ? 1 : 0;
  };
  const readers = [
    ["no script", { javaScriptEnabled: false }],
    ["less movement", { reducedMotion: "reduce" }],
    ["no preference", { reducedMotion: "no-preference" }],
  ];
  await Promise.all(readers.map(async ([who, options]) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
    await Promise.all(pages.map(async (name) => {
      const page = await context.newPage();
      await page.goto(`file://${join(site, name)}`);
      // The insurance of motion.js lands everything after four seconds.
      if (who === "no preference") await page.waitForTimeout(4500);
      // A short arrival may still be playing: what stays unseen is what counts.
      let found = await page.evaluate(unseen);
      for (let i = 0; found.length && i < 10; i++) {
        await page.waitForTimeout(300);
        found = await page.evaluate(unseen);
      }
      const moving = await page.evaluate((still) => document.getAnimations()
        .filter((a) => (still ? a.playState === "running" && a.effect.getComputedTiming().duration > 1
          : a.effect.getComputedTiming().iterations !== 1))
        .map((a) => a.animationName || a.transitionProperty), who === "less movement");
      check(`${who}, ${name}: everything is visible`, found);
      check(`${who}, ${name}: ${who === "less movement" ? "nothing moves" : "nothing repeats"}`, moving);
      // Another rule on the same ::before once left the light in a corner of its card.
      check(`${who}, ${name}: the light covers its whole card`, await page.evaluate(() => [...document.querySelectorAll(".card, .mod")].filter((c) => {
        const l = getComputedStyle(c, "::before");
        return c.offsetWidth && (Math.abs(parseFloat(l.width) - c.clientWidth) > 1 || Math.abs(parseFloat(l.height) - c.clientHeight) > 1);
      }).map((c) => c.querySelector("h3")?.textContent ?? c.className)));
      if (name === "fr/index.html") {
        check(`${who}: the names around the mascot are decoration`,
          await page.evaluate(() => (document.querySelector(".orbit")?.getAttribute("aria-hidden") === "true" ? [] : ["heard"])));
      }
      await page.close();
    }));
  }));

  // A preset is a control, not an effect: asking for less movement keeps it.
  for (const name of ["compose.html", "fr/compose.html"]) {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const composer = await context.newPage();
    await composer.goto(`file://${join(site, name)}`);
    const config = () => composer.evaluate(() => document.querySelector("#composer").innerText);
    const found = [];
    if (await composer.locator(".preset").first().isVisible()) {
      const before = await config();
      await composer.click('[data-preset="solo"]');
      if ((await config()) === before) found.push("applies nothing");
    } else found.push("hidden");
    check(`less movement, ${name}: a preset is offered and applies`, found);
    await context.close();

    const files = (p) => p.evaluate(() => ["install", "config"].map((f) => document.getElementById(`composer-${f}`).textContent));
    const [still, live] = await Promise.all([false, true].map(async (javaScriptEnabled) => {
      const p = await (await browser.newContext({ javaScriptEnabled })).newPage();
      await p.goto(`file://${join(site, name)}`);
      return p;
    }));
    const ticked = () => live.evaluate(() => [...document.querySelectorAll('[name="c-impl"]:checked')].map((i) => i.value).join());
    const before = await files(still);
    const loaded = await files(live);
    check(`${name}: the script writes the files the page already shows`, before.filter((text, i) => text !== loaded[i]));
    check(`${name}: no stack is ticked at load`, [await ticked()].filter(Boolean));

    await live.locator('[name="c-impl"][value="rust"]').evaluate((box) => box.click());
    for (const preset of ["solo", "exploring", "production", "othertracker"]) {
      await live.click(`[data-preset="${preset}"]`);
      const [install, yaml] = await files(live);
      const wrong = [];
      if ((await ticked()) !== "rust") wrong.push(await ticked() || "nothing ticked");
      if (!install.includes("/plugin install scrumia-impl-rust@scrumia")) wrong.push("not installed");
      if (!yaml.includes("\napps:\n  - name: api\n") || yaml.includes("apps: []")
        || !yaml.endsWith('    modules:\n      "tibs245/scrumia:scrumia-impl-rust": {}')) wrong.push("app not declared");
      check(`${name}: ${preset} leaves the ticked stack alone`, wrong);
    }
    await Promise.all([still, live].map((p) => p.context().close()));
  }

  // The window of the studio slides when asked, and says where one is.
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`file://${join(site, "studio.html")}`);
  const shown = () => page.evaluate(() => document.querySelector(".window-count").textContent[0]
    + Math.round(document.querySelector(".window-track").scrollLeft / document.querySelector(".window-track").clientWidth + 1));
  const after = async (what, act, wanted) => {
    await act();
    await page.waitForTimeout(1200);
    const now = await shown();
    check(`the window of the studio, ${what}`, now === wanted ? [] : [now]);
  };
  await after("left alone, stays", async () => {}, "11");
  await after("an arrow", () => page.click('[data-move="1"]'), "22");
  await after("the keyboard", async () => { await page.focus(".window-track"); await page.keyboard.press("ArrowRight"); }, "33");
  await after("a use", () => page.click('.tour-uses a[href="#edit"]'), "77");
  await browser.close();
  console.log(`\n${failures} failure(s)`);
  process.exit(failures ? 1 : 0);
})();
