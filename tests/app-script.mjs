// The app's script, taken from app/index.html as it is. The tests run it, and the linter
// checks it as a file of its own (ESLint does not read scripts inside HTML).
//   node tests/app-script.mjs   writes it to .lint/app.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function appScript() {
  const html = fs.readFileSync(path.join(ROOT, "app", "index.html"), "utf8").replace(/\r\n/g, "\n");
  const m = html.match(/<script>\n(\(function\(\)\{\n[\s\S]*?\n\}\)\(\);)\n<\/script>/);
  if (!m) throw new Error("app script not found in app/index.html");
  return m[1];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(path.join(ROOT, ".lint"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, ".lint", "app.js"), appScript() + "\n");
  console.log(".lint/app.js");
}
