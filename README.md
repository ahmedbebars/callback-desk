<h1 align="center">Callback Desk</h1>

<p align="center">
  <b>Call back US homeowners at the right hour, and never call the wrong number twice.</b><br>
  A calling desk for teams who phone owners about selling their property: each state's calling hours,<br>
  a do-not-call list, scripts, training and shift reports. In English and Arabic. The data stays on the device.
</p>

<p align="center">
  <a href="https://ahmedbebars.github.io/callback-desk/"><img alt="Try the demo" src="https://img.shields.io/badge/demo-try%20it%20live-0B6E70?logo=githubpages&amp;logoColor=white"></a>
  <a href="https://github.com/ahmedbebars/callback-desk/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ahmedbebars/callback-desk/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/ahmedbebars/callback-desk/actions/workflows/codeql.yml"><img alt="CodeQL" src="https://github.com/ahmedbebars/callback-desk/actions/workflows/codeql.yml/badge.svg"></a>
  <a href="https://github.com/ahmedbebars/callback-desk/releases"><img alt="Release" src="https://img.shields.io/github/v/release/ahmedbebars/callback-desk?sort=semver"></a>
  <a href="https://github.com/ahmedbebars/callback-desk/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/ahmedbebars/callback-desk"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <br>
  <a href="docs/calling-rules.md"><img alt="Calling rules: federal and 20 states" src="https://img.shields.io/badge/calling%20rules-federal%20%2B%2020%20states-0B6E70"></a>
  <a href="#install-it-on-a-phone"><img alt="PWA: installable, works offline" src="https://img.shields.io/badge/PWA-installable%20%C2%B7%20offline-5A0FC8?logo=pwa&amp;logoColor=white"></a>
  <img alt="Dependencies: none" src="https://img.shields.io/badge/dependencies-none-2E7D32">
  <a href="docs/ar/README.md"><img alt="English and Arabic" src="https://img.shields.io/badge/lang-English%20%C2%B7%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-0B6E70"></a>
  <a href="CONTRIBUTING.md"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg"></a>
</p>

<p align="center">
  <a href="https://ahmedbebars.github.io/callback-desk/"><b>Try it</b></a> ·
  <a href="#getting-started"><b>Getting started</b></a> ·
  <a href="#what-it-does">What it does</a> ·
  <a href="docs/calling-rules.md">Calling rules</a> ·
  <a href="ROADMAP.md">Roadmap</a> ·
  <a href="docs/self-hosting.md">Self-hosting</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="docs/ar/README.md"><b>العربية</b></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/today-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/today-light.png">
  <img src="docs/images/today-light.png" alt="The Today view: this shift's calls against its targets, two leads due now with their local time and an Open to call badge, the outcome buttons, and the leads coming up" width="100%">
</picture>

Callback Desk is built for a small team that calls back US property owners from another country: in its first use, callers in Egypt working US hours through Dialpad. Before every call it answers the question that matters most, *may I call this person right now?*, from the owner's state, its time zones, its holidays and how often the number was already called. Then it helps the caller run the call well and log what happened in one tap.

Everything on this page is made up: the leads are the app's own examples, with phone numbers from the 555-01xx range kept for fiction.

## What it does

| | |
|---|---|
| **Today** | The leads due now, the ones open to call first. Each card shows the owner's local time and whether their state allows a call at this moment, and if not, when it opens. |
| **Calling rules** | 8:00 to 21:00 in the owner's time everywhere (the federal rule), plus the stricter hours, Sunday and holiday bans and 24-hour call limits of [20 states](docs/calling-rules.md). States split between two time zones are checked in both until the caller picks one. |
| **Do not call** | One tap puts a number on the list. It stays blocked even if the lead is deleted or pasted in again, in any format. Allowing calls again takes a second tap. |
| **Leads** | Add one, paste a list, or preview and import a CSV of names, phones, and property addresses. Duplicates are caught however the number is written. Search, filters, and CSV export of the leads and the call log. |
| **Calling** | Through the Dialpad app, a dialpad.com link, or the phone's own dialer, chosen per device. The outcome goes in with one tap, sets the next call (voicemail: in two days; no answer, call back, interested: tomorrow) and can be undone. |
| **Scripts** | Voicemail scripts, the opening, and answers to the usual objections, filled in with the caller's and the lead's details. Four qualifying questions and a handoff summary to copy for the manager. |
| **Training** | The call step by step, 20-second objection drills that keep track of the weakest answers, and a glossary for callers whose first language is not English. |
| **Shift** | Targets per shift (calls, conversations, qualified), progress meters, and an end-of-shift report to copy or send on WhatsApp. A shift ends after six hours without calls. |
| **Stats** | Calls, contact rate, the best hour by the lead's local time, calls per day and outcomes. |
| **Backup** | One file with everything. Restoring merges: nothing on the device is deleted, and the side with the latest call wins. A reminder appears when the last backup is over a week old. |
| **English and Arabic** | The whole app, right to left in Arabic, switched with one button. |
| **Offline** | Installs on a phone or computer as an app and opens without a connection. |

<table>
  <tr>
    <td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/phone-lead-dark.png"><img src="docs/images/phone-lead-light.png" alt="A lead opened on a phone: the Call button, its status, the local time and Open to call, and its details"></picture></td>
    <td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/phone-ar-dark.png"><img src="docs/images/phone-ar-light.png" alt="The Today view in Arabic, right to left"></picture></td>
    <td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/phone-train-dark.png"><img src="docs/images/phone-train-light.png" alt="The Training view: the call in six steps, then the objection drill"></picture></td>
  </tr>
</table>

## How it works

- **One HTML file, no server code.** [`app/index.html`](app/index.html) holds the whole app: markup, styles and script, in plain JavaScript with no build step and no packages. A service worker ([`app/sw.js`](app/sw.js)) and a manifest make it installable and usable offline.
- **The data stays on the device.** Leads, calls, the do-not-call list and settings live in the browser's storage (`localStorage`, key `callback-desk-v1`). Nothing is sent anywhere: no account, no analytics, no cookies. The only outside requests are for the fonts, from Google Fonts.
- **Time zones by the browser.** Local times come from the IANA zones (`America/Chicago`...) through `Intl.DateTimeFormat`, so daylight saving time needs no table of its own. To say when a closed window opens, the app steps ahead in 15-minute slots.
- **Restored data is not trusted.** A backup file is rebuilt field by field before it is merged: unknown outcomes are dropped, and ids that could break the page are replaced.

## Getting started

**Try it first: [ahmedbebars.github.io/callback-desk](https://ahmedbebars.github.io/callback-desk/).** The demo is the latest release with its example leads. What you add there stays in your own browser, like everywhere else, and it installs on a phone from that link too.

To run your own copy you need nothing but a web server for the `app/` folder. With Node 22 or newer:

```bash
git clone https://github.com/ahmedbebars/callback-desk.git
cd callback-desk
npm start
```

Then open <http://127.0.0.1:8080/app/>. Any static server does the same, for example `python3 -m http.server 8080 --directory app` and then <http://127.0.0.1:8080/>. Opening `app/index.html` straight from the disk works too, except installing it as an app, which needs a web address.

The first time, the app shows six example leads so you can see how it works. **Clear examples** removes them. Then:

1. On **Scripts**, fill in your name, the company you call for, your callback number and what you offer. Pick how this device calls: the Dialpad app, a dialpad.com link, or the phone app.
2. On **Leads**, add leads one by one or paste a list, one per line: `name, phone, property address ending with the state`, for example `Dana Whitfield, (614) 555-0142, 418 Alder Creek Rd, Columbus OH`.
   For a CSV, choose **Import CSV** on **Leads**, confirm the column mapping and first rows, then press **Import**. The first row can contain column names. A separate time-zone column is optional. Duplicate and do-not-call counts appear before confirmation, and cancelling leaves your list alone. The file stays in the browser.
3. Work from **Today**: call, tap the outcome, move to the next one.
4. Back up from **Leads** at least once a week, and keep the file somewhere safe.

### Install it on a phone

Put the `app/` folder on a site with HTTPS ([self-hosting](docs/self-hosting.md)), open it on the phone, and choose **Add to Home Screen** (Safari) or **Install app** (Chrome). It then opens like an app, also without a connection.

## Calling rules

The app enforces the federal window everywhere and the stricter rules of 20 states: Alabama, Connecticut, Florida, Kentucky, Louisiana, Maryland, Massachusetts, Michigan, Mississippi, Nevada, New Mexico, Oklahoma, Oregon, Pennsylvania, Rhode Island, South Dakota, Texas, Utah, Washington and Wyoming. [docs/calling-rules.md](docs/calling-rules.md) lists each rule with the law it comes from.

> [!IMPORTANT]
> The rules were checked in October 2026. Laws change, and this is not legal advice: confirm them with a US lawyer or your client before relying on them. The app does not check the national Do Not Call Registry; the company you call for has to scrub its lists against it.

## Data and privacy

Each device keeps its own data. Clearing the browser's data, or losing the phone, loses it: back up. Two people on two phones have two separate lists, which is what the [team edition](ROADMAP.md#v20-team-edition) on the roadmap changes.

## Development

```bash
npm test             # the app's logic in Node: rules, holidays, limits, do-not-call, backup, shift
npm run lint         # ESLint on the app's script, the service worker, the tests and the tools
npm run sweep        # every view in Chrome or Edge: phone to desktop, English and Arabic, light and dark
npm run screenshots  # the pictures in docs/images, from the app itself
```

The tests and the sweep need Node 22 or newer, and the sweep and the screenshots a Chrome, Chromium or Edge. Nothing gets installed: ESLint runs through `npx`.

```text
app/              the app: index.html, the service worker, the manifest and the icons
docs/             calling rules, self-hosting, the Arabic README, the README pictures
tests/            engine.test.mjs (the logic), layout_sweep.mjs (the page in a browser)
tools/            serve.mjs, screenshots.mjs, make_icons.py (draws the icons)
.github/          CI, CodeQL, the demo on GitHub Pages, Dependabot, issue and pull request templates
```

## Roadmap

The next steps are in [ROADMAP.md](ROADMAP.md): small improvements for 1.x, a [team edition](ROADMAP.md#v20-team-edition) with a username and password for each caller and a manager who sees everything, and then [Dialpad integration](ROADMAP.md#v30-dialpad-integration) that logs calls by itself.

## Contributing

Bug reports, rule corrections with a source, and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems privately, as [SECURITY.md](SECURITY.md) explains.

## License

[MIT](LICENSE) © 2026 Ahmed Bebars

The app's icon draws the "call" glyph of Google's Material Symbols (Apache License 2.0). The fonts, Bricolage Grotesque, IBM Plex Sans Arabic and IBM Plex Mono, are under the SIL Open Font License and load from Google Fonts.
