# Actual verification — reconstructed release
- Node built-in unit tests: 41/41 passed (validation, overlap, date bounds, safe escaped UTF-8 calendar serialization).
- Production build and Node syntax check passed.
- Chromium 158 headless: 40/40 actual browser assertions passed, including CRUD, sample data, edit/removal confirmation, local persistence, imported and downloaded JSON backup, malformed import rejection, cross-tab updates, UTC dated .ics bytes (16 individual events), sampled A4 PDF bytes, service worker cold offline reload and persisted offline write, 320/390/768 viewports without horizontal overflow, focus and Escape support, labeled modal inputs, no page errors or foreign network requests.
- Actual screenshots: empty desktop, populated desktop, 390 and 768 mobile layouts, entry editor; screenshots in this folder are from the tested build using fictional data.
- The browser-level test was run against the static production build on local HTTP, Chromium executable from an independently installed normal package. No production deploy, physical device, Safari/Firefox, screen reader, or external calendar-app import has been verified.
