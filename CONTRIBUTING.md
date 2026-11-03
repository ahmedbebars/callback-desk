# Contributing

Thanks for helping. Reports from people who use Callback Desk on real shifts are the most valuable contribution, and so are corrections to the calling rules.

## Reporting a bug

Open an issue with the bug report template and say:

- what you did, what you expected, and what happened instead
- the device, the browser and the app's language
- the lead's state and time zone, if the problem is about calling hours

Never paste real leads' names or phone numbers into an issue. Use made-up ones, such as numbers in the 555-01xx range.

A security problem goes in a private report instead: see [SECURITY.md](SECURITY.md).

## Changing a calling rule

A rule changes only with a source. In the issue or pull request, give the state, the rule (hours, days, holidays, limit), and a link to the statute or regulation, ideally with the section. In a pull request:

1. Change the state's line in `RULES` in `app/index.html`, with the citation as its comment.
2. Add a test in `tests/engine.test.mjs` with a real date on each side of the change.
3. Update the table in [docs/calling-rules.md](docs/calling-rules.md) and the date the rules were checked.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Keep the app one HTML file with no build step and no packages. It must keep working opened from a plain static server.
3. Every text the app shows goes into both languages, in `I18.en` and `I18.ar`. Arabic is right to left: check your change in Arabic.
4. Run the checks. They need Node 22 or newer, and the sweep needs Chrome, Chromium or Edge:
   ```bash
   npm test
   npm run lint
   npm run sweep
   ```
   The sweep opens every view at phone, tablet and desktop widths, in English and Arabic, light and dark, and lists what a person would notice: the page scrolling sideways, content wider than its card, buttons on top of each other, console errors. To look at one case:
   ```bash
   VIEWS=lead WIDTHS=390 LANGS=ar THEMES=dark node tests/layout_sweep.mjs
   ```
5. If the change shows in the README pictures, run `npm run screenshots` and commit the new ones.
6. Add a line to `CHANGELOG.md` under *Unreleased*.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `test:`, `ci:`, `chore:`), in the imperative: `fix: keep the house number first in Arabic addresses`.

## Releases

1. Move the *Unreleased* entries in `CHANGELOG.md` under the new version and date, and update `version` in `package.json`.
2. Bump `VERSION` in `app/sw.js`, so installed apps drop their old cache.
3. Tag `vX.Y.Z` on `main` and publish a GitHub release with the changelog's entries.
