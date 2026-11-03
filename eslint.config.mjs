// ESLint for the app, its service worker, the tests and the tools. No packages of our
// own: CI runs `npx eslint@10.13.0`. The rules are ESLint's recommended set, written out
// so nothing else needs installing. The app's script lives inside app/index.html, so
// `node tests/app-script.mjs` first copies it to .lint/app.js for ESLint to read.

const recommended = Object.fromEntries([
  "constructor-super", "for-direction", "getter-return", "no-async-promise-executor", "no-case-declarations",
  "no-class-assign", "no-compare-neg-zero", "no-cond-assign", "no-const-assign", "no-constant-binary-expression",
  "no-constant-condition", "no-control-regex", "no-debugger", "no-delete-var", "no-dupe-args", "no-dupe-class-members",
  "no-dupe-else-if", "no-dupe-keys", "no-duplicate-case", "no-empty", "no-empty-character-class", "no-empty-pattern",
  "no-empty-static-block", "no-ex-assign", "no-extra-boolean-cast", "no-fallthrough", "no-func-assign", "no-global-assign",
  "no-import-assign", "no-invalid-regexp", "no-irregular-whitespace", "no-loss-of-precision", "no-misleading-character-class",
  "no-new-native-nonconstructor", "no-nonoctal-decimal-escape", "no-obj-calls", "no-octal", "no-prototype-builtins",
  "no-redeclare", "no-regex-spaces", "no-self-assign", "no-setter-return", "no-shadow-restricted-names", "no-sparse-arrays",
  "no-this-before-super", "no-undef", "no-unexpected-multiline", "no-unreachable", "no-unsafe-finally", "no-unsafe-negation",
  "no-unsafe-optional-chaining", "no-unused-labels", "no-unused-private-class-members", "no-useless-backreference",
  "no-useless-catch", "no-useless-escape", "no-with", "require-yield", "use-isnan", "valid-typeof",
].map((rule) => [rule, "error"]));
const rules = {
  ...recommended,
  "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }],
  // storage and clipboard can refuse in a private window; the app carries on without them
  "no-empty": ["error", { allowEmptyCatch: true }],
};

const readonly = (names) => Object.fromEntries(names.map((n) => [n, "readonly"]));

// what a page has in a browser
const browser = readonly([
  "window", "document", "navigator", "location", "console", "localStorage", "fetch", "setTimeout", "clearTimeout",
  "setInterval", "clearInterval", "URL", "Blob", "FileReader", "Intl", "getComputedStyle", "self", "addEventListener",
]);

export default [
  { ignores: ["docs/**"] },
  {
    // the app's script, copied out of app/index.html
    files: [".lint/app.js"],
    languageOptions: { ecmaVersion: 2017, sourceType: "script", globals: browser },
    rules,
  },
  {
    files: ["app/sw.js"],
    languageOptions: { ecmaVersion: 2022, sourceType: "script", globals: { ...browser, ...readonly(["caches"]) } },
    rules,
  },
  {
    // Node, and the functions the layout sweep sends into the page
    files: ["tests/**/*.mjs", "tools/**/*.mjs", "eslint.config.mjs"],
    languageOptions: { ecmaVersion: 2022, sourceType: "module", globals: { ...browser, ...readonly(["process", "Buffer", "WebSocket", "globalThis"]) } },
    rules,
  },
];
