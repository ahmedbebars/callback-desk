# Roadmap

Where Callback Desk is going, in the order it is planned. Each version has a [milestone](https://github.com/ahmedbebars/callback-desk/milestones) with its issues; comments and ideas are welcome on them.

| Version | What it brings | Status |
|---|---|---|
| [1.0](#v10-released) | The calling desk on one device | ✅ Released |
| [1.1](#v11-hardening-and-import) | Lead import from a file, security hardening, a demo | 🚧 In progress |
| [2.0](#v20-team-edition) | A username and password for each caller; the manager sees everything | 📐 Designed |
| [3.0](#v30-dialpad-integration) | Calls through Dialpad that log themselves | 🔭 Later |

## v1.0: released

Everything a single caller needs, on their own phone or computer, with nothing to install on a server:

- Today's due leads, with each owner's local time and whether their state allows a call now
- The federal calling window and the rules of 20 states: hours, Sundays, holidays, 24-hour limits, split time zones
- A do-not-call list that survives deleting and re-adding a lead; duplicate numbers caught in any format
- Calls through the Dialpad app, a dialpad.com link or the phone app; outcomes in one tap, with undo
- Scripts, qualifying questions and a handoff summary; training with objection drills and a glossary
- Shift targets and an end-of-shift report for WhatsApp; stats by the lead's local hour
- Backup and merge-restore; CSV export; English and Arabic; installable and offline

See the [changelog](CHANGELOG.md) for the details.

## v1.1: hardening and import

Milestone: [v1.1](https://github.com/ahmedbebars/callback-desk/milestone/1)

- **Import leads from a CSV file**, with a preview that shows which column is the name, the phone and the address, and how many rows are duplicates or on the do-not-call list, before anything is added.
- **Safe CSV exports.** A cell that starts with `=`, `+`, `-` or `@` can run as a formula when the file is opened in Excel. Exports will neutralise them, without spoiling phone numbers written as `+1 ...`.
- **A Content Security Policy** for self-hosted copies: the inline script and styles allowed by their hashes, everything else blocked, and the header in the [nginx example](docs/self-hosting.md).
- ✅ **A demo on GitHub Pages**, with the example leads, to try the app without installing anything: [ahmedbebars.github.io/callback-desk](https://ahmedbebars.github.io/callback-desk/). Each release publishes it again.
- **Calling rules, every quarter.** The state laws are checked again each quarter (next: January 2027), and the date shown in the app is updated.

## v2.0: team edition

Milestone: [v2.0](https://github.com/ahmedbebars/callback-desk/milestone/2)

Today each device keeps its own list. The team edition moves the data to a server the company owns, so a team works as one:

- **Accounts.** A username and password for each caller, and a manager role. The first manager is created on the server from the command line, so no password is ever sent in a message. Passwords are hashed with Argon2id; sign-in is rate-limited.
- **One list for the team.** Leads, calls and the do-not-call list live on the server (SQLite), and every device keeps in step. A number marked do-not-call by one caller is blocked for all, and the 24-hour limit counts every caller's calls.
- **The manager sees everything.** Every caller's calls, shifts and reports, leads assigned to callers, and a log of who changed what.
- **Moving in.** Each device's backup file imports into the server with the same merge rules as today.
- **Same app, same rules.** The calling rules move into a shared module that both the server and the app run, tested against the current engine hour by hour over two years.

Before the work starts, three questions need an answer from the teams that will use it: whether leads are assigned to callers or shared in one list, whether only US numbers are accepted, and which Dialpad plan the company has (for v3.0).

## v3.0: Dialpad integration

Milestone: [v3.0](https://github.com/ahmedbebars/callback-desk/milestone/3)

Built on the team edition's server, with [Dialpad's API](https://developers.dialpad.com/):

- **Call from the app through Dialpad**, with the calling rules checked by the server at the moment of the call.
- **Calls that log themselves**, from Dialpad's signed call events: when the call was answered, how long it lasted, and the recording link where the plan includes recordings. The caller only adds the outcome.
- **Contacts in step**: the leads appear as contacts in Dialpad.
- **Sign in with Dialpad**, as an option next to the username and password.

This needs an API key, which only a Dialpad company admin can create, on a plan that includes API access.

## Always

- Keep the calling rules current, and add states when their laws change.
- Every new text in both English and Arabic.
- Every view checked at phone and desktop widths, in both languages and both themes, on every change ([layout sweep](tests/layout_sweep.mjs)).
