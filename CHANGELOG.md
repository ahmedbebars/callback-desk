# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Preview and map CSV lead columns in Leads before importing, with duplicate, do-not-call and skipped counts.
- **A demo on GitHub Pages**: [ahmedbebars.github.io/callback-desk](https://ahmedbebars.github.io/callback-desk/),
  the latest release with its example leads. Each release publishes it again (`.github/workflows/pages.yml`).

## [1.0.0] - 2026-11-03

The first public release.

### Added
- **Today**: the leads due now, open-to-call first, each with the owner's local time and
  whether their state allows a call now, and if not, when it opens.
- **Calling rules**: the federal 8:00 to 21:00 window everywhere, plus the hours, Sunday and
  holiday bans and 24-hour call limits of 20 states ([docs/calling-rules.md](docs/calling-rules.md)).
  States split between two time zones are checked in both until the caller picks one.
  Mississippi's hours are kept in Central Standard Time all year, as its law says.
- **Do-not-call list**: a number marked do-not-call stays blocked when its lead is deleted or
  pasted in again, in any format. Allowing calls again takes a second tap.
- **Duplicate numbers** are caught when adding or pasting, however they are written.
- **Leads**: add one or paste a list; the owner's state is read from the address; search,
  filters, CSV export of the leads and of the call log.
- **Calling** through the Dialpad app (the default), a dialpad.com link, or the phone app,
  chosen per device. Outcomes in one tap, with undo, and the next call set from the outcome.
- **Scripts**: voicemail, opening and objection answers filled in with the caller's and the
  lead's details; four qualifying questions and a handoff summary.
- **Training**: the call in six steps, timed objection drills that track the weakest answers,
  and a glossary.
- **Shift**: targets per shift, progress meters, and an end-of-shift report to copy or send on
  WhatsApp. A shift ends after six hours without calls.
- **Stats**: calls, contact rate, the best hour by the lead's local time, calls per day and outcomes.
- **Backup and restore**: one JSON file; restoring merges and never deletes; a reminder when
  the last backup is over a week old.
- English and Arabic (right to left), light and dark, installable as an app and usable offline.
- Tests of the logic in Node, a layout sweep of every view in a real browser, ESLint, CodeQL.

### Fixed
- In Arabic, an address that starts with a house number showed the number at the end.
- The **Send on WhatsApp** button showed in the browser's link blue instead of the app's colours.

[Unreleased]: https://github.com/ahmedbebars/callback-desk/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/ahmedbebars/callback-desk/releases/tag/v1.0.0
