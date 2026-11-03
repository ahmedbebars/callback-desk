// A headless Chrome (or Chromium, or Edge) driven through the DevTools protocol, and a
// tiny static server for app/. Shared by the layout sweep and the screenshot tool.
// Nothing to install: Node 22 or newer has WebSocket built in.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json",
  ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" };

// Serves the repository root on 127.0.0.1, on a free port unless one is given. The app is at /app/.
export function serve(port = 0) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

export function findBrowser() {
  if (process.env.CHROME) return process.env.CHROME;
  const names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"];
  for (const dir of (process.env.PATH || "").split(path.delimiter)) {
    for (const n of names) if (fs.existsSync(path.join(dir, n))) return path.join(dir, n);
  }
  const known = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  return known.find((p) => fs.existsSync(p)) || null;
}

// A busy CI machine sometimes starts the browser slowly, or not at all the first time:
// wait up to a minute, and try once more.
export async function launch(exe, tries = 2) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cd-browser-"));
  const proc = spawn(exe, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--hide-scrollbars",
    "--remote-debugging-port=0", "--user-data-dir=" + profile, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let said = "";
  proc.stderr.on("data", (d) => { said = (said + d).slice(-2000); });
  const portFile = path.join(profile, "DevToolsActivePort");
  for (let i = 0; i < 600 && !fs.existsSync(portFile) && proc.exitCode === null; i++) await sleep(100);
  if (!fs.existsSync(portFile)) {
    proc.kill();
    if (tries > 1) return launch(exe, tries - 1);
    throw new Error("the browser did not start: " + exe + "\n" + said);
  }
  const [port, wsPath] = fs.readFileSync(portFile, "utf8").split("\n");
  const ws = new WebSocket("ws://127.0.0.1:" + port + wsPath);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  const close = () => {
    proc.kill();
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* the browser may still hold it */ }
  };
  return { cdp: new Cdp(ws), close };
}

export class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.n = 0;
    this.waiting = new Map();
    this.listeners = [];
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.waiting.has(m.id)) {
        const [resolve, reject] = this.waiting.get(m.id);
        this.waiting.delete(m.id);
        if (m.error) reject(new Error(m.error.message));
        else resolve(m.result);
      } else for (const fn of this.listeners) fn(m);
    };
  }
  send(method, params = {}, sessionId = undefined) {
    const id = ++this.n;
    this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((resolve, reject) => this.waiting.set(id, [resolve, reject]));
  }
}

// A fresh tab with its own session. `send` talks to that tab; `errors` collects what the
// page throws or logs as an error, and failed requests to `base`.
export async function openTab(cdp, base) {
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const tab = { targetId, errors: [], loaded: false, send: (method, params) => cdp.send(method, params, sessionId) };
  cdp.listeners.push((m) => {
    if (m.sessionId !== sessionId) return;
    const p = m.params || {};
    if (m.method === "Page.loadEventFired") tab.loaded = true;
    if (m.method === "Runtime.exceptionThrown") tab.errors.push("page error: " + ((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && p.type === "error") tab.errors.push("console: " + p.args.map((a) => a.value || a.description || "").join(" "));
    if (m.method === "Log.entryAdded" && p.entry.level === "error" && !/fonts\.(googleapis|gstatic)\.com/.test(p.entry.url || "")) {
      tab.errors.push("console: " + p.entry.text + (p.entry.url ? " " + p.entry.url : ""));
    }
    if (m.method === "Network.responseReceived" && p.response.status >= 400 && p.response.url.startsWith(base)) {
      tab.errors.push(p.response.status + " " + p.response.url.slice(base.length));
    }
  });
  for (const domain of ["Page", "Runtime", "Log", "Network"]) await tab.send(domain + ".enable");
  tab.eval = async (expression) => {
    const r = await tab.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
    return r.result.value;
  };
  tab.open = async (url) => {
    tab.loaded = false;
    await tab.send("Page.navigate", { url });
    for (let i = 0; i < 100 && !tab.loaded; i++) await sleep(50);
    for (let i = 0; i < 60 && !(await tab.eval("!!document.querySelector('#app .tabs')")); i++) await sleep(100);
  };
  return tab;
}

// The app's own controls, pressed the way a person would.
export const press = (tab, selector) =>
  tab.eval("(() => { const el = document.querySelector(" + JSON.stringify(selector) + "); if (!el) return false; el.click(); return true; })()");
