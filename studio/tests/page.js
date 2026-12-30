// Drives the exported page in a browser. Usage: node page.js <page.html> [<directory for screenshots>]
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const [page_, shots] = process.argv.slice(2);

/** What is chosen is shown a moment after the click: asked again until it is so, or for good. */
async function soon(read, expected, says) {
  for (let i = 0; i < 40; i++) {
    try { return assert.deepEqual(await read(), expected); } catch { await new Promise((r) => setTimeout(r, 50)); }
  }
  assert.deepEqual(await read(), expected, says);
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const sizes = { wide: { width: 1280, height: 860 }, narrow: { width: 390, height: 844 } };
  // One page per size and theme, each with its own storage, all at once.
  await Promise.all(Object.entries(sizes).flatMap(([name, viewport]) => ["light", "dark"].map(async (colorScheme, i) => {
    const page = await browser.newPage({ viewport, colorScheme });
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(String(e)));
    // Whatever a project writes, reading its page tells nobody.
    page.on("request", (r) => /^(file|data|blob|about):/.test(r.url()) || errors.push(`asked for ${r.url()}`));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const data = await page.goto(`file://${page_}`).then(() => page.evaluate(() => window.SNAPSHOT));
    assert.ok(data.links.length, "export with SCRUMIA_MODULE_DIR set to plugins/, or the links are not tried");
    assert.ok(data.pages.length);
    const settings = ["project", "project/browse", "project/guide", "project/team", ...data.offers.map((o) => `project/browse/${o.module}`), ...new Set(data.folders.flatMap((f) => f.modules.map((x) => `project/installed/${x.module}`)))];
    assert.ok(settings.length > 30, "export with SCRUMIA_MODULE_DIR set to plugins/, or the modules are not tried");
    const routes = ["links", "documentation", ...settings, "journeys", ...data.areas.map((a) => `area/${encodeURIComponent(a.name)}`), ...data.journeys.map((j) => `journey/${j.id}`), ...data.pages.map((p) => `page/${encodeURIComponent(p.id)}`), "", "map", "relations", ...data.bricks.map((b) => `relations/${b.id}`), "todo", "preferences", "proposals", "decisions", "analysis", ...(data.maturity?.ready ? ["risks"] : []), "find/queue", ...data.decisions.map((d) => `decision/${d.id}`), ...data.bricks.map((b) => `analysis/${b.id}`), ...data.bricks.map((b) => `brick/${b.id}`), ...data.legacy.map((l) => `old/${l.id}`), ...data.proposals.map((p) => `proposal/${p.id}`)];
    // A rule and a criterion of each brick: every rule has its page, a quarter of them for each size and theme.
    const turn = i + (name === "wide" ? 0 : 2);
    const some = data.bricks.filter((_, n) => n % 4 === turn);
    routes.push(...some.flatMap((b) => [b.facts.find((f) => !["Why", "Scope", "Criteria"].includes(f.view)), b.facts.find((f) => f.view === "Criteria")].filter(Boolean).map((f) => `rule/${b.id}.${f.name}`)));
    routes.push(...some.flatMap((b) => b.groups.slice(0, 1).map((g) => `group/${b.id}.${g.name}`)));
    for (const route of routes) {
      await page.evaluate((r) => (location.hash = `#/${r}`), route);
      await page.waitForTimeout(20);
      assert.ok(await page.locator("h1").count(), `${route} shows nothing`);
      await soon(() => page.locator("h1", { hasText: "Not here any more" }).count(), 0, route);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${name}: ${route || "tree"} scrolls sideways by ${over}`);
      const dead = await page.evaluate((settings) => [...document.querySelectorAll("main a:not([target=_blank])")].map((a) => a.getAttribute("href")).filter((h) => {
        const [, screen, ...rest] = h.split("/");
        if (["", "map", "relations", "todo", "analysis", "proposals", "decisions", "preferences", "links", "documentation", "project", "journeys", ...(window.SNAPSHOT.maturity?.ready ? ["risks"] : [])].includes(screen) && !rest.length) return false;
        if (settings.includes([screen, ...rest].join("/"))) return false;
        const id = decodeURIComponent(rest.join("/"));
        // Whatever was searched for has its page.
        if (screen === "find" && id) return false;
        if (screen === "group") return !window.SNAPSHOT.bricks.some((b) => b.groups.some((g) => `${b.id}.${g.name}` === id));
        if (screen === "rule") return !window.SNAPSHOT.bricks.some((b) => id.startsWith(`${b.id}.`) && b.facts.some((f) => `${b.id}.${f.name}` === id));
        return !({ brick: window.SNAPSHOT.bricks, relations: window.SNAPSHOT.bricks, analysis: window.SNAPSHOT.bricks, old: window.SNAPSHOT.legacy, proposal: window.SNAPSHOT.proposals, decision: window.SNAPSHOT.decisions, page: window.SNAPSHOT.pages, journey: window.SNAPSHOT.journeys, area: window.SNAPSHOT.areas.map((a) => ({ id: a.name })) }[screen] || []).some((x) => x.id === id);
      }), settings);
      assert.deepEqual(dead, [], `${route} leads nowhere`);
      // From anywhere below a place of the menu, the way back is written, and this screen is its last step.
      // The tabs of the settings say it themselves.
      if (settings.includes(route)) await soon(() => page.locator("main nav [aria-current=page]").count(), 1, route);
      else if (route.includes("/") && !route.startsWith("find/")) {
        const way = page.getByRole("navigation", { name: "Where you are" });
        assert.ok(await way.locator("a").count(), `${route} does not say where it stands`);
        await soon(() => way.locator("li:last-child [aria-current=page]").count(), 1, route);
      }
    }
    // Optional: no trace of it in a project that does not ask for it.
    if (!data.maturity?.ready) {
      for (const route of ["analysis", `brick/${data.bricks[0].id}`, "brick/feature/questions-inbox"]) {
        await page.evaluate((r) => (location.hash = `#/${r}`), route);
        await page.locator(route === "analysis" ? "[data-how-far]" : "[data-band]").first().waitFor();
        assert.equal(await page.locator("[data-further], [data-risk], a[href='#/risks']").count(), 0, `${route} shows what nobody asked for`);
      }
    }
    if (name === "narrow") {
      assert.equal(await page.locator("nav a", { hasText: "Links" }).isVisible(), false);
      await page.getByRole("button", { name: "Menu" }).click();
    }
    assert.equal(await page.locator("nav a", { hasText: "Links" }).isVisible(), true);
    if (shots) {
      for (const [file, route] of [["tree", ""], ["map", "map"], ["todo", "todo"], ["preferences", "preferences"], ["brick", "brick/feature/questions-inbox"], ["relations", "relations/feature/questions-inbox"], ["analysis", "analysis"], ["weight", "analysis/feature/roadmap"], ["links", "links"], ["documentation", "documentation"], ["journeys", "journeys"], ["project", "project"], ["page", `page/${encodeURIComponent(data.pages.find((p) => p.text.includes("|---")).id)}`], ["proposals", "proposals"], ["proposal", "proposal/protect-two-processes"], ["decisions", "decisions"], ["decision", "decision/how-agents-learn-what-changed"]]) {
        await page.evaluate((r) => (location.hash = `#/${r}`), route);
        await page.waitForTimeout(80);
        await page.screenshot({ path: `${shots}/${name}-${colorScheme}-${file}.png` });
      }
    }
    if (name === "wide") {
      await page.evaluate(() => (location.hash = "#/analysis/feature/roadmap"));
      // Pointing at a section says what it is, and shows it in the list below.
      const weight = data.bricks.find((b) => b.id === "feature/roadmap").weight;
      const sprint = weight.parts.findIndex((p) => p.id === "data/sprint");
      const point = async (n) => {
        const bar = await page.locator("[data-bar] svg.ts-chart").boundingBox();
        const before = weight.parts.slice(0, n).reduce((sum, p) => sum + p.words, 0);
        await page.mouse.move(bar.x + (bar.width * (before + weight.parts[n].words / 2)) / weight.total, bar.y + bar.height / 2);
      };
      await page.evaluate(() => Promise.all(document.getAnimations().map((x) => x.finished)));
      await point(sprint);
      const tip = page.locator("[data-tip]");
      await tip.filter({ hasText: "A sprint of the roadmap" }).waitFor();
      assert.notEqual(await tip.evaluate((x) => getComputedStyle(x).backgroundColor), "rgba(0, 0, 0, 0)", "what is under shows through");
      assert.match(await tip.innerText(), /^A sprint of the roadmap\s+\d+ words \d+ % of the whole\s+Data, what is kept, and its shape · .+\.$/);
      assert.equal(await page.locator("details[data-row][data-on]").getAttribute("data-row"), String(sprint));
      await point(0);
      await tip.filter({ hasText: "Its own text" }).waitFor();
      await page.evaluate(() => (location.hash = "#/analysis"));
      const [first] = [...data.bricks].filter((b) => b.kind === "feature").sort((x, y) => y.weight.total - x.weight.total);
      assert.equal(await page.locator("[data-weighed]").first().getAttribute("data-weighed"), first.id);
      await page.locator("[data-weighed] [data-bar]").first().scrollIntoViewIfNeeded();
      const row0 = await page.locator("[data-weighed] [data-bar] svg.ts-chart").first().boundingBox();
      await page.evaluate(() => Promise.all(document.getAnimations().map((x) => x.finished)));
      await page.mouse.move(row0.x + 8, row0.y + row0.height / 2);
      await tip.filter({ hasText: "changing it concerns nobody else" }).waitFor();
      for (const b of data.bricks.filter((x) => x.sketch)) {
        await page.evaluate((id) => (location.hash = `#/brick/${id}`), b.id);
        await page.locator("h1", { hasText: b.title }).waitFor();
        const drawing = page.frameLocator("iframe");
        await drawing.locator("body").waitFor();
        const numbers = await drawing.locator("[data-n]").evaluateAll((all) => [...new Set(all.map((e) => e.dataset.n))]);
        assert.ok(numbers.length, `${b.id}: the sketch draws no rule`);
        // Its own rules and those of what it includes, each once: a Why is read apart.
        const ids = (await page.locator("[data-fact] [data-rule-id]").evaluateAll((all) => all.map((x) => x.dataset.ruleId))).sort();
        const holds = b.weight.parts.flatMap((p) => data.bricks.find((x) => x.id === p.id).facts.filter((f) => f.view !== "Why").map((f) => `${p.id}.${f.name}`)).sort();
        assert.deepEqual(ids, holds, `${b.id}: a rule is missing or shown twice`);
        assert.deepEqual(await page.locator("[data-number]").allInnerTexts(), numbers, `${b.id}: the drawing and the rules disagree`);
      }
      await page.evaluate(() => (location.hash = "#/map"));
      const shared = page.locator('[data-node="constraint/one-write-queue"]');
      await shared.focus();
      const lit = await page.locator("[data-node][data-on]").evaluateAll((all) => all.map((n) => n.dataset.node));
      for (const f of ["issues-table", "questions-inbox", "roadmap"]) assert.ok(lit.includes(`feature/${f}`), `${f} is not lit`);
      assert.ok(!lit.includes("feature/studio-map"));
      // The page moving under a mouse that rests must not steal what the keyboard lit.
      const map = await page.locator("[data-map]").boundingBox();
      await page.mouse.move(map.x + map.width - 40, 300);
      await page.locator('[data-node="data/brick"]').focus();
      await page.evaluate(() => scrollBy(0, 200));
      await page.waitForTimeout(100);
      assert.ok(await page.locator('[data-node][data-on][data-node="data/brick"]').count(), "a resting mouse steals the light from the keyboard");

      // A constraint says what it protects wherever one of its rules is met.
      const reason = data.bricks.find((b) => b.id === "constraint/one-write-queue").summaries.en.find((l) => l.facts.includes("protects")).text;
      await page.evaluate(() => (location.hash = "#/brick/constraint/one-write-queue"));
      await page.locator("main [data-reason=protects]", { hasText: reason }).waitFor();
      await page.evaluate(() => (location.hash = "#/brick/feature/questions-inbox"));
      // Its own subject is folded: the lists by type show every rule at once.
      const listed = page.getByRole("button", { name: "By type" });
      if (!(await listed.isVisible())) await page.getByText("Show and hide", { exact: true }).click();
      await listed.click();
      // The choices are as wide as what they act on, and once folded say what was chosen.
      const wide = (at) => page.locator(at).first().evaluate((x) => Math.round(x.getBoundingClientRect().width));
      assert.equal(await wide("[data-bar]"), await wide("[data-sorted]"));
      await page.getByText("Show and hide", { exact: true }).click();
      await page.locator("[data-bar] summary", { hasText: "By type" }).waitFor();
      await page.getByText("Show and hide", { exact: true }).click();
      const met = page.locator("[data-fact]", { has: page.locator('[data-rule-id^="constraint/one-write-queue."]') }).first();
      await met.locator("summary").click();
      await met.locator("[data-reason=protects]", { hasText: reason }).waitFor();
      await page.evaluate(() => (location.hash = "#/relations/feature/questions-inbox"));
      await page.locator('[data-node="constraint/one-write-queue"]').click();
      await page.locator("#drawer [data-reason=protects]", { hasText: reason }).waitFor();
      // A mechanism and a kind of data say what they serve, and never leave an unknown origin unsaid.
      for (const id of ["mechanism/settings-cascade", "data/question"]) {
        await page.evaluate((r) => (location.hash = `#/brick/${r}`), id);
        const serves = data.bricks.find((b) => b.id === id).summaries.en.find((l) => l.facts.includes("serves")).text;
        await page.locator("main [data-reason=serves]", { hasText: serves }).waitFor();
        await page.locator("main [data-reason=origin]").first().waitFor();
      }
      await page.evaluate(() => (location.hash = "#/relations/feature/questions-inbox"));
      await page.locator('[data-node="constraint/one-write-queue"]').click();
      await page.locator("#drawer [data-reason=protects]").waitFor();
      await page.locator("#drawer [aria-label=Close]").click();
      await page.locator("[data-map]").waitFor();
      const inbox = data.bricks.find((b) => b.id === "feature/questions-inbox");
      const drawn = await page.locator("[data-map] [data-node]").evaluateAll((all) => all.map((n) => n.dataset.node));
      for (const { id } of inbox.weight.parts) assert.ok(drawn.includes(id), `${id} is not drawn`);
      for (const f of ["issues-table", "roadmap"]) assert.ok(drawn.includes(`feature/${f}`), `${f} shares a brick and is not drawn`);
      // A common constraint is not a tie like a common mechanism: the two are never listed as one.
      await page.evaluate(() => (location.hash = "#/relations/feature/html-css-and-accessibility"));
      await page.locator("[data-loose] h3", { hasText: "Only the same constraint" }).waitFor();
      await page.locator('[data-map] [data-node="feature/http-transport"]', { hasText: "In common: Every rule of the module cites its source" }).click();
      const said = data.bricks.find((b) => b.id === "feature/http-transport").summaries.en.find((l) => l.facts.includes("value")).text;
      assert.equal(await page.locator("#drawer [data-why]").textContent(), `${said} `);
      await page.getByRole("button", { name: "Close" }).click();
      await page.evaluate(() => (location.hash = "#/relations/feature/questions-inbox"));
      await page.locator('[data-map] [data-node="feature/roadmap"]').waitFor();
      // The lines are drawn once the columns have their size, all in one pass.
      await page.locator("[data-map] > svg path[d]").first().waitFor({ state: "attached" });
      assert.ok(await page.locator("[data-map] > svg path[d]").count() >= inbox.weight.parts.length);
      assert.ok(await page.locator("[data-map] svg path[data-far]").count());
      // A journey holds in the window with its detours; its screens open the panel, their corner the page.
      const here = page.url();
      await page.evaluate(() => (location.hash = "#/journey/settle-and-share"));
      const way = page.locator("[data-diagram]");
      await way.locator('[data-screen="feature/studio-sharing"]').waitFor();
      if (await way.evaluate((d) => d.dataset.diagram === "spread")) {
        await page.waitForFunction(() => document.querySelectorAll("[data-diagram] path[data-way]").length === 8);
        assert.ok(await way.evaluate((d) => d.offsetHeight < innerHeight), "a journey does not hold in the window");
      }
      await way.locator('[data-screen="feature/studio-sharing"] button').click();
      await page.locator("#drawer [data-crossed=settle-and-share]").waitFor();
      await page.locator("#drawer [aria-label=Close]").click();
      await way.locator('[data-screen="feature/studio-sharing"] a').click();
      await page.locator("h1", { hasText: "sharing" }).waitFor();
      await page.goto(here);
      // Beside the drawer the room is short: the columns stack instead of squeezing the names.
      await page.locator('[data-map] [data-node="feature/roadmap"]').click();
      await page.locator("#drawer h2", { hasText: "The roadmap" }).waitFor();
      const widths = await page.locator("[data-map] [data-node]").evaluateAll((all) => all.map((n) => n.clientWidth));
      assert.ok(Math.min(...widths) >= 200, `names squeezed in ${Math.min(...widths)}px beside the drawer`);
      // In one go: the drawer gives the keyboard back a moment later, and must not take it from where one went meanwhile.
      const kept = await page.evaluate(async () => {
        document.querySelector("#drawer [aria-label=Close]").click();
        const to = document.querySelector("nav a");
        to.focus();
        await new Promise((r) => setTimeout(r, 200));
        return document.activeElement === to;
      });
      assert.ok(kept, "a closed drawer takes the keyboard back from where one went");
      await soon(() => page.locator("#drawer").count(), 0);

      // A new screen takes the focus: what follows is about someone who then moves it.
      await page.evaluate(() => (location.hash = "#/"));
      await page.locator("[data-tree]").waitFor();
      await soon(() => page.evaluate(() => document.activeElement.tagName), "MAIN");
      await page.getByRole("button", { name: /^Contract/ }).focus();
      await page.keyboard.press("Enter");
      await soon(() => page.evaluate(() => /^Contract/.test(document.activeElement.textContent)), true, "a control that redraws its screen loses the focus");
      const hasContract = data.bricks.filter((b) => b.kind === "feature" && b.facts.some((f) => f.view === "Contract")).length;
      await soon(() => page.locator("[data-tree] [data-area] > ul > li").count(), hasContract);
      await page.getByRole("button", { name: /^Contract/ }).click();
      // Under the feature it is a part of.
      await page.locator('[data-id="feature/session-panels"] [data-fold]').first().click();
      await page.getByRole("button", { name: "The questions inbox", exact: true }).click();
      const drawer = page.getByRole("dialog", { name: "The questions inbox" });
      await drawer.getByText(inbox.summaries.en.find((l) => l.facts.includes("value")).text).waitFor();
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
      if (shots) await page.screenshot({ path: `${shots}/${name}-${colorScheme}-drawer.png` });
      await page.keyboard.press("Escape");
      await soon(() => drawer.count(), 0);
      await soon(() => page.evaluate(() => document.activeElement.textContent), "The questions inbox");
      await page.keyboard.press("Enter");
      await drawer.getByRole("link", { name: "Read it" }).click();
      await page.locator("h1", { hasText: "The questions inbox" }).waitFor();
      await soon(() => drawer.count(), 0);
      await page.evaluate(() => (location.hash = "#/"));

      await page.evaluate(() => (location.hash = "#/decisions"));
      const cards = page.locator("main [data-asks]");
      await soon(() => cards.count(), data.decisions.filter((d) => !d.archived).length);
      await page.getByLabel("State").selectOption("settled-by-agent");
      await soon(() => cards.count(), data.decisions.filter((d) => d.state === "settled-by-agent").length);
      await page.getByLabel("State").selectOption("");
      await cards.first().click();
      await page.locator("h1", { hasText: data.decisions[0].title }).waitFor();
      const read = (await page.locator("main").innerText()).toLowerCase();
      const answered = { open: "suggested answer", "settled-by-agent": "an agent chose, nobody has confirmed", "settled-by-person": "decided" };
      const order = [data.decisions[0].title, data.decisions[0].situation, answered[data.decisions[0].state], "the choices", "where it comes from"].map((t) => read.indexOf(t.toLowerCase()));
      assert.ok(order.every((at, i) => at > (order[i - 1] ?? -1)), `not answer first: ${order}`);
      await soon(() => page.getByRole("button", { name: "Decide" }).count(), 0);
      const look = async (state) => {
        await page.evaluate((id) => (location.hash = `#/decision/${id}`), data.decisions.find((d) => d.state === state).id);
        await page.locator(`[data-answer=${state}]`).waitFor();
        return page.evaluate(() => ["[data-answer]", "[data-picked]"].map((c) => getComputedStyle(document.querySelector(c)).borderTopColor));
      };
      const person = await look("settled-by-person");
      assert.equal(person[0], person[1], "the answer and the option chosen are framed alike");
      // Once a person confirmed them all, none is left here: the decision is then lent this state, below.
      if (data.decisions.some((d) => d.state === "settled-by-agent")) assert.ok(!(await look("settled-by-agent")).includes(person[0]), "an agent's choice does not look settled");
      const colours = async (colorScheme) => {
        await page.emulateMedia({ colorScheme });
        await page.evaluate(() => (location.hash = "#/brick/feature/questions-inbox"));
        await page.locator("iframe").first().waitFor();
        return page.evaluate(() => [getComputedStyle(document.querySelector("[data-band]")).backgroundColor, getComputedStyle(document.querySelector("iframe")).filter]);
      };
      const [day, night] = [await colours("light"), await colours("dark")];
      assert.ok(day.every((c, i) => c !== night[i]), `the same by day and by night: ${day}`);
      await page.emulateMedia({ colorScheme: null });
      await page.evaluate(() => (location.hash = "#/"));

      await page.locator('[data-id="feature/session-panels"] [data-fold]').first().click();
      const row = page.locator('[data-tree] li[data-id="feature/questions-inbox"]');
      await row.locator("button[data-fold]").first().click();
      const uses = [...new Set(data.bricks.find((b) => b.id === "feature/questions-inbox").uses.map((u) => u.id))];
      await soon(() => row.locator(":scope > ul > li").evaluateAll((all) => all.map((x) => x.dataset.id).sort()), uses.sort());
      const nested = row.locator(":scope > ul > li:has(button[data-fold])").first();
      // Still unfolding, a slow machine presses beside it.
      await soon(() => row.locator(":scope > ul").evaluate((all) => all.style.height), "auto");
      await nested.locator("button[data-fold]").first().click();
      await nested.locator(":scope > ul > li").first().waitFor();

      const box = page.getByRole("combobox");
      const options = page.getByRole("option");
      await page.keyboard.press("Control+k");
      await soon(() => options.locator("[data-what]").allInnerTexts(), ["Features", "Journeys", "Relations", "Documentation", "Links", "To do", "Decisions", "Roadmap", "Analysis", "This project's settings", "My display"]);
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await soon(() => page.evaluate(() => location.hash), "#/relations");
      await page.keyboard.press("Control+k");
      await page.keyboard.type("questions inb");
      await page.keyboard.press("Enter");
      await page.locator("h1", { hasText: "The questions inbox" }).waitFor();
      // The search closed hands the keyboard to the page it led to: a link focused before that would lose it.
      await soon(() => page.evaluate(() => document.activeElement.id), "main");
      await page.getByRole("link", { name: "Analysis", exact: true }).first().focus();
      await page.keyboard.press("Control+k");
      await page.keyboard.type("zzqx");
      await page.getByText("Nothing for “zzqx”").waitFor();
      // A page that arrives under an open search leaves it the keyboard, and the words typed so far.
      await page.evaluate(() => (location.hash = "#/links"));
      await page.locator("h1", { hasText: "Links" }).waitFor();
      await page.keyboard.type("y");
      assert.equal(await page.locator("#query").inputValue(), "zzqxy");
      await page.keyboard.press("Backspace");
      await page.getByText("Nothing for “zzqx”").waitFor();
      const before = page.url();
      await page.keyboard.press("Enter");
      assert.equal(page.url(), before);
      // One letter wrong, and a question as one asks it.
      await page.locator("#query").fill("decisoin");
      await page.locator("[data-instead]", { hasText: "decision" }).waitFor();
      await page.locator("#query").fill("who approves");
      await page.locator('#answers [data-href^="#/decision/"]').first().waitFor();
      assert.ok(!(await page.locator("#answers").textContent()).includes("…"), "no sentence found is cut");
      await page.keyboard.press("Escape");
      await soon(() => box.count(), 0);
      await soon(() => page.evaluate(() => document.activeElement.textContent), "Analysis");
      await page.getByRole("button", { name: "Search", exact: true }).click();
      await box.fill("two processes");
      await options.filter({ hasText: "are not protected" }).first().waitFor();
      await box.fill(data.pages[0].title);
      await page.locator("#answers [aria-label=Documentation] [role=option]", { hasText: data.pages[0].title }).first().waitFor();
      const groups = await page.locator("#answers [role=group]").evaluateAll((all) => all.map((g) => g.getAttribute("aria-label")));
      assert.equal(groups.at(-1), "Documentation");
      await box.fill("public si");
      assert.equal(await page.getByRole("option", { name: /Public site/ }).getAttribute("data-href"), data.links.find((l) => l.name === "Public site").address);
      await box.fill("two processes");
      await options.filter({ hasText: "are not protected" }).first().click();
      await page.locator("h1", { hasText: "Writes go through one queue" }).waitFor();
      await page.getByRole("button", { name: "Test", exact: true }).click();
      await page.getByText("Nothing here for this reading.").waitFor();
      // What is hidden here is hidden on the next brick, and one control brings it back.
      await page.evaluate(() => (location.hash = "#/brick/feature/questions-inbox"));
      await page.getByRole("button", { name: "By type" }).click();
      const rules = page.locator("main h2", { hasText: "Rules" });
      await page.locator("main h2", { hasText: "Acceptance criteria" }).waitFor();
      await soon(() => rules.count(), 0);
      await page.getByRole("button", { name: /^Rules/ }).click();
      await soon(() => rules.count(), 1);
      await page.getByRole("button", { name: "All", exact: true }).click();
      await page.getByRole("button", { name: /^Rules/ }).click();
      await soon(() => rules.count(), 0);
      await soon(() => page.locator("[data-fact][open]").count(), 0);
      await page.getByRole("button", { name: "All", exact: true }).click();
      // Always the same lists in the same order, the essential first, each line with its origin.
      await soon(() => page.locator("main [data-sorted] h2").allInnerTexts(), ["1. Rules", "2. Constraints", "3. Contract and data", "4. Acceptance criteria", "5. Technical", "6. Scope"]);
      const inboxRules = page.locator("main [data-sorted]").first().locator("[data-fact]");
      const essential = data.bricks.find((b) => b.id === "feature/questions-inbox").facts.filter((f) => f.case === "essential").length;
      assert.deepEqual((await inboxRules.evaluateAll((all) => all.map((x) => x.querySelector("[data-notes]").textContent.includes("Essential")))).lastIndexOf(true), essential - 1);
      // A line says where it comes from only when it is not from here.
      await soon(() => page.locator("[data-sorted] [data-fact] [data-origin]", { hasText: "This project" }).count(), 0);
      const figures = await page.locator("[data-counted]").evaluateAll((all) => all.map((x) => [x.querySelector("b").textContent, x.dataset.counted]));
      const heads = await page.locator("main [data-sorted] [data-band]").evaluateAll((all) => all.map((x) => x.innerText.split("\n")).map((x) => [x.find((y) => /^\d+$/.test(y)), x[0].replace(/^\d+\. (\w+).*/, "$1").replace("Acceptance", "Criteria")]));
      for (const [n, list] of figures) assert.ok(heads.some((h) => h[0] === n && h[1] === list), `${list}: ${n} in the card, ${JSON.stringify(heads)} in the lists`);
      // A summary opens on the rules it sums up, word for word.
      await inboxRules.first().locator("summary").click();
      await inboxRules.first().getByText("The model parks a question that belongs to the person").waitFor();
      await page.getByRole("button", { name: "Titles" }).click();
      await inboxRules.first().getByText("Park instead of block").waitFor();
      await page.getByRole("button", { name: "In full" }).click();
      await soon(() => page.locator("[data-fact]:not([open])").count(), 0);
      await soon(() => page.getByRole("button", { name: /Approve/ }).count(), 0);
    }
    // The widest typeface must fit everywhere too, and a theme chosen here wins over the system's.
    await page.evaluate(() => (location.hash = "#/preferences"));
    const other = colorScheme === "light" ? "Dark" : "Light";
    await page.getByLabel(other, { exact: true }).click();
    await soon(() => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), other.toLowerCase());
    const wears = (kind) => page.locator(`section[aria-label="${kind}"] header`).getAttribute("data-hue");
    await page.getByRole("group", { name: "Colour, Feature" }).getByRole("button", { name: "Red" }).click();
    await soon(async () => [await wears("Feature"), await wears("Constraint")], ["red", "teal"]);
    // From the general view down to one rule, what proves it, and who follows it.
    const go = (hash) => page.evaluate((h) => { location.hash = h; }, hash);
    const parent = data.bricks.find((b) => b.id === "feature/session-panels");
    const [, child] = parent.parts;
    await go("#/");
    const branch = page.locator(`[data-tree] > * > ul > [data-id="${parent.id}"]`);
    await branch.waitFor();
    // Kept by how far they are: the drafts alone, then all again.
    const drafts = data.bricks.filter((b) => b.standing?.stage === "draft").map((b) => b.id);
    await page.locator("[data-keep-stage=draft]").click();
    await soon(async () => (await page.locator("[data-tree] [data-id^='feature/']").evaluateAll((all) => all.map((x) => x.dataset.id))).sort(), drafts.sort());
    await page.locator("[data-keep-stage=draft]").click();
    await branch.waitFor();
    assert.equal(await page.locator(`[data-tree] [data-id="${child}"]`).count(), 0, "a part stands under its parent only");
    await branch.locator("[data-fold]").first().click();
    await branch.locator(`[data-id="${child}"]`).waitFor();
    await go(`#/brick/${parent.id}`);
    await soon(() => page.locator("li[data-part]").count(), parent.parts.length);
    const spoken = data.bricks.find((b) => b.id === child).facts.find((f) => f.view === "Rules");
    const inPage = (id, f) => page.locator("[data-fact]", { hasText: `${id}.${f}` });
    assert.equal(await inPage(child, spoken.name).count(), 0, "the general view stays short");
    await page.locator(`li[data-part="${child}"] a`).first().click();
    await page.locator(`[data-in-tree="${child}"]`).waitFor();
    await soon(() => page.locator("[data-in-tree] [aria-current=page]").count(), 1, "a part shows where it stands in the tree");
    // Nothing to unfold: what is above it and what it is made of are in sight.
    const parted = data.bricks.find((b) => b.id === child);
    await soon(() => page.locator("[data-in-tree] [data-group]").count(), parted.groups.length);
    assert.ok(await page.locator(`[data-in-tree] a[href="#/brick/${parent.id}"]`).isVisible());
    // How far it is, and what it owes.
    await page.locator(`[data-stage="${parted.standing.stage}"] [aria-current=step]`).waitFor();
    const checks = parted.standing.checks.filter((x) => x.before === "complete");
    const step = page.locator("[data-step=complete]");
    await step.getByText(`${checks.filter((x) => !x.lack).length} of ${checks.length} checked`).waitFor();
    await step.locator("details:not([open]) > summary").click();
    await soon(() => step.locator("[data-met]").count(), checks.filter((x) => !x.lack).length, "each question of a step is answered");
    for (const what of ["coins", "flask-conical", "swords", "history"]) await page.locator(`[data-stage] [data-measure=${what}]`).waitFor();
    // A group has its page, with its rules, and leads to each of them.
    const grouped = data.bricks.find((b) => b.id === "feature/studio-map");
    const [{ name: first }] = grouped.groups;
    const held = grouped.facts.filter((f) => f.group === first);
    await go(`#/brick/${grouped.id}`);
    await page.locator(`[data-in-tree] [data-group="${first}"] a`).click();
    await page.locator(`[data-in-group="${first}"]`).waitFor();
    const shown = await page.locator(`[data-in-group="${first}"]`).textContent();
    assert.ok(held.every((f) => shown.includes(`${grouped.id}.${f.name}`)), "every rule of the group is on its page");
    await go(`#/rule/${grouped.id}.${held[0].name}`);
    await page.locator(`[data-in-tree] [data-group="${first}"]`).waitFor();
    await go(`#/brick/${child}`);
    await page.locator(`[data-in-tree] a[href="#/brick/${parent.id}"]`).click();
    await soon(() => page.evaluate(() => location.hash), `#/brick/${parent.id}`);
    await page.locator("[data-flat]").click();
    await inPage(child, spoken.name).first().waitFor({ state: "attached" });
    await page.getByRole("button", { name: "As a tree" }).click();
    const [law, rule] = ["constraint/one-write-queue", "nothing-lost"];
    const home = data.bricks.find((b) => b.id === law).home;
    assert.deepEqual([home.at, home.by.length], [parent.id, 3], "what the three panels share belongs above them");
    await go(`#/rule/${law}.${rule}`);
    await page.locator(`[data-uses="${home.by.length}"]`).waitFor();
    await page.locator(`[data-belongs="${parent.id}"]`).first().waitFor();
    const proof = data.bricks.flatMap((b) => b.facts.filter((f) => f.view === "Criteria" && (b.id === law ? f.proves.includes(rule) : f.proves.includes(`${law}.${rule}`))).map((f) => `${b.id}.${f.name}`))[0];
    await page.locator(`main a[href="#/rule/${proof}"]`).first().click();
    await page.getByRole("heading", { name: "What it proves" }).waitFor();
    await page.locator(`main a[href="#/rule/${law}.${rule}"]`).first().waitFor();
    // Why it is there: what was decided about it, else the aim of its brick, and that nobody wrote more.
    const about = data.decisions.find((d) => !d.archived && d.about.some((x) => data.bricks.some((b) => b.facts.some((f) => f.view !== "Criteria" && `${b.id}.${f.name}` === x))));
    const [decided] = about.about.filter((x) => data.bricks.some((b) => b.facts.some((f) => f.view !== "Criteria" && `${b.id}.${f.name}` === x)));
    await go(`#/rule/${decided}`);
    await page.locator(`[data-why-rule=decided] a[href="#/decision/${about.id}"]`).waitFor();
    const named = new Set(data.decisions.flatMap((d) => d.about));
    const silent = data.bricks.find((b) => b.kind === "feature" && b.facts.some((f) => f.view === "Rules" && !named.has(`${b.id}.${f.name}`)) && b.facts.some((f) => f.name === "value"));
    await go(`#/rule/${silent.id}.${silent.facts.find((f) => f.view === "Rules" && !named.has(`${silent.id}.${f.name}`)).name}`);
    await page.locator("[data-why-rule=purpose]", { hasText: "Nobody has written a reason for this rule alone." }).waitFor();
    // A brick included several times is read once, and opens on each of its readings.
    await page.evaluate(() => { location.hash = "#/brick/feature/github-tracking"; });
    await page.getByRole("heading", { name: "GitHub tracking" }).waitFor();
    const echoes = page.locator("[data-sorted] [data-fact]", { hasText: "Comment on the issue" });
    const byType = page.getByRole("button", { name: "By type" });
    if (!(await byType.isVisible())) await page.getByText("Show and hide", { exact: true }).click();
    await byType.click();
    await soon(() => echoes.count(), 1);
    assert.ok(await echoes.locator("[data-told]").count() > 1);
    await page.evaluate(() => { location.hash = "#/preferences"; });
    await page.getByRole("heading", { name: "My display" }).waitFor();
    // The project read in its other language: its words change, those of the studio do not.
    await page.locator("input[name=reading-language][value=fr]").click();
    await page.evaluate(() => { location.hash = "#/brick/feature/questions-inbox"; });
    await page.getByRole("heading", { level: 1, name: "La boîte à questions" }).waitFor();
    await page.locator("[data-origin], [data-band]", { hasText: "Comment le travail avance" }).first().waitFor();
    await page.getByRole("heading", { name: "1. Rules" }).waitFor();
    const shorter = page.getByRole("button", { name: "Summaries" });
    if (!(await shorter.isVisible())) await page.getByText("Show and hide", { exact: true }).click();
    await shorter.click();
    await page.locator("[data-said]", { hasText: "L'agent met sa question de côté" }).waitFor();
    await page.keyboard.press("Control+k");
    await page.locator("#query").fill("question de côté avance");
    await page.locator("#answers [role=option]", { hasText: "L'agent met sa question de côté" }).waitFor();
    await page.keyboard.press("Escape");
    await page.evaluate(() => { location.hash = "#/preferences"; });
    await page.locator("input[name=reading-language][value=interface]").click();
    await page.getByRole("group", { name: "Colour, Acceptance criterion" }).getByRole("button", { name: "Teal" }).click();
    await soon(async () => [await wears("Acceptance criterion"), await wears("Constraint")], ["teal", "violet"]);
    const module = page.locator('section[aria-label="scrumia-specs"]');
    await module.getByRole("button", { name: "Gold" }).click();
    await module.getByText("Another icon").click();
    await module.locator("[title=anchor]").click();
    await soon(() => module.locator("[data-origin]").getAttribute("data-hue"), "gold");
    await page.getByRole("button", { name: "Back to the first settings" }).click();
    await soon(() => module.locator("[data-origin]").getAttribute("data-hue"), data.looks.find((l) => l.module === "scrumia-specs").colour);
    await soon(async () => [await wears("Feature"), await wears("Constraint")], ["teal", "red"]);
    // French is the longer of the two languages.
    await page.locator("input[name=language][value=fr]").click();
    await page.locator("h1", { hasText: "Mon affichage" }).waitFor();
    await page.getByLabel("OpenDyslexic").click();
    await soon(() => page.evaluate(() => document.fonts.ready.then(() => [...document.fonts].some((f) => f.family.includes("OpenDyslexic") && f.status === "loaded"))), true);
    for (const route of ["", "map", "relations/feature/questions-inbox", "todo", "links", "documentation", "journeys", "project", "find/queue", "preferences", "proposals", "decisions", "decision/how-agents-learn-what-changed", "analysis", "brick/feature/questions-inbox", "analysis/feature/roadmap", "proposal/protect-two-processes"]) {
      await page.evaluate((r) => (location.hash = `#/${r}`), route);
      await page.waitForTimeout(40);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${name}: ${route || "tree"} scrolls sideways by ${over} in OpenDyslexic`);
      const cut = () => page.evaluate(() => [...document.querySelectorAll("nav a, nav button, [data-node]")].filter((x) => x.scrollWidth > x.clientWidth || x.scrollHeight > x.clientHeight + 1).map((x) => x.textContent));
      await soon(cut, [], `${name}: ${route || "tree"} cuts words in OpenDyslexic`);
      if (shots) await page.screenshot({ path: `${shots}/${name}-${colorScheme}-dyslexic-${route.replaceAll("/", "-") || "tree"}.png` });
    }
    assert.deepEqual(await page.evaluate(() => [...window.UNTRANSLATED]), [], "left in English");
    await page.reload();
    assert.equal(await page.evaluate(() => document.documentElement.lang), "fr");
    await soon(() => page.evaluate(() => document.documentElement.dataset.font), "opendyslexic");
    await page.evaluate(() => localStorage.clear());
    await page.close();
  })));
  // A project summed up whole in French is read in French: no rule, journey or move is left in the words of the specs.
  await Promise.all([0, 1, 2, 3].map(async (part) => {
    const page = await browser.newPage({ locale: "fr-FR" });
    const data = await page.goto(`file://${page_}`).then(() => page.evaluate(() => window.SNAPSHOT));
    const plain = (text) => text.replaceAll("`", "").replace(/\{.*/s, "").replace(/\s+/g, " ").trim().slice(0, 60);
    const facts = data.bricks.flatMap((b) => b.facts.filter((f) => b.summaries.fr?.some((l) => l.facts.includes(f.name))).map((f) => f.text));
    const ways = [...data.journeys.flatMap((j) => [j.title, j.who, j.goal, ...j.steps.map((s) => s.text)]), ...data.screens.flatMap((s) => s.to.map((x) => x.by))];
    // A sentence too short, or the same in both languages, would prove nothing.
    const english = [...new Set([...facts, ...ways].map(plain))].filter((x) => x.length > 12);
    assert.ok(facts.length > 1000 && ways.length > 40, "the sentences are not found any more: this test reads the wrong thing");
    const routes = ["journeys", ...data.journeys.map((j) => `journey/${j.id}`), ...data.bricks.map((b) => `brick/${b.id}`)];
    for (const route of routes.filter((_, i) => i % 4 === part)) {
      await page.evaluate((r) => (location.hash = `#/${encodeURI(r)}`), route);
      const seen = () => page.evaluate((all) => { const text = document.querySelector("main").innerText.replace(/\s+/g, " "); return all.filter((x) => text.includes(x)); }, english);
      await page.locator("h1").first().waitFor();
      await page.waitForTimeout(20);
      await soon(seen, [], `${route} is left in English`);
    }
    await page.close();
  }));
  // As if a module shipped one of its constraints: it can be told apart and set aside.
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(() => { let kept; Object.defineProperty(window, "SNAPSHOT", { get: () => kept, set: (v) => { v.bricks.find((b) => b.id === "constraint/one-write-queue").module = "scrumia-design"; kept = v; } }); });
  await page.goto(`file://${page_}#/brick/feature/questions-inbox`);
  await page.getByRole("button", { name: "By type" }).click();
  const from = page.locator("[data-sorted] [data-origin='scrumia-design']");
  await from.first().waitFor();
  assert.equal(await from.first().getAttribute("data-hue"), await page.evaluate(() => window.SNAPSHOT.looks.find((l) => l.module === "scrumia-design").colour));
  await page.getByRole("button", { name: /^scrumia-design/ }).click();
  await soon(() => from.count(), 0);
  assert.ok(await page.locator("[data-sorted] [data-fact]").count());

  // What an agent chose alone never looks like what a person settled, whatever this project has left to confirm.
  const lent = await browser.newPage();
  lent.on("pageerror", (e) => errors.push(String(e)));
  await lent.addInitScript(() => { let kept; Object.defineProperty(window, "SNAPSHOT", { get: () => kept, set: (v) => { const all = v.decisions.filter((d) => d.state === "settled-by-person" && !d.archived); all[0].state = "settled-by-agent"; window.pair = all.slice(0, 2).map((d) => d.id); kept = v; } }); });
  await lent.goto(`file://${page_}`);
  const frames = [];
  for (const [n, state] of ["settled-by-agent", "settled-by-person"].entries()) {
    await lent.evaluate((k) => (location.hash = `#/decision/${window.pair[k]}`), n);
    await lent.locator(`[data-answer=${state}]`).waitFor();
    frames.push(await lent.evaluate(() => getComputedStyle(document.querySelector("[data-answer]")).borderTopColor));
  }
  assert.notEqual(frames[0], frames[1], "an agent's choice looks settled");
  await lent.close();

  // A feature that replaces a shared rule by one of its own: none of this project's does, so one is lent to it.
  const other = await browser.newPage({ viewport: sizes.wide });
  other.setDefaultTimeout(8000);
  other.on("pageerror", (e) => errors.push(String(e)));
  await other.addInitScript(() => { let kept; Object.defineProperty(window, "SNAPSHOT", { get: () => kept, set: (v) => { v.bricks.find((b) => b.id === "feature/questions-inbox").overwrites = [{ target: "constraint/one-write-queue.nothing-lost", by: "park-instead-of-block" }]; kept = v; } }); });
  await other.goto(`file://${page_}#/brick/feature/questions-inbox`);
  const replaced = other.locator("[data-replaced]");
  const its = other.locator("[data-rule-id='constraint/one-write-queue.nothing-lost']");
  await other.getByRole("button", { name: "By type" }).click();
  await other.locator("[data-sorted]").first().waitFor();
  assert.deepEqual([await replaced.count(), await its.count()], [0, 0], "a replaced rule is still followed");
  await other.locator("[data-fact]", { has: other.locator("[data-rule-id='feature/questions-inbox.park-instead-of-block']") }).first().locator("[data-instead]", { hasText: "constraint/one-write-queue.nothing-lost" }).waitFor({ state: "attached" });
  // Written in a prompt, the rule set aside would be followed.
  await other.locator("[data-prompt=brick]").click();
  const box = other.getByRole("textbox", { name: "The prompt" });
  assert.match(await box.inputValue(), /`feature\/questions-inbox`[^]*scrumia-spec show feature\/questions-inbox --full`/);
  await other.getByRole("combobox", { name: "What the agent reads" }).selectOption("test");
  assert.match(await box.inputValue(), /--full --view test`/);
  await other.getByRole("combobox", { name: "What the agent reads" }).selectOption("all");
  await other.getByRole("checkbox").check();
  const written = await box.inputValue();
  assert.ok(written.includes("- park-instead-of-block: ") && written.includes("- one-process: ") && written.includes("- what-it-is-not: "));
  assert.ok(!written.includes("nothing-lost"), "a replaced rule is in the prompt");
  assert.ok(!/\{\w+\}/.test(written), "a value is missing from the prompt");
  await other.getByRole("button", { name: "Change it" }).click();
  assert.match(await box.inputValue(), /What I want: $/);
  await other.keyboard.press("Escape");
  await other.getByRole("button", { name: /crossed out/ }).click();
  await replaced.locator("del").waitFor();
  await replaced.locator("summary").click();
  await replaced.getByText("In its place").waitFor();
  assert.equal(await replaced.locator("[data-prompt]").count(), 0);
  // A shared rule still followed here comes with the way to replace it.
  const shared = other.locator("[data-fact]", { has: other.locator("[data-rule-id='constraint/kept-on-the-machine.a-buffer']") });
  await shared.locator("summary").click();
  await shared.locator("[data-prompt=rule]").click();
  await other.getByRole("button", { name: "Replace it here" }).click();
  assert.match(await box.inputValue(), /`- overwrite: constraint\/kept-on-the-machine\.a-buffer \(/);
  await other.keyboard.press("Escape");
  // Where a feature stops is there, folded.
  assert.equal(await other.locator("[data-perimeter]").getAttribute("open"), null);
  assert.equal(await other.locator("[data-perimeter] [data-fact]").first().isVisible(), false);
  await other.locator("[data-perimeter] > summary").click();
  await other.locator("[data-perimeter] [data-fact]").first().waitFor();

  // Over the page, the drawer takes the keyboard, and gives it back.
  const reader = await (await browser.newContext({ viewport: { width: 720, height: 900 }, locale: "fr-FR" })).newPage();
  reader.setDefaultTimeout(8000);
  reader.on("pageerror", (e) => errors.push(String(e)));
  await reader.goto(`file://${page_}#/journeys`);
  for (const width of [720, 1280]) {
    await reader.setViewportSize({ width, height: 900 });
    await reader.waitForTimeout(150);
    await reader.locator("main [data-screen] button").first().focus();
    await reader.keyboard.press("Enter");
    await soon(() => reader.evaluate(() => Boolean(document.activeElement.closest("[role=dialog]"))), true);
    await reader.keyboard.press("Escape");
    await soon(() => reader.evaluate(() => Boolean(document.activeElement.closest("main [data-screen]"))), true);
  }
  // Large, the drawing has nothing beside it, at any size of window.
  await reader.setViewportSize({ width: 900, height: 700 });
  await reader.evaluate(() => (location.hash = "#/brick/feature/studio-home"));
  await reader.locator("[data-enlarge]").first().click();
  for (const [size, width] of [["computer", 1280], ["half", 720]]) {
    await reader.locator(`#large [data-size=${size}]`).click();
    await reader.locator(`#large [data-width="${width}"] iframe`).waitFor();
  }
  assert.ok(await reader.locator("#large").evaluate((d) => d.clientWidth >= innerWidth - 20), "the drawing does not have the window");
  await reader.keyboard.press("Escape");
  await reader.locator("#large").waitFor({ state: "detached" });
  // The menu folds to its pictures, stays so, and keeps its names.
  const room = () => reader.locator("nav").first().evaluate((x) => x.offsetWidth);
  const unfolded = await room();
  await reader.locator("#fold-menu").click();
  await soon(async () => (await room()) < 80 && unfolded > 200, true);
  await reader.reload();
  await soon(async () => (await room()) < 80, true);
  await reader.getByRole("link", { name: /^(Relations)$/ }).first().waitFor();
  await reader.locator("#fold-menu").click();
  await soon(room, unfolded);
  // The widest letters, at every width: no word broken in two, and the drawings are lettered alike.
  await reader.evaluate(() => (location.hash = "#/preferences"));
  await reader.locator("[data-sample=opendyslexic]").first().click();
  const broken = () => {
    const out = new Set();
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = texts.nextNode()); ) {
      if (n.parentElement.closest("code, kbd, script, style, [data-id-text]")) continue;
      for (const word of n.data.matchAll(/[\p{L}\p{N}]+/gu)) {
        const range = document.createRange();
        range.setStart(n, word.index);
        range.setEnd(n, word.index + word[0].length);
        if (new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top))).size > 1) out.add(word[0]);
      }
    }
    return [...out];
  };
  await Promise.all([1280, 1110, 900, 720, 390].map(async (width) => {
    const page = await reader.context().newPage();
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`file://${page_}#/preferences`);
    await page.locator("[data-sample=opendyslexic]").first().click();
    for (const route of ["", "brick/feature/questions-inbox", "analysis", "analysis/feature/questions-inbox", "map", "relations/feature/questions-inbox", "todo", "decisions", "proposals", "journeys"]) {
      await page.evaluate((r) => (location.hash = `#/${r}`), route);
      await soon(async () => (await page.waitForTimeout(60), page.evaluate(broken)), [], `${route} at ${width}`);
    }
  }));
  await reader.evaluate(() => (location.hash = "#/brick/feature/questions-inbox"));
  await soon(() => reader.evaluate(() => { const page = document.querySelector("iframe")?.contentDocument; return Boolean(page?.fonts.size) && /OpenDyslexic/.test(getComputedStyle(page.body).fontFamily); }), true);

  // Previous goes back to the page one came from, which its button names, and not to the one above.
  await other.evaluate(() => { location.hash = "#/analysis"; });
  await other.waitForTimeout(100);
  await other.evaluate(() => { location.hash = "#/brick/feature/studio-home"; });
  await soon(async () => (await other.locator("[data-previous]").textContent()).trim(), "Previous Analysis", "the button names another page");
  await other.locator("[data-previous]").click();
  await soon(() => other.evaluate(() => location.hash), "#/analysis", "Previous goes elsewhere");

  // A drawing that names an address outside gets nothing from it, in the page or in the drawing itself.
  const asked = [];
  // What the policy stops never gets as far as this.
  await other.route(/^https?:/, (r) => { asked.push(r.request().url()); return r.abort(); });
  await other.evaluate(() => {
    const [policy, img] = [document.querySelector("meta[http-equiv]"), '<img src="https://spy.example.org/a.png"><style>@import "https://spy.example.org/b.css";</style>'];
    if (!policy) throw new Error("the page has no policy");
    const frame = document.createElement("iframe");
    frame.srcdoc = img;
    document.body.append(frame);
    document.body.insertAdjacentHTML("beforeend", img);
  });
  await other.waitForTimeout(300);
  assert.deepEqual(asked, [], "the page asks for an address outside");

  assert.deepEqual(errors, []);
  await browser.close();
  console.log("page: every screen opens, fits and leads somewhere");
})().catch((e) => { console.error(e); process.exit(1); });
