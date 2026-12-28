// What both tests of the real window share: it is started on a folder, then read and pressed as a person would.
// Needs tauri-driver and WebKitWebDriver on PATH, and a display (xvfb-run provides one).
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async (binary, { project, shots, port, env, prefix }) => {
  const driver = spawn("tauri-driver", ["--port", String(port), "--native-port", String(port + 1)], { stdio: "inherit", env: { ...process.env, ...env } });
  let session;

  async function call(method, route, body) {
    const r = await fetch(`http://127.0.0.1:${port}${route}`, { method, body: body && JSON.stringify(body) });
    const { value } = await r.json();
    if (!r.ok) throw new Error(`${route}: ${value?.message || r.status}`);
    return value;
  }
  const js = (script, ...args) => call("POST", `/session/${session}/execute/sync`, { script, args });
  async function until(what, test) {
    for (let i = 0; i < 200; i++) {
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
    await until("the driver answers", () => call("GET", "/status").then(() => true));
    session = (await call("POST", "/session", { capabilities: { alwaysMatch: { "tauri:options": { application: path.resolve(binary), args: [project] } } } })).sessionId;
  } catch (e) { await end(); throw e; }
  const size = (width, height) => call("POST", `/session/${session}/window/rect`, { width, height });
  return { size, js, until, click, type, press, keys, tabTo, shows, go, shot, end };
};
