// Takes the README pictures in docs/images/ from the app itself, with its example leads.
// The clock is set to a fixed weekday morning in the US, seen from Cairo where the team
// sits, so the pictures come out the same each time.
//   node tools/screenshots.mjs
import fs from "node:fs";
import path from "node:path";
import { findBrowser, launch, openTab, press, ROOT, serve, sleep } from "../tests/browser.mjs";

// Tuesday 10 November 2026, 16:40 UTC: 18:40 in Cairo, 11:40 in Ohio, 9:40 in El Paso
// (Texas opens at 9:00 in both its zones) and 8:40 in Washington.
const NOW = Date.UTC(2026, 10, 10, 16, 40);
const TIMEZONE = "Africa/Cairo";
const CLOCK = `(() => {
  const off = ${NOW} - Date.now(), D = Date;
  class FixedDate extends D {
    constructor(...a) { if (a.length) super(...a); else super(D.now() + off); }
    static now() { return D.now() + off; }
  }
  window.Date = FixedDate;
})();`;

const OUT = path.join(ROOT, "docs", "images");
const DESKTOP = { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false };
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };
const SHOTS = [
  // [file, size, language, steps]
  ["today", DESKTOP, "en", ["[data-act=tab][data-t=today]"]],
  ["phone-lead", PHONE, "en", ["[data-act=tab][data-t=today]", "[data-act=open]"]],
  ["phone-ar", PHONE, "ar", ["[data-act=tab][data-t=today]"]],
  ["phone-train", PHONE, "en", ["[data-act=tab][data-t=train]"]],
];

async function main() {
  const exe = findBrowser();
  if (!exe) throw new Error("no Chrome, Chromium or Edge found (set CHROME=...)");
  const server = await serve();
  const base = "http://127.0.0.1:" + server.address().port;
  const { cdp, close } = await launch(exe);
  try {
    const tab = await openTab(cdp, base);
    await tab.send("Page.addScriptToEvaluateOnNewDocument", { source: CLOCK });
    await tab.send("Emulation.setTimezoneOverride", { timezoneId: TIMEZONE });
    await tab.send("Emulation.setDeviceMetricsOverride", DESKTOP);
    await tab.open(base + "/app/");
    // One call already made this shift: a voicemail for the first lead due.
    if (!(await press(tab, "[data-act=log][data-out=vm]"))) throw new Error("no lead due to call");
    for (let i = 0; i < 80 && (await tab.eval("document.getElementById('toastHost').innerHTML !== ''")); i++) await sleep(100);
    fs.mkdirSync(OUT, { recursive: true });
    for (const [name, size, lang, steps] of SHOTS) {
      for (const theme of ["light", "dark"]) {
        await tab.send("Emulation.setDeviceMetricsOverride", size);
        await tab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
        await tab.open(base + "/app/");
        await press(tab, "[data-act=lang][data-l=" + lang + "]");
        for (const step of steps) {
          if (!(await press(tab, step))) throw new Error(name + ": nothing to press: " + step);
          await sleep(100);
        }
        await tab.eval("document.fonts.ready.then(() => true)");
        await sleep(400);
        if (tab.errors.length) throw new Error(name + ": " + tab.errors.join("; "));
        const shot = await tab.send("Page.captureScreenshot", { format: "png" });
        const file = path.join(OUT, name + "-" + theme + ".png");
        fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
        console.log(path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + " KB");
      }
    }
  } finally {
    close();
    server.close();
  }
}

main().catch((e) => {
  console.error("screenshots:", e.message || e);
  process.exit(1);
});
