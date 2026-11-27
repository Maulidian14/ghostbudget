# 👻 GhostBudget

**A personal budget tracker with a haunted-mansion theme — built for Kiroween 2026, Costume Contest category.**

Your money lives in a haunted mansion. Every forgotten subscription is a
ghost draining the house. Every spending category is a room that can be
calm, stirring, or possessed. GhostBudget helps you find the ghosts,
exorcise them, and keep the mansion calm — with honest numbers underneath
all the spooky fun.

No account. No sign-up. No cloud. No tracking. Your data never leaves
your device, and the app works fully offline after the first visit.

## Features

### 🏠 Overview
- Current balance, this month's income, and this month's expenses at a glance.
- Hand-rolled SVG donut chart of this month's spending by category.
- Hand-rolled SVG bar chart of spending over the last 6 months.
- Your 5 most recent transactions.

### 📜 Transactions
- Add income or expenses with category, date, and note.
- Filter by type (income / expense), category, or search your notes.
- Delete a transaction with one click.
- **Export** all data as JSON or transactions as CSV; **import** a JSON
  backup (invalid files are rejected without touching your data).

### 👻 Ghosts (recurring subscriptions)
- Every subscription is a ghost: name, cost, monthly/yearly period, next
  charge date, and days until it charges.
- Ghosts charging within 7 days are highlighted as "stirring".
- **Exorcise** a ghost to cancel it — the app shows exactly how much
  money you save per year (monthly cost × 12, yearly cost as-is).
- Banished ghosts wait in the crypt and can be **Resurrected** with
  their original details intact.
- Total monthly and yearly cost of all active ghosts, always visible.

### 🏚️ Mansion (budgets)
- Each of the 8 categories is a room of the mansion with a monthly
  budget limit and a progress bar:
  - **Calm** — under 70% of budget
  - **Stirring** — 70–100% of budget
  - **Possessed** — over 100% (overspend amount shown)
- Rooms without a limit are "unwarded" — spending is still tracked.

### The 8 rooms

| Category | Room |
|---|---|
| Housing | Master Bedroom |
| Food | Kitchen |
| Transport | Carriage House |
| Entertainment | Ballroom |
| Bills | Dungeon |
| Health | Apothecary |
| Shopping | Attic |
| Other | Cellar |

### More
- **Currency selector:** USD, IDR, EUR, GBP (display only — stored
  amounts are never converted).
- **Summon demo data:** one click fills the app with a realistic demo
  dataset so every tab and chart has something to show.
- **Banish all data:** wipe everything and start over (with confirmation).
- **PWA:** installable, works fully offline via a service worker.
- **Zero network loads at runtime:** no CDN, no webfonts, no analytics.

## Screenshots

> Screenshots will be added here once the app is running in a browser.

![Overview tab](screenshots/overview.png)
![Ghosts tab](screenshots/ghosts.png)
![Mansion tab](screenshots/mansion.png)

## How to run

No build step, no install step, no dependencies. Any static file server
works:

```bash
cd ghostbudget
python3 -m http.server 8000
```

Then open <http://localhost:8000> in any modern browser.

(Opening `index.html` directly from disk works for viewing, but ES
modules and the service worker need `http(s)://`, so use a server.)

## How to deploy (GitHub Pages)

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**,
   branch `main`, folder `/ (root)`.
4. Save — the app is live at `https://maulidian14.github.io/ghostbudget/`.

There is nothing to build, so no build command or output directory is
needed. The `.kiro` directory is committed on purpose (see below).

## Tests

```bash
npm test
```

This runs Node's built-in test runner (`node --test tests/app.test.mjs`) over the
pure logic in `js/logic.js`. The suite covers totals, ghost math
(next-charge dates, yearly savings), budget status boundaries, currency
formatting, and CSV round-trips — including property-based checks such
as "totals never go negative", "exorcising never loses money math", and
"a CSV export re-imported yields the same rows".

## How Kiro was used

GhostBudget was built with **spec-driven development in Kiro**:

- **Specs** (`.kiro/specs/ghostbudget/`) — `requirements.md` (EARS user
  stories with acceptance criteria for all four tabs, ghosts, budgets,
  persistence, export/import, PWA, and currency), `design.md`
  (architecture, data model, state flow, error handling, testing
  strategy), and `tasks.md` (build waves, all complete).
- **Steering** (`.kiro/steering/`) — `product.md` (vision and tone:
  "spooky but readable, never scary at the cost of clarity"),
  `tech.md` (zero dependencies, ES modules, `localStorage` key
  `ghostbudget.v1`, hand-rolled SVG, system fonts only, `node:test`),
  and `structure.md` (file tree and where new code goes).
- **Hooks** (`.kiro/hooks/run-tests-on-save.json`) — runs `npm test`
  after every JS file save, and asks for confirmation to run the full
  suite before a session stops.
- **Custom agent** (`.kiro/agents/budget-exorcist.md`) — the
  Budget Exorcist, a read-only agent that finds wasteful recurring
  spending, proposes exorcisms with exact yearly-savings math, and
  never deletes anything without confirmation.
- **MCP** (`.kiro/settings/mcp.json`) — a filesystem MCP server scoped
  to this project so Kiro works directly on the real files.

The full story is in [`WRITEUP.md`](WRITEUP.md).

## Project structure

```
ghostbudget/
├── index.html               App shell (4 tabs)
├── styles.css               Mansion theme
├── manifest.webmanifest     PWA metadata
├── sw.js                    Offline service worker
├── js/
│   ├── logic.js             Pure money math (tested, no DOM)
│   ├── store.js             localStorage persistence + import validation
│   ├── charts.js            Hand-rolled SVG donut + bar charts
│   ├── seed.js              Demo dataset
│   └── app.js               DOM wiring
├── tests/logic.test.js      node:test suite
└── .kiro/                   Specs, steering, hooks, agent, MCP
```

## License

MIT — see [LICENSE](LICENSE). Copyright © 2026 Maulidian Arif Rofiat.

*Built for Kiroween 2026 — Costume Contest.*
