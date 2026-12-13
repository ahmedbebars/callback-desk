// Layout sweep: every view of the app at phone, tablet and desktop widths, in English
// and in Arabic (right to left), light and dark. It reports what a person would notice:
// the page scrolling sideways, content wider than its card, controls on top of each
// other, errors in the browser's console and app files that do not load. Exits with 1
// when it finds anything, so CI fails.
//
// Nothing to install: Node 22 or newer, and Chrome, Chromium or Edge.
//   node tests/layout_sweep.mjs
//   VIEWS=lead,stats WIDTHS=390 LANGS=ar THEMES=dark node tests/layout_sweep.mjs
//   CHROME=/path/to/chrome SHOTS=sweep-shots node tests/layout_sweep.mjs
import fs from "node:fs";
import path from "node:path";
import { findBrowser, launch, openTab, press, serve, sleep } from "./browser.mjs";

const list = (name, all) => (process.env[name] ? process.env[name].split(",") : all);
// A view is a tab of the app, or a tab with a panel opened on it.
const STEPS = {
  today: ['[data-act=tab][data-t=today]'],
  lead: ['[data-act=tab][data-t=today]', '[data-act=open]'],
  leads: ['[data-act=tab][data-t=leads]'],
  add: ['[data-act=tab][data-t=leads]', '[data-act=toggle-add]'],
  paste: ['[data-act=tab][data-t=leads]', '[data-act=toggle-paste]'],
  csv: ['[data-act=tab][data-t=leads]', '[data-act=toggle-csv]'],
  scripts: ['[data-act=tab][data-t=scripts]'],
  train: ['[data-act=tab][data-t=train]'],
  stats: ['[data-act=tab][data-t=stats]'],
};
const VIEWS = list("VIEWS", Object.keys(STEPS));
const WIDTHS = list("WIDTHS", ["360", "390", "768", "1280"]).map(Number);
const LANGS = list("LANGS", ["en", "ar"]);
const THEMES = list("THEMES", ["light", "dark"]);
const SHOTS = process.env.SHOTS || "";

// ------------------------------------------------- what is checked, in the page
// Runs inside the page (sent as its source), so it uses only what a page has.
function inspect() {
  const out = [];
  const doc = document.documentElement;
  const vw = doc.clientWidth;
  const label = (el) => {
    const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    const text = (el.getAttribute("aria-label") || el.textContent || el.value || "").replace(/\s+/g, " ").trim().slice(0, 30);
    return el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (cls.length ? "." + cls.join(".") : "") + (text ? ' "' + text + '"' : "");
  };
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && Number(cs.opacity) > 0;
  };
  const clips = (el) => getComputedStyle(el).overflowX !== "visible";

  // 1. the page scrolls sideways
  if (doc.scrollWidth > vw + 1) {
    let worst = null;
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (shown(el) && (r.right > vw + 1 || r.left < -1) && (!worst || r.width < worst.r.width)) worst = { el, r };
    }
    out.push("page scrolls sideways (" + doc.scrollWidth + " > " + vw + ")" + (worst ? ": " + label(worst.el) : ""));
  }

  // 2. content wider than its card or panel, outside anything that scrolls or clips on purpose
  for (const card of document.querySelectorAll("#app .card, #sheetHost .sheet")) {
    if (!shown(card)) continue;
    const c = card.getBoundingClientRect();
    let worst = null;
    const walk = (el) => {
      for (const child of el.children) {
        if (!shown(child)) continue;
        const r = child.getBoundingClientRect();
        const past = Math.max(r.right - c.right, c.left - r.left);
        if (past > 1 && (!worst || past > worst.past)) worst = { el: child, past };
        if (!clips(child)) walk(child);
      }
    };
    walk(card);
    if (worst) {
      const title = (card.querySelector("h2, h3") || {}).textContent || "";
      out.push("content wider than its card" + (title ? ' "' + title.trim().slice(0, 30) + '"' : "") + ": " + label(worst.el) +
        " (" + Math.round(worst.past) + " px out)");
    }
  }

  // 3. controls on top of each other, in the same layer (a sticky bar over the page is
  //    fine), where one really covers the other
  const layer = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const p = getComputedStyle(e).position;
      if (p === "fixed" || p === "sticky") return e;
    }
    return null;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
      if (clips(e) || getComputedStyle(e).overflowY !== "visible") {
        const b = e.getBoundingClientRect();
        x0 = Math.max(x0, b.left); y0 = Math.max(y0, b.top); x1 = Math.min(x1, b.right); y1 = Math.min(y1, b.bottom);
      }
    }
    return x1 - x0 > 2 && y1 - y0 > 2 ? { x0, y0, x1, y1 } : null;
  };
  const sel = "button, a[href], input, select, textarea, [role=button]";
  const controls = [...document.querySelectorAll(sel)].filter((el) => shown(el) && !el.querySelector(sel))
    .map((el) => ({ el, layer: layer(el) }));
  const seen = new Set();
  for (let i = 0; i < controls.length; i++) {
    for (let j = i + 1; j < controls.length; j++) {
      const a = controls[i], b = controls[j];
      if (a.layer !== b.layer || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      let ra = visible(a.el), rb = visible(b.el);
      if (!ra || !rb) continue;
      const w = Math.min(ra.x1, rb.x1) - Math.max(ra.x0, rb.x0), h = Math.min(ra.y1, rb.y1) - Math.max(ra.y0, rb.y0);
      if (w <= 4 || h <= 4) continue;
      // bring the overlap into view, then ask what is drawn there
      a.el.scrollIntoView({ block: "center", inline: "nearest" });
      ra = visible(a.el); rb = visible(b.el);
      if (!ra || !rb) continue;
      const hit = document.elementFromPoint((Math.max(ra.x0, rb.x0) + Math.min(ra.x1, rb.x1)) / 2, (Math.max(ra.y0, rb.y0) + Math.min(ra.y1, rb.y1)) / 2);
      if (hit && (a.el.contains(hit) || b.el.contains(hit))) {
        const key = label(a.el) + " <> " + label(b.el);
        if (!seen.has(key)) { seen.add(key); out.push("controls on top of each other: " + key); }
      }
    }
  }
  window.scrollTo(0, 0);
  return out;
}

// --------------------------------------------------------------------- run
async function main() {
  const exe = findBrowser();
  if (!exe) {
    console.error("layout sweep: no Chrome, Chromium or Edge found (set CHROME=...)");
    process.exit(2);
  }
  const server = await serve();
  const base = "http://127.0.0.1:" + server.address().port;
  const { cdp, close } = await launch(exe);
  const problems = [];
  let views = 0;
  try {
    const tab = await openTab(cdp, base);
    // the first visit fills in the example leads; every later one starts from them
    await tab.open(base + "/app/");
    for (const lang of LANGS) {
      await press(tab, "[data-act=lang][data-l=" + lang + "]");
      for (const theme of THEMES) {
        await tab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
        for (const width of WIDTHS) {
          await tab.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
          for (const view of VIEWS) {
            views++;
            tab.errors = [];
            await tab.open(base + "/app/?v=" + views);
            for (const step of STEPS[view]) {
              if (!(await press(tab, step))) tab.errors.push("nothing to press: " + step);
              await sleep(80);
            }
            if (view === "csv") {
              // Exercise the real FileReader path with a fictional record and a quoted address.
              await tab.eval(`(() => {
                const input = document.getElementById("csv-file");
                const rows = 'Name,Phone,Address,Time zone\\nCasey Sample,512-555-0100,"14 Fictional Oak St, Austin TX",CT';
                const data = new DataTransfer();
                data.items.add(new File([rows], "fixture.csv", { type: "text/csv" }));
                input.files = data.files;
                input.dispatchEvent(new Event("change", { bubbles: true }));
              })()`);
              for (let i = 0; i < 20 && !(await tab.eval('!!document.getElementById("csv-summary")')); i++) await sleep(25);
              if (!(await tab.eval('!!document.getElementById("csv-summary")'))) tab.errors.push("CSV preview did not render");
            }
            await sleep(300);
            const found = [...(await tab.eval("(" + inspect.toString() + ")()")), ...tab.errors];
            if (found.length) {
              const where = lang + " " + theme + " " + width + "px " + view;
              problems.push([where, found]);
              if (SHOTS) {
                fs.mkdirSync(SHOTS, { recursive: true });
                const shot = await tab.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
                fs.writeFileSync(path.join(SHOTS, where.replace(/[^\w-]+/g, "_") + ".png"), Buffer.from(shot.data, "base64"));
              }
            }
          }
        }
      }
    }
  } finally {
    close();
    server.close();
  }
  for (const [where, found] of problems) {
    console.log(where);
    for (const f of found) console.log("  " + f);
  }
  console.log("layout sweep: %d views (%d widths, %d languages, %d themes), %d with problems",
    views, WIDTHS.length, LANGS.length, THEMES.length, problems.length);
  process.exit(problems.length ? 1 : 0);
}

main().catch((e) => {
  console.error("layout sweep:", e);
  process.exit(2);
});
