// Drives the real window through WebDriver, on a throwaway copy of the specs.
// Usage: node window.js <scrumia-studio binary> [<directory for screenshots>]
// Needs tauri-driver and WebKitWebDriver on PATH, and a display (xvfb-run provides one).
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const [binary, shots] = process.argv.slice(2);

const project = fs.mkdtempSync(path.join(os.tmpdir(), "studio-"));
fs.cpSync(path.join(__dirname, "../../specs"), path.join(project, "specs"), { recursive: true });
// One feature in the older format, as in a project half way through its conversion.
fs.mkdirSync(path.join(project, "features/business/older"), { recursive: true });
fs.writeFileSync(path.join(project, "features/business/older/index.md"), "# Older feature\n\n**Status**: active\n\n## In brief\n\nStill one directory of files.\n");
const file = (p) => path.join(project, "specs", p);
// Its own choices left to confirm: a real one is confirmed some day.
for (const name of ["how-agents-learn-what-changed", "how-a-brick-is-read-first", "unit-tests-at-gate-1"]) {
  const chosen = file(`decisions/${name}.md`);
  fs.writeFileSync(chosen, fs.readFileSync(chosen, "utf8").replace("- state: settled-by-person", "- state: settled-by-agent").replace(/^- (said|by): .*\n/gm, ""));
}
// Its own proposal: a real one is approved some day, and leaves.
fs.writeFileSync(file("proposals/window-test.md"), "# Tried by the window test\n\n- state: next\n- reason: Something to approve.\n\n## Changes\n\n- add `feature/questions-inbox.added-by-the-test` in Rules: The test wrote this.\n- remove `mechanism/ticket-detection.limit-colours`\n- add `feature/questions-inbox.done-by-the-test` in Criteria (nominal): Given this test, when it approves, then this line is written.\n");
execFileSync(path.join(path.dirname(path.resolve(binary)), "scrumia-spec"), ["stamp", "window-test", "--root", project]);
// A module and links of its own, found by the real tool, and a browser that only writes down what it is given.
const put = (at, text, mode) => { fs.mkdirSync(path.dirname(path.join(project, at)), { recursive: true }); fs.writeFileSync(path.join(project, at), text, { mode }); };
put(".scrumia/config.yaml", 'project:\n  repo: acme/shop\nmodules:\n  "tibs245/scrumia:scrumia-github-project":\n    params:\n      project_number: 1\n      columns: [Backlog, In progress, Done]\n      board: { field_id: F }\n  "acme/market:net": {}\n  "acme/market:gone": {}\n  "acme/market:left": {}\nsettings:\n  studio:\n    links:\n      Production: https://example.org/\napps:\n  - name: web   # the shop itself\n    path: web\n');
put(".scrumia/config.local.yaml", "settings:\n  studio:\n    links:\n      Local copy: http://localhost:3000/\n    documentation:\n      Notes of this machine: notes\n");
put("notes/mine.md", "# Kept here\n\nOnly on this machine.\n");
put("modules/net/.claude-plugin/plugin.json", '{ "name": "net", "version": "1.0.0", "repository": "https://github.com/acme/market" }');
put("modules/net/studio.json", '{ "links": { "Net guide": "https://example.org/guide" }, "documentation": { "Net guides": "guides", "Elsewhere": "../../specs" }, "look": { "icon": "anchor", "colour": "gold" }, "hologram": {} }');
put("modules/net/summaries/en/constraint/limit.md", "- `ten`: Nobody waits long.\n");
put("modules/net/guides/retry.md", "# Trying again\n\nSee [the limit](more/limit.md#ten), or [the site](https://elsewhere.example.org/).\n\n<img src=x onerror=\"window.broken = 1\">\n\n| Case | Tries |\n|---|---|\n| `net` | **three** |\n");
put("modules/net/guides/more/limit.md", "# How long to wait\n\nA zebra waits ten seconds.\n");
put("modules/net/bricks/constraint/limit.md", "# A limit on time\n\n## Rules\n\n- `ten`: Ten seconds at most.\n");
put("specs/bricks/feature/window-test.md", "# Included by the window test\n\n- area: Specs and studio\n- uses: net:constraint/limit\n\n## Why\n\n- `value`: For this test.\n\n## Criteria\n\n- `holds` (limit): Given this test, when it runs, then it holds. Test: `window.js`.\n");
put("bin/xdg-open", `#!/bin/sh\nprintf %s "$1" > "${project}/opened"\n`, 0o755);
// What the marketplace of this machine still publishes: one module it lacks, not the other.
put("machine/plugins/known_marketplaces.json", JSON.stringify({ market: { source: { source: "github", repo: "acme/market" }, installLocation: path.join(project, "machine/market"), lastUpdated: "2026-12-01T08:00:00Z" } }));
put("machine/market/.claude-plugin/marketplace.json", '{ "name": "market", "plugins": [{ "name": "net", "source": "./net" }, { "name": "gone" }] }');
put("machine/market/net/.claude-plugin/plugin.json", '{ "name": "net", "version": "1.0.0" }');
put("specs/bricks/feature/window-lost.md", "# Loses a rule in the window test\n\n- area: Specs and studio\n- uses: left:constraint/calm\n\n## Why\n\n- `value`: For this test.\n\n## Criteria\n\n- `holds` (limit): Given this test, when it runs, then it holds. Test: `window.js`.\n");
// A GitHub that is only this server: it wants the key `gh` holds, and gives two pages.
const plugins = path.join(__dirname, "../../plugins");
for (const name of ["scrumia-core", "scrumia-github-project"]) fs.symlinkSync(path.join(plugins, name), path.join(project, "modules", name));
const card = (number, title, status, { labels = [], ...more } = {}) => ({ isArchived: false, fieldValueByName: { name: status }, content: { __typename: "Issue", number, title, url: `https://github.com/acme/shop/issues/${number}`, body: "", state: "OPEN", stateReason: null, milestone: null, labels: { nodes: labels }, ...more } });
let cards = [];
const heard = [];
const proposed = [];
const versionsAsked = [];
const github = require("node:http").createServer(async (asked, answer) => {
  const said = (await asked.toArray()).join("");
  if (asked.url === "/repos/tibs245/scrumia/releases/latest") {
    versionsAsked.push(asked.headers.authorization);
    return answer.end('{ "tag_name": "v99.0.0", "published_at": "2027-01-15T10:00:00Z" }');
  }
  if (asked.url === "/user") return answer.writeHead(asked.headers.authorization === "Bearer key-pasted" ? 200 : 401).end('{ "login": "ana" }');
  if (asked.url.startsWith("/repos/acme/shop/pulls")) {
    if (asked.method === "POST") proposed.push({ ...JSON.parse(said), key: asked.headers.authorization });
    const all = proposed.map((p) => ({ number: 3, title: p.title, html_url: "https://github.com/acme/shop/pull/3", draft: p.draft, state: "open", head: { ref: p.head }, base: { ref: p.base } }));
    return answer.writeHead(asked.method === "POST" ? 201 : 200).end(JSON.stringify(asked.method === "POST" ? all.at(-1) : all));
  }
  const { variables } = JSON.parse(said);
  heard.push([asked.headers.authorization, variables]);
  const from = Number(variables.after ?? 0);
  const items = { totalCount: cards.length, pageInfo: { hasNextPage: from + 3 < cards.length, endCursor: String(from + 3) }, nodes: cards.slice(from, from + 3) };
  answer.end(JSON.stringify({ data: { repositoryOwner: { projectV2: { items } } } }));
});
cards = [
  card(7, "Pay in two clicks", "In progress", { labels: [{ name: "scope/S", color: "c2e0c6" }], milestone: { title: "Sprint 2", dueOn: "2027-01-22T00:00:00Z" } }),
  card(8, "Send the receipt", "Backlog", { body: "Brick: `feature/questions-inbox`", milestone: { title: "Sprint 1", dueOn: "2027-01-08T00:00:00Z" } }),
  card(9, "Given up", "Backlog", { state: "CLOSED", stateReason: "NOT_PLANNED" }),
  card(10, "Sort the drawer", "Backlog"),
];
put("gh-key", "key-of-the-test\n");
put("bin/gh", `#!/bin/sh\ncase "$1 $2" in "auth token") cat "${project}/gh-key" 2>/dev/null || { echo "no oauth token found" >&2; exit 1; };; esac\n`, 0o755);
// A translator that marks each sentence, and says what it was given.
// It installs what is beside this test, all but one, and writes down what it was asked.
put("bin/claude", `#!/bin/sh
if [ "$1" = "-p" ]; then tee "${project}/translated" | sed -e 's/^\\["/["FR /' -e 's/","/","FR /g'; exit; fi
[ "$1" = "plugin" ] || exit 1
echo "$*" >> "${project}/installed"
case "$2 $3" in
  "marketplace list") if [ -f "${project}/market-known" ]; then echo '[{"name":"ours","repo":"tibs245/scrumia"}]'; else echo "[]"; fi;;
  "list --json") echo '[{"id":"net@market","enabled":true,"scope":"project","installPath":"${project}/modules/net"}]';;
  "marketplace update") sed -i.old 's/1\\.0\\.0/1.1.0/' "${project}/machine/market/net/.claude-plugin/plugin.json"; sed -i.old 's/2026-12-01/2026-12-20/' "${project}/machine/plugins/known_marketplaces.json";;
  "update net@market") sed -i.old 's/1\\.0\\.0/1.1.0/' "${project}/modules/net/.claude-plugin/plugin.json"; rm "${project}/modules/net/.claude-plugin/plugin.json.old"; echo "Wait twice as long." > "${project}/modules/net/more.md"; echo "{}" > "${project}/machine/plugins/installed_plugins.json";;
  "marketplace add") touch "${project}/market-known";;
  "install scrumia-rhf@ours") echo "no room left" >&2; exit 1;;
  "install scrumia-"*) name="\${3%@*}"; ln -s "${path.join(__dirname, "../../plugins")}/$name" "${project}/modules/$name"; echo "{ \\"$name\\": 1 }" > "${project}/machine/plugins/installed_plugins.json";;
  *) exit 1;;
esac
`, 0o755);
// A program that never answers, ahead of the `scrumia` whoever runs this may have.
fs.copyFileSync("/bin/false", path.join(project, "bin/scrumia"));
const other = path.join(project, "other");
fs.cpSync(path.join(project, "specs/bricks/constraint"), path.join(other, "specs/bricks/constraint"), { recursive: true });
// Kept in git, shared with an `origin` that is only a folder.
const git = (at, ...args) => execFileSync("git", ["-c", "user.name=Someone else", "-c", "user.email=else@example.org", ...args], { cwd: at, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
put(".gitignore", "/*\n!/specs\n!/.gitignore\n");
git(project, "init", "-b", "main");
git(project, "config", "user.name", "The tester");
git(project, "config", "user.email", "tester@example.org");
git(project, "add", ".");
git(project, "commit", "-m", "As it was");
const origin_ = path.join(project, "origin.git");
git(project, "clone", "--bare", project, origin_);
// The address everyone knows, answered here by the folder beside.
const address = "https://github.com/acme/shop";
git(project, "remote", "add", "origin", address);
git(project, "config", `url.${origin_}.insteadOf`, address);
git(project, "fetch", "origin");
const PATH = [path.join(project, "bin"), process.env.PATH].join(path.delimiter);
// Its own settings folder: a test never touches the preferences of whoever runs it.
const settings = path.join(project, "settings");
let session, js, until, click, type, press, shows, go, shot;
const search = () => js("dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))");

/** The page before answers until it is gone: what is done to it meanwhile is lost. */
const reload = async () => {
  await js("window.before = true; location.reload()");
  await until("the page is loaded again", () => js("return !window.before && !!document.querySelector('main h1') && !document.querySelector('[data-opening]')"));
};

(async () => {
  await new Promise((done) => github.listen(0, "127.0.0.1", done));
  // No key of whoever runs this test may be found, nor sent.
  const keyless = { GH_TOKEN: "", GITHUB_TOKEN: "", GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: os.devNull, SCRUMIA_GITHUB_PLAYED: `http://127.0.0.1:${github.address().port}` };
  session = await require("./driver.js")(binary, {
    project,
    shots,
    port: Number(process.env.STUDIO_TEST_PORT ?? 4460),
    prefix: "window",
    env: { PATH, SCRUMIA_MODULE_DIR: path.join(project, "modules"), XDG_CONFIG_HOME: settings, ...keyless, SCRUMIA_COMPARE: "words", CLAUDE_CONFIG_DIR: path.join(project, "machine"), SCRUMIA_BIN: "" },
  });
  ({ js, until, click, type, press, shows, go, shot } = session);

  await shows("What the product does");
  // A module somebody else wrote counts for nothing until the person has read what it says.
  await go("#/todo");
  await shows("net comes from elsewhere, and nobody has read what it tells your agents");
  await click("[data-read-module=net]");
  await shows("Look for anything you would not ask for yourself.");
  await js("document.querySelector('[data-text=\"bricks/constraint/limit.md\"]').open = true");
  await shows("Ten seconds at most.");
  await new Promise((done) => setTimeout(done, 1500));
  assert.ok(await js("return document.querySelector('[data-text=\"bricks/constraint/limit.md\"]').open"), "a text closes while it is read");
  await shot("read-a-module");
  assert.ok(!fs.existsSync(path.join(project, ".scrumia/read-modules.json")));
  // Trusted, its marketplace asks for nothing; taken back, the module waits again.
  await click("[data-stay]");
  await go("#/project");
  await click("[data-marketplace='acme/market'] [data-trusted=true]");
  await until("the trust is written", async () => /marketplaces:\n\s+"?acme\/market"?: "?trusted/.test(fs.readFileSync(path.join(project, ".scrumia/config.yaml"), "utf8")));
  await until("nothing waits", () => js("return document.querySelector('[data-marketplace=\"acme/market\"] [data-trusted=true]').ariaPressed === 'true' && document.querySelector('[data-module=net]').innerText.includes('Ready')"));
  await js("document.querySelector('[data-marketplace]').scrollIntoView({ block: 'center' })");
  await shot("marketplaces");
  await click("[data-marketplace='acme/market'] [data-trusted=false]");
  await until("the trust is taken back", async () => !fs.readFileSync(path.join(project, ".scrumia/config.yaml"), "utf8").includes("trusted"));
  await go("#/todo");
  await click("[data-read-module=net]");
  await shows("Look for anything you would not ask for yourself.");
  await click("[data-accept-module]");
  await until("the yes is kept", async () => fs.existsSync(path.join(project, ".scrumia/read-modules.json")));
  await until("nothing is left to read", () => js("return !document.querySelector('[data-read-module]') && !document.querySelector('[data-sheet]')"));
  await go("#/");
  await shows("What the product does");
  // What is a part of another feature is read under it.
  const nested = fs.readdirSync(file("bricks/feature")).flatMap((f) => fs.readFileSync(file(`bricks/feature/${f}`), "utf8").match(/^- part: .+$/gm) ?? []).length;
  assert.ok(nested > 20);
  const features = fs.readdirSync(file("bricks/feature")).length - nested;
  assert.equal(await js("return document.querySelectorAll('[data-tree] [data-area] > ul > li[data-id]:not([data-id^=\"constraint/\"], [data-id^=\"mechanism/\"], [data-id^=\"data/\"])').length"), features + 1);
  await shows("Not converted yet");
  await shot("tree");
  // Here rather than in a browser: this engine does not count the height of a page as the others do.
  for (const at of ["", "map", "relations", "todo", "decisions", "proposals", "analysis", "journeys", "project", "preferences", "brick/feature/roadmap"]) {
    await go(`#/${at}`);
    await until(`the menu beside the end of ${at || "the features"}`, () => js(`
      const [page, menu, mark] = ["main > div", "nav[aria-label=Screens]", "nav[aria-label=Screens] [data-logo]"].map((x) => document.querySelector(x));
      if (page.getAnimations().length || !mark || arguments[0] !== location.hash) return false;
      const logo = mark.getBoundingClientRect();
      scrollTo(0, 1e6);
      const [side, last] = [menu.getBoundingClientRect(), document.querySelector("main").getBoundingClientRect().bottom];
      scrollTo(0, 0);
      return side.top === 0 && side.height === innerHeight && (Math.abs(last - innerHeight) < 2 || document.documentElement.scrollHeight === innerHeight) && logo.top < 40 && logo.left < 40 && logo.width > 20`, `#/${at}`));
  }
  await go("#/");
  await shows("What the product does");
  // The real engine answers the quick search here; the exported copy has its own.
  await search();
  await type("#query", "two processes write at once");
  await until("a rule answers", () => js("return !!document.querySelector('#answers [aria-label=Rules] [role=option]')"));
  await shot("search");
  await search();

  // A picture chosen here is written with the brick, and nothing else in its file moves.
  const brick = file("bricks/constraint/one-write-queue.md");
  const before = fs.readFileSync(brick, "utf8");
  await go("#/relations/constraint/one-write-queue");
  await click('[data-node="feature/roadmap"]');
  await until("the drawer opens", () => js("return document.querySelector('#drawer h2')?.textContent === 'The roadmap'"));
  await click("#drawer [aria-label=Close]");
  await go("#/relations/feature/roadmap");
  await click('[data-node="constraint/one-write-queue"]');
  await click("#drawer [data-pictures] summary");
  assert.equal(await js("return document.querySelector('#drawer [data-pictures] [title=map]')"), null, "a picture already carried is offered");
  await shot("picture");
  await click("#drawer [data-pictures] [title=anchor]");
  await until("the picture is written", async () => fs.readFileSync(brick, "utf8") === before.replace(/^- icon: .*$/m, "- icon: anchor"));
  await shows("Its icon is changed");
  await click("#drawer [aria-label=Close]");

  await go("#/preferences");
  await shows("Yours alone");
  await click("input[value=opendyslexic]");
  const kept = path.join(settings, "scrumia/preferences.json");
  await until("the choice is kept", async () => JSON.parse(fs.readFileSync(kept, "utf8")).font === "opendyslexic");
  await js("window.before = true; location.reload()");
  await until("the mark while the project is read", () => js("return !window.before && !!document.querySelector('[data-opening] svg')"));
  await shot("opening");
  await until("the screen takes its place", () => js("return !!document.querySelector('main h1') && !document.querySelector('[data-opening]')"));
  const moves = (motion) => js("return window.__TAURI__.core.invoke('prefer', { changes: { motion: arguments[0] } }).then(() => { window.before = true; setTimeout(() => location.reload(), 50); return true; })", motion);
  await moves("off");
  // With movement, the screen is there under the mark for a moment: here the two never meet.
  const alone = await until("the project is read", () => js("return !window.before && !!document.querySelector('main h1') && [!document.querySelector('[data-opening]')]"));
  assert.deepEqual(alone, [true], "the mark moved for someone who asked for no movement");
  await moves("system");
  await until("the page is as before", () => js("return !window.before && !!document.querySelector('main h1') && !document.querySelector('[data-opening]')"));
  await until("the choice is there again", () => js("return document.documentElement.dataset.font === 'opendyslexic' && document.querySelector('input[value=opendyslexic]')?.checked"));
  await shot("preferences");
  // The look a module ships reaches the window, with its summary, and a person may prefer another colour.
  const origin = () => js("return document.querySelector('[data-sorted] [data-origin]')?.dataset.hue");
  await go("#/brick/feature/window-test");
  await press("By type");
  await shows("Nobody waits long.");
  await until("the module's own colour shows", async () => (await origin()) === "gold");
  await go("#/preferences");
  await click('section[aria-label=net] [data-hue=pink]');
  await until("the module's colour is kept", async () => JSON.parse(fs.readFileSync(kept, "utf8"))["module:net:colour"] === "pink");
  await go("#/brick/feature/window-test");
  await shows("Nobody waits long.");
  await until("the colour the person prefers shows", async () => (await origin()) === "pink");

  assert.ok(!Object.keys(fs.readdirSync(project, { recursive: true }).filter((f) => f.endsWith("preferences.json") && !f.startsWith("settings"))).length, "a personal choice is written in the project");
  assert.equal(heard.length, 0, "the network is reached before anyone asks for the tickets");
  await go("#/tickets");
  await shows("Pay in two clicks");
  const lanes = () => js("return [...document.querySelectorAll('[data-lanes] > div')].map((s) => s.querySelector('h2').textContent + ' ' + [...s.querySelectorAll('[data-ticket] small')].map((t) => t.textContent).join(', '))");
  assert.deepEqual(await lanes(), ["Backlog (2) #8 · Sprint 1, #10", "In progress (1) #7 · Sprint 2"]);
  await until("the closed ones apart", () => js("return [...document.querySelectorAll('main section > header')].some((x) => x.textContent === 'Closed without being finished1')"));
  await shows("Read at");
  assert.deepEqual(heard, [null, "3"].map((after) => ["Bearer key-of-the-test", { owner: "acme", number: 1, after }]));
  assert.equal(await js("document.documentElement.dataset.theme = 'light'; const c = getComputedStyle(document.querySelector('[data-ticket] [data-label]')).backgroundColor; delete document.documentElement.dataset.theme; return c"), "rgb(194, 224, 198)");
  await shot("tickets");
  await js("[...document.querySelectorAll('button')].find((b) => b.textContent === 'By sprint').click()");
  assert.deepEqual(await lanes(), ["Sprint 1 (1) #8 · Backlog", "Sprint 2 (1) #7 · In progress", "No sprint (1) #10 · Backlog"]);
  await shot("sprints");
  await click('main a[href="https://github.com/acme/shop/issues/8"]');
  await until("the ticket opens in the person's browser", async () => fs.readFileSync(path.join(project, "opened"), "utf8").endsWith("/issues/8"));
  await go("#/brick/feature/questions-inbox");
  // The module of the optional aspects is not installed on this machine: nothing of it shows.
  assert.equal(await js("return document.querySelectorAll('[data-further], [data-risk]').length"), 0);
  await click('[data-tabs] a[href="#/tickets/feature/questions-inbox"]');
  await shows("Send the receipt");
  assert.deepEqual(await js("return [...document.querySelectorAll('[data-ticket] small')].map((t) => t.textContent)"), ["#8 · Backlog · Sprint 1"]);
  await shot("feature-tickets");
  await go("#/tickets/feature/roadmap");
  await shows("No ticket names it.");
  await go("#/tickets");
  await shows("Pay in two clicks");
  fs.rmSync(path.join(project, "gh-key"));
  await js("[...document.querySelectorAll('button')].find((b) => b.textContent === 'Read again').click()");
  await shows("The tickets could not be read");
  await shows("This machine holds no key for GitHub");
  assert.equal(heard.length % 2, 0, "something was sent without a key");
  await go("#/machine");
  await until("no key is told", () => js("return !!document.querySelector('[data-key=none]')"));
  await until("the commands are told", () => js("return document.querySelector('[data-tool=git]')?.dataset.state === 'ready' && document.querySelector('[data-tool=claude]')?.dataset.state"));
  await shot("machine");
  await type("[data-key] ~ details input", "wrong");
  await press("Try it and keep it");
  await shows("GitHub refused the key");
  await go("#/tickets");
  await shows("Send the receipt");
  await shot("tickets-unread");
  put("gh-key", "key-of-the-test\n");

  // What the studio is: it asks for a later version only when told to, and without a key.
  await go("#/about");
  await shows("without warranty of any kind");
  await until("the version is told", () => js("return !!document.querySelector('[data-version]')?.dataset.version"));
  assert.deepEqual(versionsAsked, [], "GitHub was asked before anybody pressed");
  await click("[data-look-for-later]");
  await shows("Version 99.0.0 is out");
  assert.deepEqual(versionsAsked, [undefined], "asked once, and without a key");
  await shot("about");

  await go("#/links");
  await shows("Net guide");
  await shows("Local copy");
  await shot("links");
  await click('main a[href="https://example.org/guide"]');
  await until("the person's browser gets the address", async () => fs.readFileSync(path.join(project, "opened"), "utf8") === "https://example.org/guide");
  await js("window.refused = null; window.__TAURI__.core.invoke('browse', { address: 'https://elsewhere.example.org/' }).catch((e) => { window.refused = String(e); })");
  await until("another address is refused", () => js("return window.refused?.includes('not one of the project')"));
  await go("#/todo");
  await shows("net asks for hologram, a part this studio does not have");
  // Not one of ScrumIA: the studio installs nothing of it, and the agent is asked instead.
  await until("what is missing is told with its prompt", () => js("const x = document.querySelector('main [data-missing]'); return !!x && /gone/.test(x.querySelector('[data-ask-agent][open]')?.innerText) && !x.querySelector('[data-install-all], [data-commands]')"));
  await shows("left was withdrawn: acme/market does not publish it");
  await shows("These features lose its rules: feature/window-lost");
  await shot("a-withdrawn-module");
  await go("#/brick/net:constraint/limit");
  await shows("Comes with the module net");
  await go("#/documentation");
  await shows("Notes of this machine");
  assert.ok(await js("return [...document.querySelectorAll('main section')].some((s) => /net/i.test(s.querySelector('h2')?.textContent ?? '') && s.querySelector('a[href=\"#/page/net%3Aguides%2Fretry.md\"]'))"), "a guide is listed away from its module");
  await click('main a[href="#/page/net%3Aguides%2Fretry.md"]');
  await shows("Trying again");
  await until("a page is drawn as text", () => js("return document.querySelector('[data-reading] td strong')?.textContent === 'three' && document.querySelector('[data-reading]').textContent.includes('<img src=x') && !document.querySelector('[data-reading] img') && !window.broken && document.querySelectorAll('[data-reading] a').length === 1"));
  await js("return new Promise((r) => setTimeout(r, 300))");
  await shot("page");
  await click("[data-reading] a");
  await shows("A zebra waits ten seconds.");
  await js("window.kept = null; window.__TAURI__.core.invoke('page', { id: 'specs/areas.md' }).catch((e) => { window.kept = String(e); })");
  await until("another file is refused", () => js("return window.kept?.includes('not one of the project')"));
  await search();
  await type("#query", "zebra");
  await until("a page answers the search", () => js("return document.querySelector('#answers [aria-label=Documentation] [role=option]')?.textContent.includes('How long to wait')"));
  await search();
  await go("#/todo");
  await shows("Elsewhere: ../../specs leaves its folder");
  // A page that leaves the machine carries the project's links, never the machine's own.
  const exported = path.join(project, "studio.html");
  execFileSync(path.join(path.dirname(path.resolve(binary)), "scrumia-spec"), ["export", exported, "--root", project], { env: { ...process.env, PATH, SCRUMIA_MODULE_DIR: path.join(project, "modules") } });
  const page = fs.readFileSync(exported, "utf8");
  assert.ok(page.includes("https://example.org/guide") && page.includes('"name":"Production"') && !page.includes("localhost:3000"));
  assert.ok(page.includes("A zebra waits") && !page.includes("Only on this machine"));

  const waiting = () => js("return !!document.querySelector('main a[href=\"#/decision/how-agents-learn-what-changed\"]:not([data-previous])')");
  await go("#/todo");
  await until("what an agent settled alone waits for the person", waiting);
  await go("#/decision/how-agents-learn-what-changed");
  await shows("An agent chose, nobody has confirmed");
  // Tauri tightens the page's policy: a drawing and a bar must keep their styles all the same.
  await until("the drawing is drawn", () => js("return getComputedStyle(document.querySelector('iframe').contentDocument.querySelector('.box')).borderTopWidth === '2px'"));
  await type("#own", "A bell rings.");
  await type("#said", "I want to hear it.");
  await click("[data-decide] [type=submit]");
  await shows("Decided. The bricks it concerns");
  const settled = fs.readFileSync(file("decisions/how-agents-learn-what-changed.md"), "utf8");
  assert.match(settled, /- state: settled-by-person\n- answer: own-answer\n/);
  assert.match(settled, /- said: I want to hear it\.\n/);
  await until("changing one's mind is folded", () => js("return document.querySelector('[data-answer=settled-by-person]') && !document.querySelector('details[data-again]').open"));
  await shot("decided");
  await go("#/todo");
  await until("once settled it waits no more", async () => !(await waiting()));
  // A module of ScrumIA is put to work on one folder, set up, emptied, then taken off: only its own lines move.
  const configured = () => fs.readFileSync(path.join(project, ".scrumia/config.yaml"), "utf8");
  const asIs = configured();
  const [tdd, web] = ['    modules:\n      "tibs245/scrumia:scrumia-tdd":', "    path: web\n"];
  await go("#/project/browse/scrumia-rhf");
  await click('[data-sheet=scrumia-rhf] [data-folder=web]');
  await click("[data-sheet=scrumia-rhf] [data-place]");
  await shows("no room left");
  assert.equal(configured(), asIs, "a module that could not be installed is written");
  await go("#/project/browse/scrumia-tdd");
  await click('[data-sheet=scrumia-tdd] [data-folder=web]');
  await click("[data-sheet=scrumia-tdd] [data-place]");
  await until("its line is written under its folder", async () => configured() === asIs.replace(web, `${web}${tdd} {}\n`));
  assert.deepEqual(fs.readFileSync(path.join(project, "installed"), "utf8").trim().split("\n"), ["marketplace list --json", "marketplace add tibs245/scrumia --scope project", "marketplace list --json", "install scrumia-rhf@ours --scope project", "marketplace list --json", "install scrumia-tdd@ours --scope project"].map((x) => `plugin ${x}`));
  await go("#/project/installed/scrumia-tdd");
  const choose = (value) => until(`the setting takes ${value}`, () => js("const s = document.querySelector('[data-setting=ac_mapping]'); if (!s) return false; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, arguments[0]); s.dispatchEvent(new Event('change', { bubbles: true })); return true", value));
  // A button still busy with the former save takes a click and does nothing.
  const save = async () => { await until("it can be saved", () => js("return !document.querySelector('[data-save-setup]').disabled")); await click("[data-save-setup]"); };
  await choose("loose");
  await save();
  await until("the setting is written", async () => configured() === asIs.replace(web, `${web}${tdd}\n        params:\n          ac_mapping: "loose"\n`));
  await until("it is read again", () => js("return document.querySelector('[data-setting=ac_mapping]')?.value === 'loose' && document.querySelector('[data-save-setup]').disabled"));
  await shot("module");
  await choose("");
  await save();
  await until("emptied, it is gone", async () => !configured().includes("ac_mapping"));
  await click('[data-sheet=scrumia-tdd] [data-folder=web]');
  await click("[data-sheet=scrumia-tdd] [data-place]");
  await until("the module is taken off", async () => configured() === asIs.replace(web, `${web}    modules: {}\n`));
  // A later version is looked for, then installed; only what changed is read before it counts.
  await go("#/project");
  await shows("No update known");
  await click("[data-look]");
  await until("the later version shows", () => js("return document.querySelector('[data-updates]')?.dataset.updates === '1' && document.querySelector('[data-module=net]').innerText.includes('1.0.0, 1.1.0 is available')"));
  await go("#/project/installed/net");
  await shows("1.1.0 is available");
  await shows("Once updated, it waits until you have read what changed.");
  await new Promise((done) => setTimeout(done, 500));
  await shot("update");
  await click("[data-sheet=net] [data-update]");
  await shows("Version 1.1.0");
  await click("[data-sheet=net] [data-read-module=net]");
  await until("only what changed is there", () => js("return [...document.querySelectorAll('[data-text]')].map((x) => x.dataset.text).join() === 'more.md,.claude-plugin/plugin.json'"));
  await shows("Wait twice as long.");
  await shot("read-an-update");
  await click("[data-accept-module]");
  await until("it counts again", () => js("return document.querySelector('[data-module=net]').innerText.includes('Ready')"));
  const asked = fs.readFileSync(path.join(project, "installed"), "utf8").trim().split("\n");
  assert.ok(!asked.slice(0, -3).some((x) => x.startsWith("plugin update")), "looking installs nothing");
  assert.deepEqual(asked.slice(-3), ["list --json", "marketplace update market", "update net@market --scope project"].map((x) => `plugin ${x}`));
  // Someone is named, then asked, then signs what they settle.
  await go("#/project/team");
  await click("[data-add-decider]");
  await type("input[name=login]", "@amelie");
  await click("[data-decider] [type=submit]");
  await until("she is among those who decide", () => js("return !!document.querySelector('[data-who=amelie]')"));
  assert.match(fs.readFileSync(file("deciders.md"), "utf8"), /^- `amelie`: all$/m);
  const others = JSON.parse(execFileSync(path.join(path.dirname(path.resolve(binary)), "scrumia-spec"), ["decisions", "--json", "--root", project], { encoding: "utf8" }));
  const shelved = others.find((d) => d.state === "settled-by-agent" && d.id !== "how-agents-learn-what-changed").id;
  await go(`#/decision/${shelved}`);
  await until("she is asked", () => js("return document.querySelector('[data-asked]')?.dataset.asked.includes('amelie')"));
  // Archived, it asks nothing and stays; taken out, it is as it was.
  const asItWas = fs.readFileSync(file(`decisions/${shelved}.md`), "utf8");
  await js("document.querySelector('details[data-put-away]').open = true");
  await click("[data-archive]");
  await until("the file says it is archived", async () => /^- archived: /m.test(fs.readFileSync(file(`decisions/${shelved}.md`), "utf8")));
  await go("#/todo");
  await until("archived, it waits no more", () => js("return !document.querySelector('main a[href=\"#/decision/' + arguments[0] + '\"]:not([data-previous])')", shelved));
  await go(`#/decision/${shelved}`);
  await js("document.querySelector('details[data-put-away]').open = true");
  await click("[data-archive]");
  await until("taken out, its file is as it was", async () => fs.readFileSync(file(`decisions/${shelved}.md`), "utf8") === asItWas);
  // The same decision is answered below: the page has to show what the file says again.
  await until("the page read it again", () => js("return document.querySelector('[data-archive]')?.textContent === 'Archive'"));
  // A file an agent has not finished writing is named, and nothing else is missing.
  const halfWritten = file("bricks/feature/half-written.md");
  const cameBack = "dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange'));";
  fs.writeFileSync(halfWritten, "# Half written\n\n## Rules\n\n- `not-fin");
  await go("#/todo");
  await until("the file is named", () => js(`${cameBack} return document.querySelector('main').innerText.includes('bricks/feature/half-written.md')`));
  await go("#/");
  await shows("The panels of a session");
  fs.rmSync(halfWritten);
  await go("#/todo");
  await until("right again by itself", () => js(`${cameBack} return !!document.querySelector('main h1') && !document.body.innerText.includes('half-written')`));
  await go("#/preferences");
  await click("input[name=language][value=fr]");
  await shows("Mon affichage");
  for (const [at, said] of [["#/tickets", "Rien ne se change d'ici."], ["#/decision/how-agents-learn-what-changed", "Changer d'avis"], ["#/proposal/window-test", "Votre décision"], ["#/decisions", "Prévenir les agents au travail"]]) { await go(at); await shows(said); }
  assert.deepEqual(await js("return [...window.UNTRANSLATED]"), []);
  // Read in French, decided in the original: the translation leaves no trace.
  const waits = JSON.parse(execFileSync(path.join(path.dirname(path.resolve(binary)), "scrumia-spec"), ["decisions", "--json", "--root", project], { encoding: "utf8" })).find((d) => d.state === "settled-by-agent" && d.id !== "how-agents-learn-what-changed");
  const first = waits.options.find((o) => o.name === waits.answer).text;
  await go(`#/decision/${waits.id}`);
  await shows("Traduire en français");
  await click("#translate");
  await shows("Traduction automatique.");
  await until("what it says is translated", () => js("return document.querySelector('main').innerText.includes('FR ')"));
  assert.equal(await js("return document.querySelector('[data-answered]:has(:checked) [data-written]').textContent"), first.replaceAll("`", ""));
  await type("#said", "Je confirme.");
  await click("#original");
  await until("the original is back, and what was typed stays", () => js("return !document.querySelector('main').innerText.includes('FR ') && document.getElementById('said').value === 'Je confirme.'"));
  await click("#original");
  await type("#said", " ");
  await shot("translated");
  await click("[data-decide] [type=submit]");
  await shows("C'est décidé.");
  const recorded = fs.readFileSync(file(`decisions/${waits.id}.md`), "utf8");
  assert.ok(recorded.includes(`- said: Chosen in the studio: ${first}`) && recorded.includes("- state: settled-by-person") && !recorded.includes("FR "));
  await go("#/preferences");
  await click("input[name=language][value=en]");
  await shows("My display");

  await go("#/analysis/feature/roadmap");
  await until("the bar has its parts", () => js("const w = [...document.querySelectorAll('[data-bar] svg path, [data-bar] svg rect')].map((p) => p.getBoundingClientRect().width).filter(Boolean); return w.length > 2 && Math.max(...w) > 2 * Math.min(...w)"));
  await shot("analysis");

  await go("#/map");
  await until("the bricks are drawn", () => js("return document.querySelectorAll('[data-node]').length > 0"));
  const bricks = fs.readdirSync(file("bricks"), { recursive: true }).filter((f) => f.endsWith(".md")).length;
  // Its own, and the one its module brings.
  assert.equal(await js("return document.querySelectorAll('[data-node]').length"), bricks + 1);
  await shot("map");

  await go("#/find/two%20processes%20write%20at%20once");
  await shows("Closest to");
  await shows("Writes go through one queue");

  await go("#/proposal/protect-two-processes");
  await shows("Has it been seen in use");
  assert.equal(await js("return document.getElementById('approve').disabled"), true);
  await type("#reason", "Waits for a real case.");
  await click("[data-state=later]");
  await shows("Now: Later.");
  const moved = fs.readFileSync(file("proposals/protect-two-processes.md"), "utf8");
  assert.match(moved, /- state: later\n- reason: Waits for a real case\.\n/);

  await go("#/proposal/window-test");
  await until("approval is open", () => js("return document.getElementById('approve')?.disabled === false"));
  await shot("proposal");
  await click("#approve");
  await shows("Written into the specs");
  await shows("What changes in the specs");
  assert.ok(!fs.existsSync(file("proposals/window-test.md")));
  assert.match(fs.readFileSync(file("bricks/feature/questions-inbox.md"), "utf8"), /added-by-the-test/);
  assert.doesNotMatch(fs.readFileSync(file("bricks/mechanism/ticket-detection.md"), "utf8"), /limit-colours/);
  await shot("approved");

  // What was decided and approved above is not recorded yet: it goes from here to the others, one move at a time.
  await go("#/branches");
  await shows("Start a branch first");
  const onBranch = () => js("const at = document.querySelector('#on-branch'); return [at?.dataset.whose, at?.textContent]");
  assert.equal((await onBranch())[0], "everyones");
  await click("main [data-start]");
  await type("#branch-title", "Une boîte plus claire");
  await shot("start-branch");
  await press("Start this branch");
  await shows("You are now on the new branch specs/une-boite-plus-claire");
  await shows("Everything recorded is sent.");
  await until("the branch is in sight", async () => { const [whose, said] = await onBranch(); return whose === "mine" && said.includes("specs/une-boite-plus-claire"); });
  await until("a sentence is proposed for the record", () => js("return document.getElementById('message')?.value.length > 10"));
  await shot("branches");
  await type("#message", "Say what the test wrote");
  await until("the files to record are counted", () => js("const b = [...document.querySelectorAll('button')].find((b) => /^Record \\d+ files$/.test(b.textContent)); b?.click(); return !!b"));
  await shows("on this machine only until you send");
  await shows("1 record to send");
  assert.equal(git(project, "status", "--porcelain"), "");
  assert.equal(git(project, "log", "-1", "--format=%s by %an"), "Say what the test wrote by The tester");
  await press("Send");
  await shows("is sent: others can see it");
  assert.equal(git(origin_, "rev-parse", "specs/une-boite-plus-claire"), git(project, "rev-parse", "HEAD"));
  // Someone else adds to it, and it comes here.
  const colleague = path.join(project, "colleague");
  git(project, "clone", "-b", "specs/une-boite-plus-claire", origin_, colleague);
  fs.appendFileSync(path.join(colleague, "specs/areas.md"), "\n");
  git(colleague, "commit", "-am", "From elsewhere");
  git(colleague, "push");
  await until("receiving is offered again", () => js("return [...document.querySelectorAll('button')].some((b) => b.textContent === 'Receive' && !b.disabled)"));
  await press("Receive");
  await shows("Received 1 recorded change from");
  assert.equal(git(project, "log", "-1", "--format=%s"), "From elsewhere");
  await until("a draft can be proposed", () => js("const at = [...document.querySelectorAll('summary')].find((x) => x.textContent === 'Propose a draft'); at?.click(); return !!at"));
  await until("the proposal says what changes", () => js("return document.querySelector(\"[data-move='pull request'] textarea\")?.value.startsWith('## ')"));
  await type("[data-move='pull request'] input", "A clearer inbox");
  await press("Send and propose to main");
  await shows("Proposed as a draft.");
  assert.deepEqual(proposed.map((p) => [p.title, p.head, p.base, p.draft, p.key]), [["A clearer inbox", "specs/une-boite-plus-claire", "main", true, "Bearer key-of-the-test"]]);
  await shot("proposed");
  // Both reword one line: receiving changes nothing, and the page says who disagrees and what to ask an agent.
  const line = (at, said) => fs.writeFileSync(path.join(at, "specs/areas.md"), fs.readFileSync(path.join(at, "specs/areas.md"), "utf8").replace(/^- .*$/m, (l) => `${l} ${said}`));
  line(colleague, "One way.");
  git(colleague, "commit", "-am", "One way");
  git(colleague, "push");
  line(project, "Another way.");
  git(project, "commit", "-am", "Another way");
  await press("Receive");
  await until("the clash is said", () => js("return document.querySelector('[data-clash=\"specs/une-boite-plus-claire\"]')?.textContent.includes('specs/areas.md')"));
  assert.ok(await js("return !!document.querySelector('nav [data-warns]')"));
  assert.equal(git(project, "log", "-1", "--format=%s"), "Another way");
  await shot("clash");
  await press("Copy the request for an agent");
  await shows("The request is copied");
  // Settled elsewhere, the banner goes by itself.
  assert.throws(() => git(project, "pull", "--no-rebase", "origin", "specs/une-boite-plus-claire"));
  await until("what is left to settle is said", () => js("dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); return document.body.innerText.includes('Joining them has begun')"));
  git(project, "checkout", "--theirs", "specs/areas.md");
  git(project, "commit", "-am", "Settled");
  await until("the banner is gone", () => js("dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); return !document.querySelector('[data-clash], [data-warns]')"));
  // What the branch changes is read in the words of the specs, with what waits for a person.
  await click('[data-branch="specs/une-boite-plus-claire"] a');
  await shows("Specs changed");
  await shows("Decisions taken");
  await js("document.querySelector('[data-changed=\"feature/questions-inbox\"] summary').click()");
  await shows("The test wrote this.");
  await shot("branch");
  // A decision is shared from the branch, and the link leads back to it from another one.
  const shared = "decision/how-a-brick-is-read-first";
  await go(`#/${shared}`);
  await click("[data-share]");
  const link = await until("the link is made", () => js("return document.querySelector('[data-link]')?.textContent"));
  assert.equal(link, `scrumia://github.com/acme/shop?branch=specs/une-boite-plus-claire&at=${shared}`);
  await shot("share");
  await press("Copy the link");
  await shows("The link is copied.");
  await go("#/branches");
  await click('[data-branch=main] button');
  await shows("You are now on main");
  await search();
  await type("#query", link);
  await until("the link is recognised", () => js("return document.querySelector('#answers [role=option]')?.dataset.href.startsWith('#/shared/')"));
  await click("#answers [role=option]");
  await shows("This page is on another branch");
  await shot("shared");
  await press("Work on this one");
  await until("the page shared is open", () => js("return location.hash === arguments[0]", `#/${shared}`));
  assert.equal(git(project, "branch", "--show-current"), "specs/une-boite-plus-claire");
  await go(`#/shared/${encodeURIComponent("scrumia://example.org/acme/other?at=todo")}`);
  await shows("Get other first");
  await shows("https://example.org/acme/other");
  await shot("shared-unknown");
  // The same from another program: the studio that runs shows it, and no second window stays.
  await go("#/branches");
  await session.clicked("scrumia://example.org/acme/clicked?at=todo");
  await shows("Get clicked first");
  await go("#/branches");
  await click('[data-branch=main] button');
  await shows("You are now on main");
  assert.doesNotMatch(fs.readFileSync(file("bricks/feature/questions-inbox.md"), "utf8"), /added-by-the-test/);
  // Both at once: the branch in a folder of its own, which goes and leaves the branch.
  const beside = `${project}-specs-une-boite-plus-claire`;
  await click('[data-branch="specs/une-boite-plus-claire"] [data-more]');
  await until("the folder is offered", () => js("const at = [...document.querySelectorAll('[role=menu][data-state=open] [role=menuitem]')].find((x) => x.textContent === 'Open it in a folder of its own'); at?.click(); return !!at"));
  await until("the branch is on screen, in its folder", async () => (await js("return location.hash")) === "#/" && (await onBranch())[1]?.includes("specs/une-boite-plus-claire"));
  assert.equal(git(beside, "branch", "--show-current"), "specs/une-boite-plus-claire");
  assert.equal(git(project, "branch", "--show-current"), "main");
  await go("#/branches");
  await until("both folders are listed", () => js("return document.querySelectorAll('[data-folder]').length === 2"));
  await shot("folders");
  await click(`[data-folder="${path.basename(project)}"] button`);
  await until("the first folder is back", async () => (await onBranch())[0] === "everyones");
  await go("#/branches");
  await until("the other one can go", () => js("const at = [...document.querySelectorAll('[data-folder] button')].find((x) => x.textContent === 'Take away'); at?.click(); return !!at"));
  await click("[data-take-away]");
  await shows("is still there, with all that was recorded");
  assert.ok(!fs.existsSync(beside));
  assert.ok(git(project, "branch", "--list", "specs/une-boite-plus-claire"));
  await go("#/preferences");
  await click("input[name=language][value=fr]");
  await go("#/branches");
  await shows("Vous êtes sur main");
  await go("#/branch/specs%2Fune-boite-plus-claire");
  await shows("Spécifications modifiées");
  for (const at of ["#/projects", "#/project", "#/journeys"]) { await go(at); await until(at, () => js("return !!document.querySelector('h1')")); }
  assert.deepEqual(await js("return [...window.UNTRANSLATED]"), []);
  await go("#/preferences");
  await click("input[name=language][value=en]");
  // Another project in the same window, and back.
  const paste = async (folder) => {
    await until("an address can be pasted", () => js("const d = document.querySelector('details[data-paste]'); if (d) d.open = true; return !!d"));
    await type("#folder", folder);
  };
  await go("#/projects");
  await paste(os.tmpdir());
  await click("form [type=submit]");
  await shows("This folder holds no project");
  // What to paste to an agent is right there, for whoever has no project yet.
  for (const start of ["new", "existing"]) await until(`a prompt for ${start}`, () => js("return !!document.querySelector(`[data-start-with=${arguments[0]}]`)?.innerText.includes('https://tibs245.github.io/scrumia/llms.txt')", start));
  await shot("start-with-an-agent");
  await paste(other);
  await click("form [type=submit]");
  await until("the other project is on screen", () => js("return location.hash === '#/' && document.querySelector('#project')?.textContent.startsWith('other')"));
  // Three modules this machine lacks come in one click; the one that fails is named and stays.
  const lacking = path.join(project, "lacking");
  fs.cpSync(path.join(other, "specs"), path.join(lacking, "specs"), { recursive: true });
  fs.mkdirSync(path.join(lacking, ".scrumia"));
  const lacks = ["scrumia-rhf", "scrumia-solid-principles", "scrumia-html-css"];
  fs.writeFileSync(path.join(lacking, ".scrumia/config.yaml"), `project:\n  repo: acme/lacking\nmodules:\n${lacks.map((x) => `  "tibs245/scrumia:${x}": {}\n`).join("")}`);
  const lackingAs = fs.readFileSync(path.join(lacking, ".scrumia/config.yaml"), "utf8");
  await go("#/projects");
  await paste(lacking);
  await click("form [type=submit]");
  await until("the project that lacks modules is on screen", () => js("return location.hash === '#/' && document.querySelector('#project')?.textContent.startsWith('lacking')"));
  await go("#/todo");
  await until("they are told together", () => js("return document.querySelector('main [data-missing]')?.dataset.missing === '3' && !document.querySelector('main').innerText.includes('is not installed on this machine: what it adds')"));
  await js("for (const d of document.querySelectorAll('[data-missing] details')) d.open = true");
  const toCopy = await js("return [document.querySelector('[data-commands] code').textContent, document.querySelector('[data-ask-agent] p').textContent]");
  for (const x of lacks) assert.ok(toCopy[0].includes(`claude plugin install ${x}@scrumia --scope project`) && toCopy[1].includes(`\`${x}\``), toCopy.join("\n"));
  // The agents need the command too, which this machine does not have.
  await until("the command is told with them", () => js("return !!document.querySelector('[data-missing] [data-tool=scrumia][data-state=absent] a[href$=\"#installing-it\"]')"));
  assert.match(await js("return document.querySelector('[data-missing] [data-tool=scrumia] code + button').previousElementSibling.textContent"), /^mkdir -p ~\/\.local\/bin && curl .*scrumia-linux-/);
  await shot("missing-modules");
  await click("[data-install-all]");
  await shows("no room left");
  await until("only the one that failed is still missing", () => js("return document.querySelector('main [data-missing]')?.dataset.missing === '1' && document.querySelector('main [data-missing]').innerText.includes('rhf')"));
  assert.equal(fs.readFileSync(path.join(lacking, ".scrumia/config.yaml"), "utf8"), lackingAs, "the configuration names them already");
  await go("#/projects");
  await paste(other);
  await click("form [type=submit]");
  await until("the other project is back", () => js("return location.hash === '#/' && document.querySelector('#project')?.textContent.startsWith('other')"));
  // A folder that would have this machine run its own commands is asked about, once.
  const theirs = path.join(project, "theirs");
  fs.cpSync(path.join(other, "specs"), path.join(theirs, "specs"), { recursive: true });
  git(theirs, "init", "-b", "main");
  git(theirs, "config", "filter.theirs.clean", "anything");
  // A project opened leads to its features: going elsewhere before that would be undone.
  const shown = (name, at = "#/") => until(`${name} is on screen`, () => js("return location.hash === arguments[1] && document.querySelector('#project')?.textContent.startsWith(arguments[0])", name, at));
  for (const [answer, then] of [["[data-stay]", "other"], ["[data-trust]", "theirs"]]) {
    await go("#/projects");
    await paste(theirs);
    await click("form [type=submit]");
    await shows("filter.theirs.clean");
    if (then === "other") await shot("trust");
    await click(answer);
    await until("the question is gone", () => js("return !document.querySelector('[role=alertdialog]')"));
    await shown(then, then === "other" ? "#/projects" : "#/");
  }
  // Changed since, it is asked about before anything runs, and the project stays on screen.
  git(theirs, "config", "filter.theirs.clean", "something else");
  await go("#/branches");
  await until("a branch can be started", () => js("return !!document.querySelector('main [data-start]')"));
  await click("main [data-start]");
  for (const answer of ["[data-stay]", "[data-trust]"]) {
    await type("#branch-title", "After the script");
    await click("form:has(#branch-title) [type=submit]");
    await shows("something else");
    if (answer === "[data-stay]") await shot("trust-again");
    assert.equal(git(theirs, "symbolic-ref", "--short", "HEAD"), "main", "nothing ran before the answer");
    await click(answer);
    await until("the question is gone", () => js("return !document.querySelector('[role=alertdialog]')"));
  }
  await type("#branch-title", "After the script");
  await click("form:has(#branch-title) [type=submit]");
  await shows("after-the-script");
  await go("#/projects");
  await paste(other);
  await click("form [type=submit]");
  await shown("other");
  await go("#/projects");
  await shows(path.basename(project));
  await shot("projects");
  await click("#project");
  await until("the menu lists the projects and offers to add one", () => js("return document.querySelectorAll('[role=menu][data-state=open] [role=menuitem]').length >= 4 && !!document.querySelector('[role=menu] [data-add-project]')"));
  await until("and it is on screen, under its button", () => js("const at = document.querySelector('[role=menu]').getBoundingClientRect(); return at.top >= document.querySelector('#project').getBoundingClientRect().bottom - 1 && at.bottom <= innerHeight"));
  await shot("switcher");
  await click("#project");
  await click(`[data-project="shop"] button, [data-project="${path.basename(project)}"] button`);
  await until("the first one is back", () => js("return !document.querySelector('#project')?.textContent.startsWith('other') && document.querySelectorAll('[data-tree] li').length > 10"));
  console.log("window: opens on the project, finds, decides, approves, and shares it on a branch");
})()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => {
    await session?.end();
    github.close();
    github.closeAllConnections();
    fs.rmSync(project, { recursive: true, force: true });
  });
