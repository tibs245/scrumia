// What both tests of the real window share: it is started on a folder, then read and pressed as a person would.
// Needs tauri-driver and WebKitWebDriver on PATH, and a display (xvfb-run provides one).
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async (binary, { project, shots, port, env, prefix }) => {
  const windows = process.platform === "win32";
  const [program, asked] = windows ? [path.resolve(binary), [project]] : ["tauri-driver", ["--port", String(port), "--native-port", String(port + 1)]];
  const driver = spawn(program, asked, { stdio: "inherit", env: { ...process.env, ...env } });
  let session;

  /** On Windows the page is spoken to through its own door, which only a copy made with `tauri.trial.conf.json` has. */
  let page, sent = 0;
  const DOOR = 9333;
  const send = (method, params) => new Promise((done, refuse) => {
    const id = ++sent;
    const hear = ({ data }) => {
      const said = JSON.parse(data);
      if (said.id !== id) return;
      page.removeEventListener("message", hear);
      said.error || said.result.exceptionDetails ? refuse(new Error(JSON.stringify(said.error ?? said.result.exceptionDetails))) : done(said.result);
    };
    page.addEventListener("message", hear);
    page.send(JSON.stringify({ id, method, params }));
  });
  async function through(route, body) {
    if (route === "/status") return (await fetch(`http://127.0.0.1:${DOOR}/json`)).json().then((all) => assert(all.some((x) => x.type === "page")));
    if (route === "/session") {
      const { webSocketDebuggerUrl } = (await (await fetch(`http://127.0.0.1:${DOOR}/json`)).json()).find((x) => x.type === "page");
      page = new WebSocket(webSocketDebuggerUrl);
      await new Promise((done, refuse) => { page.onopen = done; page.onerror = refuse; });
      return { sessionId: "door" };
    }
    if (route.endsWith("/execute/sync")) return (await send("Runtime.evaluate", { expression: `(function () { ${body.script} }).apply(null, ${JSON.stringify(body.args)})`, awaitPromise: true, returnByValue: true })).result.value;
    if (route.endsWith("/screenshot")) return (await send("Page.captureScreenshot", {})).data;
    if (route === `/session/${session}`) return page.close();
    throw new Error(`${route} is not known on Windows`);
  }
  async function call(method, route, body) {
    if (windows) return through(route, body);
    const r = await fetch(`http://127.0.0.1:${port}${route}`, { method, body: body && JSON.stringify(body) });
    const { value } = await r.json();
    if (!r.ok) throw new Error(`${route}: ${value?.message || r.status}`);
    return value;
  }
  const js = (script, ...args) => call("POST", `/session/${session}/execute/sync`, { script, args });
  async function until(what, test, seconds = 20) {
    for (const end = Date.now() + seconds * 1000; Date.now() < end; ) {
      if (driver.exitCode !== null) throw new Error(`the program closed by itself (${driver.exitCode}), waiting for: ${what}`);
      const got = await test().catch(() => null);
      if (got) return got;
      await new Promise((r) => setTimeout(r, 100));
    }
    await shot("failed").catch(() => {});
    throw new Error(`never happened: ${what}. On screen: ${await js("return document.body.innerText").catch(String)}`);
  }
  /** A screen that is still arriving refuses a click, and a button not ready yet swallows it: it is asked again until it takes it,
   * and one that still moves would have the click land beside. */
  const click = (css) => until(`a click on ${css}`, async () => {
    const el = await call("POST", `/session/${session}/element`, { using: "css selector", value: css });
    if (await js("return arguments[0].matches(':disabled')", el)) return false;
    if (!(await js(`const at = () => JSON.stringify(arguments[0].getBoundingClientRect()); arguments[0].scrollIntoView({ block: "nearest" }); const was = at(); return new Promise((r) => setTimeout(() => r(was === at() && !document.getAnimations().some((a) => a.playState === "running" && a.effect.target?.contains(arguments[0]))), 60))`, el))) return false;
    await call("POST", `/session/${session}/element/${Object.values(el)[0]}/click`, {});
    return true;
  });
  /** Typed for real: a value set from outside is one React never hears of. */
  async function type(css, text) {
    const el = await until(`an empty field ${css}`, async () => {
      const found = Object.values(await call("POST", `/session/${session}/element`, { using: "css selector", value: css }))[0];
      // The driver's own `clear` is not heard by React, which puts the former text back at its next drawing.
      const left = await js("const f = document.querySelector(arguments[0]); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f), 'value').set.call(f, ''); f.dispatchEvent(new Event('input', { bubbles: true })); return new Promise((r) => setTimeout(() => r(document.querySelector(arguments[0]).value), 60))", css);
      return left === "" && found;
    });
    await call("POST", `/session/${session}/element/${el}/value`, { text });
  }
  const press = (label) => until(`a button ${label}`, () => js("const b = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === arguments[0] && !b.disabled); b?.click(); return !!b", label));
  /** Without the mouse: one key, or some text, to what has the keyboard. */
  const keys = async (text) => {
    const el = Object.values(await call("GET", `/session/${session}/element/active`))[0];
    await call("POST", `/session/${session}/element/${el}/value`, { text });
  };
  const TAB = "\uE004";
  /** Reached as a person without a mouse would: one Tab after another. */
  async function tabTo(css) {
    for (let i = 0; i < 250; i++) {
      if (await js("return document.activeElement.matches(arguments[0])", css)) return;
      await keys(TAB);
    }
    throw new Error(`the keyboard never reached ${css}`);
  }
  const shows = (text) => until(text, () => js("return document.body.innerText.includes(arguments[0])", text));
  const go = (hash) => js("location.hash = arguments[0]", hash);
  const shot = async (name) => shots && fs.writeFileSync(path.join(shots, `${prefix}-${name}.png`), Buffer.from(await call("GET", `/session/${session}/screenshot`), "base64"));
  const end = async () => {
    if (session) await call("DELETE", `/session/${session}`).catch(() => {});
    driver.kill();
  };
  try {
    // The very first start prepares the engine of the page: a slow machine takes its time.
    await until("the driver answers", () => call("GET", "/status").then(() => true), 120);
    session = (await call("POST", "/session", { capabilities: { alwaysMatch: { "tauri:options": { application: path.resolve(binary), args: [project] } } } })).sessionId;
  } catch (e) { await end(); throw e; }
  /** A link clicked in another program: the system starts the studio again with it, and that one hands it over and stops. */
  const clicked = (link) => until(`${link} handed over`, () => new Promise((done, refuse) => {
    const second = spawn(path.resolve(binary), [link], { stdio: "inherit", env: { ...process.env, ...env } });
    const late = setTimeout(() => { second.kill(); refuse(new Error("it opened a window of its own")); }, 15000);
    second.on("exit", (code) => { clearTimeout(late); code === 0 ? done(true) : refuse(new Error(`it stopped with ${code}`)); });
  }), 40);
  const size = (width, height) => call("POST", `/session/${session}/window/rect`, { width, height });
  return { size, js, until, click, type, press, keys, tabTo, shows, go, shot, end, clicked };
};
