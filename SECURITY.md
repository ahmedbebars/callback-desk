# Security

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately on GitHub:
**[Report a vulnerability](https://github.com/ahmedbebars/callback-desk/security/advisories/new)**
(the **Security** tab of the repository).

Say what is affected, how to reproduce it, and which version you run. The answer comes on the
report itself. Once a fix is released, the report is made public, with your name if you want it there.

## Supported versions

Only the latest release gets security fixes.

| Version | Fixes |
|---|---|
| 1.0.x | Yes |

## What it runs, and what it keeps

| Part | Runs | Keeps |
|---|---|---|
| The app (`app/index.html`) | In the caller's browser | Leads, calls, the do-not-call list and settings, in that browser's `localStorage`. Nothing is sent to any server. |
| The service worker (`app/sw.js`) | In the caller's browser | A copy of the app and its fonts, for offline use. It never stores the caller's data. |
| A self-hosted copy | Static files on any web server | Nothing: the server never sees the leads. |
| The [demo](https://ahmedbebars.github.io/callback-desk/) | The latest release, as static files on GitHub Pages | Nothing on GitHub's side: what a visitor adds stays in their own browser. |

The only outside requests are for the fonts, from Google Fonts. Calls open in the Dialpad app, on
dialpad.com, or in the phone's dialer, with the number in the link; the WhatsApp report opens
`wa.me` with the report's text.

## How the app treats data

- Everything the app shows is escaped before it goes into the page.
- A restored backup is untrusted: each lead is rebuilt from known fields, unknown outcomes are
  dropped, ids that could break the page are replaced, and the do-not-call entries are checked
  before anything is merged.
- Anyone who can use the browser can read the data. On a shared computer, use a browser
  profile of your own, and keep backup files somewhere private: they contain the leads.

## Known limits, being worked on

These are on the [roadmap](ROADMAP.md#v11-hardening-and-import) for 1.1:

- CSV exports do not yet neutralise cells that start with `=`, `+`, `-` or `@`, which a
  spreadsheet can run as formulas. Only open exports of lead lists you trust.
- There is no Content Security Policy in the self-hosting example yet.

## Not covered here

The calling rules are not a security matter: report a wrong rule as a normal issue, with its source
([CONTRIBUTING.md](CONTRIBUTING.md#changing-a-calling-rule)).
