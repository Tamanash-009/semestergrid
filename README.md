# SemesterGrid / Weekly planner

**[Open the live app](https://semestergrid.vercel.app/)** · [Verified QA](docs/QA.md)

A lightweight timetable that helps students see actual time conflicts before they become missed classes. No account, database, subscription, AI API or data collection. This is a newly reconstructed source release rather than a byte-identical restoration of the earlier temporary build.

## App preview

![Actual weekly view with sample classes and a detected conflict](docs/weekly-desktop.png)

| Mobile timetable | Class editor |
| --- | --- |
| ![Phone-width timetable](docs/weekly-390.png) | ![Phone-width class editor](docs/entry-mobile.png) |

[Actual QA results](docs/QA.md) · [Sample printable PDF](docs/sample-print.pdf)

## Who it is for and why it matters

**Students, tutors and campus organizers** with recurring weekly classes, labs and study commitments can use SemesterGrid to catch time collisions before they become missed sessions. View a complete week or filter one day, identify exactly which entries overlap, then share an A4 printout or import a dated calendar export manually.

Unlike a generic calendar list, the planner checks real overlap pairs rather than treating adjacent classes as conflicts. No calendar account or server sync is required.

## A simple workflow

1. Add a recurring class, lab or personal block with a day, start/end time and optional room.
2. Review all seven days, day filters and true overlap pairs. Adjacent entries are not conflicts, and scheduled minutes intentionally include overlapping time.
3. Export one to sixteen explicitly dated weeks as individual UTC iCalendar events (timezone: Asia/Kolkata, UTC+05:30), or print an A4 weekly timetable.
4. Download a JSON backup before switching browser or clearing site data. Restore validates every entry before replacing the local timetable; the confirmation is explicit.

Data is kept only in this browser's local storage. The offline app shell uses a service worker; first access requires a network. No calendar account is connected or imported automatically. Only a manual import into your calendar is needed. The planner is for a single recurring weekly schedule, not rotating A/B weeks or attendance management. Midnight-crossing sessions must be split.

## Run locally

Requirements: Node.js 20+, Python 3 (development server).

```sh
npm test
npm run build
npm run serve
```

Open http://localhost:8011. This is a static zero-runtime-dependency app. Static host output: `dist/`; Vercel deployment serves a restricted CSP and no server-side endpoints. Install on compatible browsers through the standard PWA control if available.

For browser checks, install Playwright Python and a compatible Chromium binary separately. Run `python tests/browser.py` with the server active. The suite tests core workflows rather than simulated UI. See the QA record for which checks were actually completed. No physical device or calendar-app import is claimed.

## Architecture

```mermaid
flowchart TD
    A[Class or validated backup] --> B[app.js DOM and state controls]
    B --> C[model.js validation and conflict pairs]
    C --> D[Weekly view and day filters]
    B --> E[Browser local storage]
    C --> F[Dated UTC iCalendar export]
    D --> G[Browser print]
    H[build.mjs static dist] --> I[Service worker offline shell]
    I --> B
```

The HTML and CSS define the UI, `public/app.js` manages browser events and state, and `public/model.js` provides the validation, overlap detection and ICS serialization logic. The manifest and service worker support an installable, cached static app.

## Security and privacy

- Render class and backup text via DOM text nodes, never markup.
- Validate time, ID, day, entry size, duplicates and allowed types on import.
- Protect existing unreadable data; require explicit valid backup restore.
- Observe cross-tab changes and reject stale writes.
- No third-party requests, analytics, auth, tokens or remote processing.
- ICS escapes line breaks, punctuation and UTF-8 folds to prevent event injection.
- Sample data is fictional, and export/backup is initiated manually.

Browser-local storage does not encrypt data. Do not store personal details you would not want available to anyone with access to the same browser profile.

## Design

The interface uses paper-like warm ivory, a restrained green typographic palette and type-colored calendar cards. The actual overlap explanation accompanies colored borders, and keyboard-operable native dialogs, explicit labels and reduced-motion support are built in. The app overview, splash treatment, installable manifest, loading state, empty state and error handling are all part of the implementation.


## Release verification

Public production demo: https://semestergrid.vercel.app/. Signed-out 390px Chromium smoke verified the fictional 7-class schedule, one overlap, actual seven-event dated UTC ICS download, no horizontal overflow and no JavaScript page errors. All nine deployed static assets matched the locally verified build byte-for-byte. Cold offline reload and offline writes were verified locally; hosted offline, real calendar import and physical phone installation have not been verified.
