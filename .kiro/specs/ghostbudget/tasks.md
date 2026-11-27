# GhostBudget — Tasks

> All tasks are marked `[x]` — the app was built in these waves and each
> wave was verified before the next began. This file is the record of
> what was done, in the order it was done, so the work can be audited
> against `requirements.md` and `design.md`.

## Wave 1 — Project skeleton & Kiro setup

- [x] Create project directory `~/workspace/kiroween/ghostbudget/` with
      `index.html`, `styles.css`, `js/`, `tests/`, `package.json`
      (`"test": "node --test tests/"`, zero dependencies)
- [x] Write `.kiro/specs/ghostbudget/requirements.md` (EARS user stories,
      REQ-OV/TX/GH/MN/CT/PS/EI/PW/CU/NF)
- [x] Write `.kiro/specs/ghostbudget/design.md` (architecture, data
      model, state flow, error handling, testing strategy)
- [x] Write `.kiro/steering/product.md`, `tech.md`, `structure.md`
- [x] Write `.kiro/hooks/run-tests-on-save.json` (PostFileSave +
      Stop hooks) and validate the JSON parses
- [x] Write `.kiro/agents/budget-exorcist.md` (custom agent)
- [x] Write `.kiro/settings/mcp.json` (filesystem MCP server, exact
      project path)
- [x] Add `LICENSE` (MIT, 2026 Maulidian Arif Rofiat) and `.gitignore`
      (`.kiro` intentionally NOT ignored)

## Wave 2 — Pure logic (`js/logic.js`) + tests

- [x] Implement category table: 8 categories with ids, labels, room
      names (REQ-CT-01)
- [x] Implement totals: `balance`, `monthTotals`, empty-state zeros
      (REQ-OV-01, REQ-NF-02)
- [x] Implement ghost math: `nextChargeAfter`, `daysUntil`,
      `yearlyCost`, `yearlySavings`, `recurringMonthlyTotal`
      (REQ-GH-04, REQ-GH-05, REQ-GH-06, REQ-GH-08)
- [x] Implement budget status: calm < 70%, stirring 70–100%,
      possessed > 100%, unwarded when no limit (REQ-MN-02, REQ-MN-04)
- [x] Implement currency formatting via `Intl.NumberFormat` for
      USD/IDR/EUR/GBP, IDR with zero decimals (REQ-CU-02, REQ-CU-04)
- [x] Implement CSV serialisation with proper quoting + parser for
      round-trip tests (REQ-TX-09, REQ-EI-02)
- [x] Write `tests/logic.test.js` with `node:test`: totals, ghost math,
      budget boundaries, currency formatting, CSV round-trip
- [x] Add property-based checks (fixed-seed generators): totals never
      negative, exorcise math is exact, CSV round-trip is lossless,
      budget status is total, ghost dates never go backwards
- [x] Run `npm test` — all green before any DOM code was written

## Wave 3 — Persistence & seed data

- [x] Implement `js/store.js`: `load` / `save` on `localStorage` key
      `ghostbudget.v1`, schema version 1 (REQ-PS-01, REQ-PS-02)
- [x] Implement corrupt-data recovery: invalid JSON → empty state +
      console warning, never a crash (REQ-PS-03)
- [x] Implement graceful degradation when `localStorage` is
      unavailable or full: in-memory session + one-time notice
- [x] Implement import validation in `store.js`: shape check, unknown
      categories mapped to `other`, invalid file rejected with current
      data untouched (REQ-TX-10, REQ-TX-11)
- [x] Implement `js/seed.js`: realistic demo dataset — transactions
      across several months and categories, several ghosts, budgets for
      the main rooms (REQ-PS-04)
- [x] Wire "Summon demo data" and "Banish all data" (with confirmation)
      (REQ-PS-04, REQ-PS-05)

## Wave 4 — Charts (`js/charts.js`)

- [x] Implement hand-rolled SVG donut: category shares of this month's
      expenses, centre total, empty state when no expenses
      (REQ-OV-02, REQ-OV-03)
- [x] Implement hand-rolled SVG bar chart: last 6 months of spending,
      current month highlighted, baseline bars for empty months
      (REQ-OV-04)
- [x] Add chart unit tests: donut segments sum to 100%, bar heights
      proportional with max bar at full height

## Wave 5 — UI: Overview & Transactions tabs

- [x] Build `index.html` shell: header, currency selector, 4 tabs
      (`aria-selected`, keyboard operable), tab containers (REQ-NF-04)
- [x] Build `styles.css`: dark mansion theme, readable contrast first,
      calm / stirring / possessed room styles (REQ-NF-03)
- [x] Implement Overview tab render: balance, month income/expenses,
      donut, 6-month bars, 5 most recent transactions (REQ-OV-01–06)
- [x] Implement Transactions tab: add form with inline validation
      (REQ-TX-01, REQ-TX-02), newest-first list (REQ-TX-04)
- [x] Implement transaction filters: type, category, note search
      (REQ-TX-05, REQ-TX-06)
- [x] Implement delete transaction with immediate re-render + persist
      (REQ-TX-07)
- [x] Implement Export JSON, Export CSV (Blob download), Import JSON
      (REQ-TX-08–10, REQ-EI-01)
- [x] Implement currency selector: re-render all amounts, persist
      choice, no conversion of stored amounts (REQ-CU-01–03)

## Wave 6 — UI: Ghosts & Mansion tabs

- [x] Implement Ghosts tab: ghost cards (name, cost, period, next
      charge, days until), "stirring" highlight within 7 days
      (REQ-GH-01, REQ-GH-02)
- [x] Implement add-subscription form with validation (REQ-GH-03)
- [x] Implement "Exorcise": move to banished list, show yearly savings
      (REQ-GH-04, REQ-GH-05)
- [x] Implement recurring totals: monthly total + yearly equivalent
      (REQ-GH-06)
- [x] Implement banished list with "Resurrect" (REQ-GH-07)
- [x] Implement ghost-free empty state (REQ-GH-09)
- [x] Implement Mansion tab: 8 rooms with budget limit, spent this
      month, progress bar, calm / stirring / possessed status, overspend
      amount (REQ-MN-01–02, REQ-MN-05)
- [x] Implement budget limit editing with immediate re-render
      (REQ-MN-03, REQ-MN-06)

## Wave 7 — PWA / offline

- [x] Write `manifest.webmanifest` (name, icons, theme colour,
      `display: standalone`) (REQ-PW-01)
- [x] Write `sw.js`: cache-first app-shell service worker (REQ-PW-02)
- [x] Register the service worker from `app.js` with a silent failure
      path (app still works without it)
- [x] Verify zero runtime network requests: no CDN, no webfonts, no
      analytics, no external images (REQ-PW-04)
- [x] Verify full offline use: add/edit/delete/view all work with no
      network after first load (REQ-PW-03)

## Wave 8 — Docs, verification & submission

- [x] Write `README.md` (features, run, deploy, Kiro usage, tests,
      MIT license, Costume Contest, Kiroween 2026)
- [x] Write `WRITEUP.md` ("How Kiro was used", Devpost)
- [x] Write `DEVPOST-DRAFT.md` (title, tagline, description, category,
      bonus prizes, Kiro writeup)
- [x] Run `npm test` one final time — full suite green
- [x] Verify all JSON files parse (`node -e` / `python -m json.tool`)
- [x] Verify the app loads from a plain static server
      (`python3 -m http.server`) and works offline after first load
- [x] Final review of every requirement ID against the built app;
      no open requirement IDs remain
