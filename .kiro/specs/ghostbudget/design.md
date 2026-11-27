# GhostBudget — Design

## Overview

GhostBudget is a zero-dependency static web app. Vanilla HTML, CSS, and
JavaScript (ES modules). No build step, no framework, no bundler, no
network requests at runtime. All data lives in the browser in
`localStorage` under the key `ghostbudget.v1`. Charts are hand-rolled SVG.
Offline support comes from a small service worker plus a Web App Manifest.

The design follows one rule: **all money math lives in pure functions
that can be tested without a DOM**. The DOM layer only renders state and
forwards user intent to those functions.

## Architecture

```
index.html            App shell: 4 tabs, forms, containers. Loads js/app.js.
styles.css            Mansion theme: dark palette, room/ghost motifs.
manifest.webmanifest  PWA metadata (name, icons, theme colour, standalone).
sw.js                 Service worker: cache-first app shell for offline use.
js/
  logic.js            Pure functions only. No DOM, no localStorage, no Date.now().
  store.js            Persistence: load/save state, schema versioning, import validation.
  charts.js           Hand-rolled SVG: donut (spending by category), bars (6 months).
  seed.js             Demo dataset ("Summon demo data").
  app.js              DOM wiring: tab switching, forms, rendering, event handlers.
tests/
  logic.test.js       node:test suite over js/logic.js (+ store validation helpers).
package.json          Only scripts: "test": "node --test tests/". No dependencies.
```

### Module responsibilities

| Module | Owns | Must never |
|---|---|---|
| `logic.js` | Totals, monthly rollups, category shares, ghost math (next charge, days until, yearly savings), budget status (calm / stirring / possessed), CSV serialisation, currency formatting | Touch the DOM, `localStorage`, or the clock |
| `store.js` | Load/save, migration by schema version, corrupt-data recovery, import validation | Render anything |
| `charts.js` | Pure SVG string builders from numbers (donut arcs, bar heights) | Read or mutate app state |
| `seed.js` | One demo dataset covering all tabs | Be imported by `logic.js` |
| `app.js` | Event listeners, tab switching, form handling, calling `render()` | Do money math inline (delegate to `logic.js`) |

State flows in one direction:

```
user event → app.js handler → logic.js (pure transform) → new state
        → store.js save → render() → DOM + charts.js SVG
```

There is no two-way binding and no framework reactivity. Every mutation
re-renders the active tab from the current state, which keeps the UI and
the stored data in agreement by construction.

## Data model

All state is one plain JSON object, schema version `1`:

```js
{
  "version": 1,
  "currency": "USD",               // "USD" | "IDR" | "EUR" | "GBP"
  "transactions": [ Transaction ],
  "subscriptions": [ Subscription ],
  "budgets": { "<categoryId>": number }   // monthly limit per category
}
```

### Transaction

```js
{
  "id": "tx_…",                    // unique id, generated at creation
  "type": "income" | "expense",
  "amount": 125000,                // number, > 0, stored currency-agnostic
  "category": "food",              // one of the 8 category ids
  "date": "2026-11-27",            // ISO date string (yyyy-mm-dd)
  "note": "Weekly groceries"       // optional free text, may be ""
}
```

### Subscription ("ghost")

```js
{
  "id": "gh_…",
  "name": "Moonlight Streaming",
  "cost": 12.99,                   // > 0, per billing period
  "period": "monthly" | "yearly",
  "nextCharge": "2026-12-03",      // ISO date of the next charge
  "active": true                   // false = banished; kept for "Resurrect"
}
```

Banished ghosts are **not deleted** — they are kept with `active: false`
so they can be resurrected with their original cost, period, and next
charge date intact.

### Budget

Budgets are a flat map from category id to a monthly limit. A category
absent from the map has no limit ("unwarded").

### Categories (the 8 mansion rooms)

| id | Label | Room |
|---|---|---|
| `housing` | Housing | Master Bedroom |
| `food` | Food | Kitchen |
| `transport` | Transport | Carriage House |
| `entertainment` | Entertainment | Ballroom |
| `bills` | Bills | Dungeon |
| `health` | Health | Apothecary |
| `shopping` | Shopping | Attic |
| `other` | Other | Cellar |

Category ids are stable strings; display labels and room names are a
presentation concern and live in one lookup table in `logic.js`.

## Key logic

### Totals

- `balance(state)` = Σ income − Σ expenses (all time).
- `monthTotals(state, yyyyMM)` = `{ income, expenses }` for that month.
- Amounts are summed in integer minor units where the currency has them
  only at display time; internally plain numbers are used and rounding
  happens once, at formatting, so displayed totals always equal the sum
  of displayed rows (no "off by one cent" drift).

### Ghost math

- `nextChargeAfter(date, period)`: monthly adds one calendar month,
  yearly adds one calendar year, clamping the day to the end of the month
  (e.g. 31 Jan monthly → 28 Feb).
- `daysUntil(date, today)`: whole days from `today` to the charge date;
  a charge date in the past is advanced forward by its period until it
  lies in the future, so the value is never negative.
- `yearlyCost(sub)`: monthly → `cost × 12`; yearly → `cost`.
- `yearlySavings(sub)`: identical to `yearlyCost` — exorcising a ghost
  saves exactly what it would have cost in a year. This is the number
  shown on the "Exorcise" confirmation and in the banished list.
- `recurringMonthlyTotal(state)`: Σ monthly ghosts' cost + Σ yearly
  ghosts' cost ÷ 12.

### Budget status

For a category with limit `L` and this-month spending `S`:

- `S / L < 0.70` → **calm**
- `0.70 ≤ S / L ≤ 1.00` → **stirring**
- `S / L > 1.00` → **possessed**; overspend shown as `S − L`
- No limit set → **unwarded** (no status colour, spending still shown)

### Charts (hand-rolled SVG)

- **Donut**: each category's share of this month's expenses becomes an
  arc segment via `stroke-dasharray` on circles; the centre shows the
  month's total. A category with zero spending gets no segment.
- **Bars**: six bars, one per month, heights scaled to the largest month;
  the current month is highlighted. Months with no spending render as a
  minimal baseline bar, never as a missing bar, so the axis stays honest.
- Both builders are pure functions of numbers → SVG strings, so they are
  unit-testable without a browser.

### Currency formatting

`formatMoney(amount, currency)` uses `Intl.NumberFormat` with the
currency code and the matching locale (`en-US` for USD, `id-ID` for IDR,
`de-DE` for EUR, `en-GB` for GBP). IDR renders with zero fraction digits.
Stored amounts are never converted — currency only changes display.

## State flow

1. **Boot**: `app.js` calls `store.load()`. Valid state is restored;
   missing/corrupt state yields an empty state (with a console warning,
   never a crash). First run shows the empty state plus the
   "Summon demo data" call to action.
2. **Mutation**: a handler builds the new state through a `logic.js`
   function, `store.save(state)` writes it synchronously, then the
   active tab re-renders.
3. **Tab switch**: only the active tab's container is rendered; tab
   buttons use `aria-selected` and roving keyboard focus.
4. **Export**: `logic.js` serialises state to JSON / CSV strings;
   `app.js` triggers a `Blob` download. No server involved.
5. **Import**: file text is parsed and validated by `store.js`
   (`validateImport`); on failure the current state is untouched and an
   error is shown; on success the state is replaced wholesale and saved.

## Error handling

| Situation | Behaviour |
|---|---|
| Corrupt `localStorage` JSON | Discard it, start empty, log a warning. Never crash. |
| `localStorage` unavailable / full (private mode, quota) | Keep working in memory for the session; show a one-time notice that data will not persist. |
| Invalid transaction form input | Inline error next to the field; nothing is saved. |
| Invalid import file | Reject, show the reason, keep current data. |
| Unknown category in import | Map to `other`, import the rest. |
| Service worker registration fails | App still works online; offline support is degraded, not fatal. |
| Amount with more than 2 decimals | Round to 2 decimals on save (0 for IDR). |

## Testing strategy

Tests use Node's built-in runner: `node --test tests/`. No test
framework dependency. Tests import `js/logic.js` (and the pure
validation helpers of `store.js`) directly — no DOM, no browser, no
jsdom.

Coverage targets:

- **Totals**: balance, monthly income/expenses, empty-state zeros.
- **Property-based checks** (hand-rolled generators with fixed seeds,
  since there is no property-testing dependency):
  - *Totals never negative where they cannot be*: for any list of
    expenses, monthly expense totals are ≥ 0; balance can be negative
    only when expenses exceed income.
  - *Exorcise never loses money math*: for any ghost, `yearlySavings`
    equals `yearlyCost`, is > 0, and the recurring total after
    exorcising is exactly the old total minus that ghost's contribution.
  - *CSV round-trip*: for any generated transaction list, serialising
    to CSV and parsing it back yields the same rows (dates, types,
    categories, amounts, notes — including notes with commas and quotes).
  - *Budget status is total*: for any (spent, limit) pair with
    limit > 0, the status is exactly one of calm / stirring / possessed,
    and the boundary values 70% and 100% map to stirring.
  - *Ghost dates never go backwards*: advancing a charge date always
    yields a date strictly after the input date.
- **Charts**: donut segments sum to 100% (± floating-point epsilon);
  bar heights are proportional to values and the max bar is full height.
- **Currency**: USD/IDR/EUR/GBP formatting includes the right symbol;
  IDR has no decimals.

The Kiro hook in `.kiro/hooks/run-tests-on-save.json` runs `npm test`
after every JS file save and asks for confirmation to run the full suite
before a session stops, so a regression is caught at the moment it is
introduced, not at demo time.
