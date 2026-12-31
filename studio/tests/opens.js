// The packed program, opened on a small project: what is written for Linux alone fails here first.
// Usage: node opens.js <scrumia-studio binary> [<directory for screenshots>]
// Runs on Linux and on Windows. A Mac has no driver for its windows: release.yml takes a picture there.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const [binary, shots] = process.argv.slice(2);
const top = path.join(__dirname, "../..");

const project = fs.mkdtempSync(path.join(os.tmpdir(), "studio-opens-"));
fs.cpSync(path.join(top, "specs"), path.join(project, "specs"), { recursive: true });
fs.mkdirSync(path.join(project, ".scrumia"));
fs.writeFileSync(path.join(project, ".scrumia/config.yaml"), 'project:\n  repo: acme/shop\nmodules:\n  "tibs245/scrumia:scrumia-specs": {}\n  "tibs245/scrumia:scrumia-tdd": {}\n');
const settings = path.join(project, "settings");
// An empty file, not the null device: git on Windows does not open that one as its settings.
const nothing = path.join(project, "no-settings");
fs.writeFileSync(nothing, "");

(async () => {
  const { js, until, shows, go, shot, press, end, clicked } = await require("./driver.js")(binary, {
    project,
    shots,
    port: Number(process.env.STUDIO_TEST_PORT ?? 4470),
    prefix: "opens",
    env: { SCRUMIA_MODULE_DIR: path.join(top, "plugins"), XDG_CONFIG_HOME: settings, SCRUMIA_COMPARE: "words", GH_TOKEN: "", GITHUB_TOKEN: "", GH_CONFIG_DIR: settings, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: nothing },
  });
  try {
    await shows("What the product does");
    await until("the opening is over", () => js("return !document.querySelector('[data-opening]')"));
    await shot("features");
    await go("#/project");
    await until("the modules are read", () => js("return [...document.querySelectorAll('main a')].some((a) => a.hash.endsWith('/scrumia-tdd'))"));
    await shot("modules");
    await go("#/todo");
    await until("what waits is told", () => js("return !!document.querySelector('main h1')"));
    const text = await js("return document.body.innerText");
    assert.ok(!/could not be read|cannot be read|not installed/.test(text), text);
    await go("#/machine");
    const states = await until("the commands of this machine", () => js("const all = [...document.querySelectorAll('[data-tool]')].map((x) => [x.dataset.tool, x.dataset.state]); return all.length && Object.fromEntries(all)"));
    console.log(JSON.stringify(states));
    assert.equal(states.git, "ready");
    // It reads the modules itself: `scrumia` is looked for on behalf of the agents.
    assert.deepEqual(Object.keys(states).sort(), ["claude", "git", "scrumia"]);
    await shot("machine");
    await until("no key is told", () => js("return !!document.querySelector('[data-key=none]')"));
    await js("document.querySelector('[data-key]').closest('section').scrollIntoView({ behavior: 'instant' })");
    await shot("key");
    await press("Check again");
    await go("#/preferences");
    await until("a choice", () => js("const x = document.querySelector('input[name=theme][value=dark]'); x?.click(); return !!x"));
    await until("the choice is written", async () => fs.existsSync(path.join(settings, "scrumia/preferences.json")));
    await clicked("scrumia://example.org/acme/clicked?at=todo");
    await shows("clicked");
    await until("the link leads to its screen", () => js("return location.hash.startsWith('#/shared/')"));
    await shot("clicked");
    console.log("the program opens, reads the modules, finds its commands and writes");
  } finally {
    await end();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
