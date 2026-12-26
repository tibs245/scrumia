// Drives the exported page in a browser. Usage: node page.js <page.html> [<directory for screenshots>]
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const [page_, shots] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const sizes = { wide: { width: 1280, height: 860 }, narrow: { width: 390, height: 844 } };
  // One page per size and theme, each with its own storage, all at once.
  await Promise.all(Object.entries(sizes).flatMap(([name, viewport]) => ["light", "dark"].map(async (colorScheme) => {
    const page = await browser.newPage({ viewport, colorScheme });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const data = await page.goto(`file://${page_}`).then(() => page.evaluate(() => window.SNAPSHOT));
    assert.ok(data.links.length, "export with scrumia-extends on PATH, or the links are not tried");
    assert.ok(data.pages.length);
    const routes = ["links", "documentation", ...data.pages.map((p) => `page/${encodeURIComponent(p.id)}`), "", "map", "relations", ...data.bricks.map((b) => `relations/${b.id}`), "todo", "preferences", "proposals", "decisions", "analysis", "find/queue", ...data.decisions.map((d) => `decision/${d.id}`), ...data.bricks.map((b) => `analysis/${b.id}`), ...data.bricks.map((b) => `brick/${b.id}`), ...data.legacy.map((l) => `old/${l.id}`), ...data.proposals.map((p) => `proposal/${p.id}`)];
    for (const route of routes) {
      await page.evaluate((r) => (location.hash = `#/${r}`), route);
      await page.waitForTimeout(20);
      assert.ok(await page.locator("h1").count(), `${route} shows nothing`);
      assert.equal(await page.locator("h1", { hasText: "Not here any more" }).count(), 0, route);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${name}: ${route || "tree"} scrolls sideways by ${over}`);
      const dead = await page.evaluate(() => [...document.querySelectorAll("main a:not([target=_blank])")].map((a) => a.getAttribute("href")).filter((h) => {
        const [, screen, ...rest] = h.split("/");
        if (["", "map", "relations", "todo", "analysis", "proposals", "decisions", "preferences", "links", "documentation"].includes(screen) && !rest.length) return false;
        const id = decodeURIComponent(rest.join("/"));
        return !({ brick: window.SNAPSHOT.bricks, relations: window.SNAPSHOT.bricks, analysis: window.SNAPSHOT.bricks, old: window.SNAPSHOT.legacy, proposal: window.SNAPSHOT.proposals, decision: window.SNAPSHOT.decisions, page: window.SNAPSHOT.pages }[screen] || []).some((x) => x.id === id);
      }));
      assert.deepEqual(dead, [], `${route} leads nowhere`);
    }
    if (name === "narrow") {
      assert.equal(await page.locator("nav a", { hasText: "Links" }).isVisible(), false);
      await page.getByRole("button", { name: "Menu" }).click();
    }
    assert.equal(await page.locator("nav a", { hasText: "Links" }).isVisible(), true);
    if (shots) {
      for (const [file, route] of [["tree", ""], ["map", "map"], ["todo", "todo"], ["preferences", "preferences"], ["brick", "brick/feature/questions-inbox"], ["relations", "relations/feature/questions-inbox"], ["analysis", "analysis"], ["weight", "analysis/feature/roadmap"], ["links", "links"], ["documentation", "documentation"], ["page", `page/${encodeURIComponent(data.pages.find((p) => p.text.includes("|---")).id)}`], ["proposals", "proposals"], ["proposal", "proposal/protect-two-processes"], ["decisions", "decisions"], ["decision", "decision/how-agents-learn-what-changed"]]) {
        await page.evaluate((r) => (location.hash = `#/${r}`), route);
        await page.waitForTimeout(80);
        await page.screenshot({ path: `${shots}/${name}-${colorScheme}-${file}.png` });
      }
    }
    if (name === "wide") {
      await page.evaluate(() => (location.hash = "#/analysis/feature/roadmap"));
      const sprint = data.bricks.find((b) => b.id === "feature/roadmap").weight.parts.findIndex((p) => p.id === "data/sprint");
      await page.locator(`.part[data-part="${sprint}"]`).hover();
      assert.match(await page.locator(".tip").innerText(), /^\d+ words A sprint of the roadmap, \d+ %$/);
      assert.equal(await page.locator("details.on").getAttribute("data-row"), String(sprint));
      for (const b of data.bricks.filter((x) => x.sketch)) {
        await page.evaluate((id) => (location.hash = `#/brick/${id}`), b.id);
        await page.locator("h1", { hasText: b.title }).waitFor();
        const drawing = page.frameLocator("iframe");
        await drawing.locator("body").waitFor();
        const numbers = await drawing.locator("[data-n]").evaluateAll((all) => [...new Set(all.map((e) => e.dataset.n))]);
        assert.ok(numbers.length, `${b.id}: the sketch draws no rule`);
        // Its own rules and those of what it includes, each once: a Why is read apart.
        const ids = (await page.locator(".fact .id").allTextContents()).map((x) => x.split(" ")[0]).sort();
        const holds = b.weight.parts.flatMap((p) => data.bricks.find((x) => x.id === p.id).facts.filter((f) => f.view !== "Why").map((f) => `${p.id}.${f.name}`)).sort();
        assert.deepEqual(ids, holds, `${b.id}: a rule is missing or shown twice`);
        assert.deepEqual(await page.locator(".number").allInnerTexts(), numbers, `${b.id}: the drawing and the rules disagree`);
      }
      await page.evaluate(() => (location.hash = "#/map"));
      const shared = page.locator('.node[data-id="constraint/one-write-queue"]');
      await shared.focus();
      const lit = await page.locator(".node.on").evaluateAll((all) => all.map((n) => n.dataset.id));
      for (const f of ["issues-table", "questions-inbox", "roadmap"]) assert.ok(lit.includes(`feature/${f}`), `${f} is not lit`);
      assert.ok(!lit.includes("feature/studio-map"));
      // The page moving under a mouse that rests must not steal what the keyboard lit.
      const map = await page.locator(".map").boundingBox();
      await page.mouse.move(map.x + map.width - 40, 300);
      await page.locator('.node[data-id="data/brick"]').focus();
      await page.evaluate(() => scrollBy(0, 200));
      await page.waitForTimeout(100);
      assert.ok(await page.locator('.node.on[data-id="data/brick"]').count(), "a resting mouse steals the light from the keyboard");

      await page.evaluate(() => (location.hash = "#/relations/feature/questions-inbox"));
      await page.locator(".relations").waitFor();
      const inbox = data.bricks.find((b) => b.id === "feature/questions-inbox");
      const drawn = await page.locator(".relations .node").evaluateAll((all) => all.map((n) => n.dataset.id));
      for (const { id } of inbox.weight.parts) assert.ok(drawn.includes(id), `${id} is not drawn`);
      for (const f of ["issues-table", "roadmap"]) assert.ok(drawn.includes(`feature/${f}`), `${f} shares a brick and is not drawn`);
      // A common constraint is not a tie like a common mechanism: the two are never listed as one.
      await page.evaluate(() => (location.hash = "#/relations/feature/html-css-and-accessibility"));
      await page.locator(".relations .loose h3", { hasText: "Only the same constraint" }).waitFor();
      await page.locator('.relations .node[data-id="feature/http-transport"]', { hasText: "In common: Every rule of the module cites its source" }).click();
      const said = data.bricks.find((b) => b.id === "feature/http-transport").summaries.en.find((l) => l.facts.includes("value")).text;
      assert.equal(await page.locator("#drawer .inside > p").first().textContent(), `${said} `);
      await page.getByRole("button", { name: "Close" }).click();
      await page.evaluate(() => (location.hash = "#/relations/feature/questions-inbox"));
      await page.locator('.relations .node[data-id="feature/roadmap"]').waitFor();
      // The lines are drawn once the columns have their size, all in one pass.
      await page.locator(".relations .wires path[d]").first().waitFor({ state: "attached" });
      assert.ok(await page.locator(".relations .wires path[d]").count() >= inbox.weight.parts.length);
      assert.ok(await page.locator(".relations .wires .far").count());
      // Beside the drawer the room is short: the columns stack instead of squeezing the names.
      await page.locator('.relations .node[data-id="feature/roadmap"]').click();
      await page.locator("#drawer h2", { hasText: "The roadmap" }).waitFor();
      const widths = await page.locator(".relations .node").evaluateAll((all) => all.map((n) => n.clientWidth));
      assert.ok(Math.min(...widths) >= 200, `names squeezed in ${Math.min(...widths)}px beside the drawer`);
      await page.getByRole("button", { name: "Close" }).click();

      await page.evaluate(() => (location.hash = "#/"));
      await page.getByRole("button", { name: /^Contract/ }).focus();
      await page.keyboard.press("Enter");
      assert.match(await page.evaluate(() => document.activeElement.textContent), /^Contract/, "a control that redraws its screen loses the focus");
      const hasContract = data.bricks.filter((b) => b.kind === "feature" && b.facts.some((f) => f.view === "Contract")).length;
      assert.equal(await page.locator(".tree > section > ul > li").count(), hasContract);
      await page.getByRole("button", { name: /^Contract/ }).click();
      await page.getByRole("button", { name: "The questions inbox", exact: true }).click();
      const drawer = page.getByRole("dialog", { name: "The questions inbox" });
      await drawer.getByText(inbox.summaries.en.find((l) => l.facts.includes("value")).text).waitFor();
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
      if (shots) await page.screenshot({ path: `${shots}/${name}-${colorScheme}-drawer.png` });
      await page.keyboard.press("Escape");
      assert.equal(await drawer.count(), 0);
      assert.equal(await page.evaluate(() => document.activeElement.textContent), "The questions inbox");
      await page.keyboard.press("Enter");
      await drawer.getByRole("link", { name: "Read it" }).click();
      await page.locator("h1", { hasText: "The questions inbox" }).waitFor();
      assert.equal(await drawer.count(), 0);
      await page.evaluate(() => (location.hash = "#/"));

      await page.evaluate(() => (location.hash = "#/decisions"));
      const cards = page.locator("main .asks");
      assert.equal(await cards.count(), data.decisions.length);
      await page.getByLabel("State").selectOption("settled-by-agent");
      assert.equal(await cards.count(), data.decisions.filter((d) => d.state === "settled-by-agent").length);
      await page.getByLabel("State").selectOption("");
      await cards.first().click();
      await page.locator("h1", { hasText: data.decisions[0].title }).waitFor();
      const read = (await page.locator("main").innerText()).toLowerCase();
      const answered = { open: "suggested answer", "settled-by-agent": "an agent chose, nobody has confirmed", "settled-by-person": "decided" };
      const order = [data.decisions[0].title, data.decisions[0].situation, answered[data.decisions[0].state], "the choices", "where it comes from"].map((t) => read.indexOf(t.toLowerCase()));
      assert.ok(order.every((at, i) => at > (order[i - 1] ?? -1)), `not answer first: ${order}`);
      assert.equal(await page.getByRole("button", { name: "Decide" }).count(), 0);
      const look = async (state) => {
        await page.evaluate((id) => (location.hash = `#/decision/${id}`), data.decisions.find((d) => d.state === state).id);
        await page.locator(`.answer.${state}`).waitFor();
        return page.evaluate(() => [".answer", ".picked"].map((c) => getComputedStyle(document.querySelector(c)).borderTopColor));
      };
      const [person, agent] = [await look("settled-by-person"), await look("settled-by-agent")];
      assert.equal(person[0], person[1], "the answer and the option chosen are framed alike");
      assert.ok(!agent.includes(person[0]), "an agent's choice does not look settled");
      const colours = async (colorScheme) => {
        await page.emulateMedia({ colorScheme });
        await page.evaluate(() => (location.hash = "#/brick/feature/questions-inbox"));
        await page.locator("iframe").first().waitFor();
        return page.evaluate(() => [getComputedStyle(document.querySelector(".band.top")).backgroundColor, getComputedStyle(document.querySelector("iframe")).filter]);
      };
      const [day, night] = [await colours("light"), await colours("dark")];
      assert.ok(day.every((c, i) => c !== night[i]), `the same by day and by night: ${day}`);
      await page.emulateMedia({ colorScheme: null });
      await page.evaluate(() => (location.hash = "#/"));

      const row = page.locator('.tree li[data-id="feature/questions-inbox"]');
      await row.locator(".fold").first().click();
      const uses = [...new Set(data.bricks.find((b) => b.id === "feature/questions-inbox").uses.map((u) => u.id))];
      assert.deepEqual(await row.locator(":scope > ul > li").evaluateAll((all) => all.map((x) => x.dataset.id).sort()), uses.sort());
      const nested = row.locator(":scope > ul > li:has(button.fold)").first();
      await nested.locator(".fold").first().click();
      assert.ok(await nested.locator(":scope > ul > li").count());

      const box = page.getByRole("combobox");
      const options = page.getByRole("option");
      await page.keyboard.press("Control+k");
      assert.deepEqual(await options.locator(".what").allInnerTexts(), ["Features", "Relations", "Map", "To do", "Decisions", "Roadmap", "Analysis", "Documentation", "Links", "My display"]);
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await page.locator("h1", { hasText: "What the specs are made of" }).waitFor();
      await page.keyboard.press("Control+k");
      await page.keyboard.type("questions inb");
      await page.keyboard.press("Enter");
      await page.locator("h1", { hasText: "The questions inbox" }).waitFor();
      await page.getByRole("link", { name: "Analysis", exact: true }).first().focus();
      await page.keyboard.press("Control+k");
      await page.keyboard.type("zzqx");
      await page.getByText("Nothing for “zzqx”").waitFor();
      const before = page.url();
      await page.keyboard.press("Enter");
      assert.equal(page.url(), before);
      await page.keyboard.press("Escape");
      assert.equal(await box.count(), 0);
      assert.equal(await page.evaluate(() => document.activeElement.textContent), "Analysis");
      await page.getByRole("button", { name: "Search", exact: true }).click();
      await box.fill("two processes");
      await options.filter({ hasText: "are not protected" }).first().waitFor();
      await box.fill(data.pages[0].title);
      await page.locator("#answers [aria-label=Documentation] a", { hasText: data.pages[0].title }).first().waitFor();
      const groups = await page.locator("#answers [role=group]").evaluateAll((all) => all.map((g) => g.getAttribute("aria-label")));
      assert.equal(groups.at(-1), "Documentation");
      await box.fill("public si");
      assert.equal(await page.getByRole("option", { name: /Public site/ }).getAttribute("href"), data.links.find((l) => l.name === "Public site").address);
      await box.fill("two processes");
      await options.filter({ hasText: "are not protected" }).first().click();
      await page.locator("h1", { hasText: "Writes go through one queue" }).waitFor();
      await page.getByRole("button", { name: "Test", exact: true }).click();
      await page.getByText("Nothing here for this reading.").waitFor();
      // What is hidden here is hidden on the next brick, and one control brings it back.
      await page.evaluate(() => (location.hash = "#/brick/feature/questions-inbox"));
      const rules = page.locator("main h2", { hasText: "Rules" });
      await page.locator("main h2", { hasText: "Acceptance criteria" }).waitFor();
      assert.equal(await rules.count(), 0);
      await page.getByRole("button", { name: /^Rules/ }).click();
      assert.equal(await rules.count(), 1);
      await page.getByRole("button", { name: "All", exact: true }).click();
      await page.getByRole("button", { name: "Hide Rules" }).click();
      assert.equal(await rules.count(), 0);
      assert.equal(await page.locator(".fact[open]").count(), 0);
      await page.getByRole("button", { name: "All", exact: true }).click();
      // Always the same lists in the same order, the essential first, each line with its origin.
      assert.deepEqual(await page.locator("main .sorted h2").allInnerTexts(), ["1. Rules", "2. Constraints", "3. Contract and data", "4. Acceptance criteria", "5. Technical"]);
      const inboxRules = page.locator("main .sorted").first().locator(".fact");
      const essential = data.bricks.find((b) => b.id === "feature/questions-inbox").facts.filter((f) => f.case === "essential").length;
      assert.deepEqual((await inboxRules.evaluateAll((all) => all.map((x) => Boolean(x.querySelector(".key"))))).lastIndexOf(true), essential - 1);
      assert.equal(await page.locator(".sorted .fact .area.source", { hasText: "This project" }).count(), await page.locator(".sorted .fact").count());
      // A summary opens on the rules it sums up, word for word.
      await inboxRules.first().locator("summary").click();
      await inboxRules.first().getByText("The model parks a question that belongs to the person").waitFor();
      // As if a module shipped one of its constraints: it can be told apart and set aside.
      await page.evaluate(() => { bricks.get("constraint/one-write-queue").module = "scrumia-design"; return route(); });
      const from = page.locator(".sorted .area.source", { hasText: "scrumia-design" });
      assert.equal(await from.first().getAttribute("data-hue"), data.looks.find((l) => l.module === "scrumia-design").colour);
      await page.getByRole("button", { name: /^scrumia-design/ }).click();
      assert.equal(await from.count(), 0);
      assert.ok(await page.locator(".sorted .fact").count());
      await page.evaluate(() => { bricks.get("constraint/one-write-queue").module = null; reading.off.clear(); return route(); });
      await page.getByRole("button", { name: "Titles" }).click();
      await inboxRules.first().getByText("Park instead of block").waitFor();
      await page.getByRole("button", { name: "In full" }).click();
      assert.equal(await page.locator(".fact:not([open])").count(), 0);
      assert.equal(await page.getByRole("button", { name: /Approve/ }).count(), 0);
    }
    // The widest typeface must fit everywhere too, and a theme chosen here wins over the system's.
    await page.evaluate(() => (location.hash = "#/preferences"));
    const other = colorScheme === "light" ? "Dark" : "Light";
    await page.getByLabel(other, { exact: true }).check();
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), other.toLowerCase());
    const wears = (kind) => page.locator(`section[aria-label="${kind}"] .band`).getAttribute("data-hue");
    await page.getByRole("group", { name: "Colour, Feature" }).getByRole("button", { name: "Red" }).click();
    assert.deepEqual([await wears("Feature"), await wears("Constraint")], ["red", "teal"]);
    // A brick included several times is read once, and opens on each of its readings.
    await page.evaluate(() => { location.hash = "#/brick/feature/github-tracking"; });
    await page.getByRole("heading", { name: "GitHub tracking" }).waitFor();
    const echoes = page.locator(".sorted .fact", { hasText: "Comment on the issue" });
    assert.equal(await echoes.count(), 1);
    assert.ok(await echoes.locator(".told > p, .told > span:not(.id), .told > div").count() > 1);
    await page.evaluate(() => { location.hash = "#/preferences"; });
    await page.getByRole("heading", { name: "My display" }).waitFor();
    // The project read in its other language: its words change, those of the studio do not.
    await page.locator("input[name=reading-language][value=fr]").check();
    await page.evaluate(() => { location.hash = "#/brick/feature/questions-inbox"; });
    await page.getByRole("heading", { level: 1, name: "La boîte à questions" }).waitFor();
    await page.locator(".area", { hasText: "Comment le travail avance" }).first().waitFor();
    await page.getByRole("heading", { name: "1. Rules" }).waitFor();
    await page.evaluate(() => { reading.length = "short"; return route(); });
    await page.locator(".said", { hasText: "L'agent met sa question de côté" }).waitFor();
    await page.keyboard.press("Control+k");
    await page.locator("#query").fill("question de côté avance");
    await page.locator("#answers [role=option]", { hasText: "L'agent met sa question de côté" }).waitFor();
    await page.keyboard.press("Escape");
    await page.evaluate(() => { location.hash = "#/preferences"; });
    await page.locator("input[name=reading-language][value=interface]").check();
    await page.getByRole("group", { name: "Colour, Acceptance criterion" }).getByRole("button", { name: "Teal" }).click();
    assert.deepEqual([await wears("Acceptance criterion"), await wears("Constraint")], ["teal", "violet"]);
    const module = page.locator('section[aria-label="scrumia-specs"]');
    await module.getByRole("button", { name: "Gold" }).click();
    await module.getByText("Another icon").click();
    await module.locator("[title=anchor]").click();
    assert.equal(await module.locator(".area.source").getAttribute("data-hue"), "gold");
    await page.getByRole("button", { name: "Back to the first settings" }).click();
    assert.equal(await module.locator(".area.source").getAttribute("data-hue"), data.looks.find((l) => l.module === "scrumia-specs").colour);
    assert.deepEqual([await wears("Feature"), await wears("Constraint")], ["teal", "red"]);
    // French is the longer of the two languages.
    await page.locator("input[name=language][value=fr]").check();
    await page.locator("h1", { hasText: "Mon affichage" }).waitFor();
    await page.getByLabel("OpenDyslexic").check();
    assert.ok(await page.evaluate(() => document.fonts.ready.then(() => [...document.fonts].some((f) => f.family.includes("OpenDyslexic") && f.status === "loaded"))));
    for (const route of ["", "map", "relations/feature/questions-inbox", "todo", "links", "documentation", "find/queue", "preferences", "proposals", "decisions", "decision/how-agents-learn-what-changed", "analysis", "brick/feature/questions-inbox", "analysis/feature/roadmap", "proposal/protect-two-processes"]) {
      await page.evaluate((r) => (location.hash = `#/${r}`), route);
      await page.waitForTimeout(40);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${name}: ${route || "tree"} scrolls sideways by ${over} in OpenDyslexic`);
      const cut = await page.evaluate(() => [...document.querySelectorAll(".places a, .places button, .node")].filter((x) => x.scrollWidth > x.clientWidth || x.scrollHeight > x.clientHeight + 1).map((x) => x.textContent));
      assert.deepEqual(cut, [], `${name}: ${route || "tree"} cuts words in OpenDyslexic`);
      if (shots) await page.screenshot({ path: `${shots}/${name}-${colorScheme}-dyslexic-${route.replaceAll("/", "-") || "tree"}.png` });
    }
    assert.deepEqual(await page.evaluate(() => [...window.UNTRANSLATED]), [], "left in English");
    await page.reload();
    assert.equal(await page.evaluate(() => document.documentElement.lang), "fr");
    assert.equal(await page.evaluate(() => document.documentElement.dataset.font), "opendyslexic");
    await page.evaluate(() => localStorage.clear());
    await page.close();
  })));
  assert.deepEqual(errors, []);
  await browser.close();
  console.log("page: every screen opens, fits and leads somewhere");
})().catch((e) => { console.error(e); process.exit(1); });
