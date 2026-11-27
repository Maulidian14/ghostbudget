# GhostBudget — Requirements

> Spec for the GhostBudget app, Kiroween 2026 (Costume Contest category).
> GhostBudget is a personal budget tracker dressed as a haunted mansion:
> every dollar is accounted for, every forgotten subscription is a ghost
> haunting the house, and every over-budget category is a possessed room.
> Written in EARS style: **WHEN** *<trigger>* **THE SYSTEM SHALL** *<response>*.

## Glossary

- **Transaction** — one money movement: income or expense, with an amount,
  a category, a date, and an optional note.
- **Ghost** — a recurring subscription (e.g. a streaming service) that
  charges on a monthly or yearly cycle.
- **Exorcise** — cancel a ghost. The app shows exactly how much money the
  exorcism saves per year.
- **Room** — a monthly budget for one category, visualised as a room of the
  haunted mansion.
- **State** — everything the user entered, persisted in `localStorage`
  under the key `ghostbudget.v1`.

## 1. Overview tab

### User story
As a user opening GhostBudget, I want to see my financial position at a
glance, so I know whether the mansion is calm or haunted this month.

### Acceptance criteria

- **REQ-OV-01** — WHEN the Overview tab is active, THE SYSTEM SHALL
  display the current balance (total income minus total expenses, all time),
  this month's income, and this month's expenses.
- **REQ-OV-02** — WHEN this month has expenses, THE SYSTEM SHALL render an
  SVG donut chart of spending by category for the current month, with one
  segment per category that has spending and a legend showing each
  category's amount and share.
- **REQ-OV-03** — WHEN this month has no expenses, THE SYSTEM SHALL show an
  empty-state message in place of the donut instead of rendering an empty
  chart.
- **REQ-OV-04** — WHEN the Overview tab is active, THE SYSTEM SHALL render
  a bar chart of total spending for each of the last 6 months (including
  the current month), with the current month highlighted.
- **REQ-OV-05** — WHEN the Overview tab is active, THE SYSTEM SHALL list
  the 5 most recent transactions, newest first, each with date, category,
  note, and a signed amount.
- **REQ-OV-06** — WHEN the balance is negative, THE SYSTEM SHALL display it
  in the warning ("possessed") style so the user can see at a glance that
  spending has overtaken income.

## 2. Transactions tab

### User story
As a user, I want to record income and expenses quickly and correct
mistakes, so my budget always reflects reality.

### Acceptance criteria

- **REQ-TX-01** — WHEN the user submits the add-transaction form, THE
  SYSTEM SHALL create a transaction with type (income or expense),
  amount greater than zero, one of the 8 categories, a date, and an
  optional note.
- **REQ-TX-02** — WHEN the amount is missing, zero, negative, or not a
  number, THE SYSTEM SHALL reject the submission and show a clear inline
  error without creating a transaction.
- **REQ-TX-03** — WHEN the user picks a date in the future, THE SYSTEM
  SHALL accept it (planned spending is allowed) and include it in totals
  only once its month arrives.
- **REQ-TX-04** — WHEN the Transactions tab is active, THE SYSTEM SHALL
  list all transactions newest first.
- **REQ-TX-05** — WHEN the user selects a type filter (all / income /
  expense) or a category filter, THE SYSTEM SHALL show only matching
  transactions.
- **REQ-TX-06** — WHEN the user searches by note text, THE SYSTEM SHALL
  show only transactions whose note contains the search text
  (case-insensitive).
- **REQ-TX-07** — WHEN the user deletes a transaction, THE SYSTEM SHALL
  remove it immediately, update all totals and charts, and persist the
  change. (Deletion is immediate; there is no undo — the user is warned
  by the button label.)
- **REQ-TX-08** — WHEN the user chooses "Export JSON", THE SYSTEM SHALL
  download a JSON file containing all transactions, subscriptions, and
  budgets in the app's own schema.
- **REQ-TX-09** — WHEN the user chooses "Export CSV", THE SYSTEM SHALL
  download a CSV file with one row per transaction
  (`date,type,category,amount,note`), with proper quoting of fields that
  contain commas or quotes.
- **REQ-TX-10** — WHEN the user imports a JSON file, THE SYSTEM SHALL
  validate its shape and, if valid, replace the current data with the
  imported data; if invalid, THE SYSTEM SHALL reject the file, show an
  error, and leave the current data untouched.
- **REQ-TX-11** — WHEN an imported JSON file contains transactions with
  unknown categories, THE SYSTEM SHALL map them to the "Other" category
  instead of failing the import.

## 3. Ghosts tab (recurring subscriptions)

### User story
As a user, I want to see every recurring subscription as a ghost haunting
my budget, so I can spot the ones draining my money and exorcise them.

### Acceptance criteria

- **REQ-GH-01** — WHEN the Ghosts tab is active, THE SYSTEM SHALL list
  every active subscription as a ghost card showing its name, cost,
  billing period (monthly or yearly), next charge date, and days until
  that charge.
- **REQ-GH-02** — WHEN a ghost's next charge is within 7 days, THE SYSTEM
  SHALL highlight it as "stirring" so the user notices the charge coming.
- **REQ-GH-03** — WHEN the user adds a subscription, THE SYSTEM SHALL
  require a name, a cost greater than zero, a period (monthly or yearly),
  and a next-charge date, and SHALL compute the following charge dates
  from that date and period.
- **REQ-GH-04** — WHEN the user clicks "Exorcise" on a ghost, THE SYSTEM
  SHALL move it to the banished list, stop counting it in recurring
  totals, and display the yearly money saved by that exorcism.
- **REQ-GH-05** — WHEN a monthly ghost costing C is exorcised, THE SYSTEM
  SHALL report yearly savings of exactly C × 12; WHEN a yearly ghost
  costing C is exorcised, THE SYSTEM SHALL report yearly savings of
  exactly C.
- **REQ-GH-06** — WHEN the Ghosts tab is active, THE SYSTEM SHALL show the
  total monthly cost of all active ghosts and its yearly equivalent
  (monthly total × 12 plus yearly ghosts' cost).
- **REQ-GH-07** — WHEN the user clicks "Resurrect" on a banished ghost,
  THE SYSTEM SHALL return it to the active list with its original cost,
  period, and next-charge date.
- **REQ-GH-08** — WHEN a ghost's next charge date has passed, THE SYSTEM
  SHALL advance it to the next occurrence of that billing cycle so the
  displayed "days until charge" is never negative.
- **REQ-GH-09** — WHEN there are no active ghosts, THE SYSTEM SHALL show
  an empty-state message ("The mansion is ghost-free… for now.").

## 4. Mansion tab (per-category budgets)

### User story
As a user, I want a monthly spending limit for each category, shown as a
room of the mansion, so I can see which rooms are calm and which are
possessed.

### Acceptance criteria

- **REQ-MN-01** — WHEN the Mansion tab is active, THE SYSTEM SHALL show
  one room for each of the 8 categories, each with its monthly budget
  limit, the amount spent this month, and a progress bar.
- **REQ-MN-02** — WHEN a room's spending is below 70% of its budget, THE
  SYSTEM SHALL mark the room "calm"; WHEN spending is from 70% up to and
  including 100%, THE SYSTEM SHALL mark it "stirring"; WHEN spending
  exceeds 100%, THE SYSTEM SHALL mark it "possessed".
- **REQ-MN-03** — WHEN the user sets a budget limit for a category, THE
  SYSTEM SHALL require a limit greater than zero and persist it.
- **REQ-MN-04** — WHEN a category has no budget limit set, THE SYSTEM
  SHALL show its room as "unwarded" (no limit) and still show this
  month's spending for it.
- **REQ-MN-05** — WHEN a room is possessed (over 100%), THE SYSTEM SHALL
  display the overspend amount (spent minus limit) next to the progress
  bar.
- **REQ-MN-06** — WHEN the user edits a budget limit, THE SYSTEM SHALL
  update the room's status immediately without a page reload.

## 5. Categories

### Acceptance criteria

- **REQ-CT-01** — THE SYSTEM SHALL provide exactly these 8 categories,
  each mapped to a mansion room:
  Housing (Master Bedroom), Food (Kitchen), Transport (Carriage House),
  Entertainment (Ballroom), Bills (Dungeon), Health (Apothecary),
  Shopping (Attic), Other (Cellar).
- **REQ-CT-02** — WHEN an expense is recorded, THE SYSTEM SHALL require
  one of the 8 categories; income transactions use the category "Other"
  unless the user picks another.

## 6. Persistence, seed data, and reset

### Acceptance criteria

- **REQ-PS-01** — WHEN any data changes (add, delete, edit, exorcise,
  resurrect, import), THE SYSTEM SHALL persist the full state to
  `localStorage` under the key `ghostbudget.v1` immediately.
- **REQ-PS-02** — WHEN the app loads and stored state exists and is valid,
  THE SYSTEM SHALL restore it exactly.
- **REQ-PS-03** — WHEN the app loads and stored state is missing or
  corrupt, THE SYSTEM SHALL start with an empty state instead of crashing,
  and SHALL discard only the corrupt data.
- **REQ-PS-04** — WHEN the user clicks "Summon demo data" on first run,
  THE SYSTEM SHALL populate a realistic demo dataset (transactions across
  several months and categories, several ghosts, and budgets for the main
  rooms) so every tab and chart has something to show.
- **REQ-PS-05** — WHEN the user clicks "Banish all data", THE SYSTEM SHALL
  ask for confirmation and, on confirmation, delete all stored state and
  return the app to an empty first-run state.

## 7. Export / import

Covered by REQ-TX-08 through REQ-TX-11. In addition:

- **REQ-EI-01** — WHEN an export is produced, THE SYSTEM SHALL include a
  schema version field so future versions can detect old files.
- **REQ-EI-02** — WHEN a CSV export is re-imported as JSON (after a
  JSON round-trip), THE SYSTEM SHALL preserve every transaction's date,
  type, category, amount, and note exactly.

## 8. PWA and offline

### Acceptance criteria

- **REQ-PW-01** — THE SYSTEM SHALL ship a Web App Manifest
  (`manifest.webmanifest`) with the app name, icons, theme colour, and
  display mode `standalone`.
- **REQ-PW-02** — THE SYSTEM SHALL register a service worker that caches
  the app shell (HTML, CSS, JS, manifest) so the app loads and works
  fully offline after the first visit.
- **REQ-PW-03** — WHEN the app is offline, THE SYSTEM SHALL still allow
  adding, editing, deleting, and viewing all data, because all data lives
  in `localStorage` on the device.
- **REQ-PW-04** — THE SYSTEM SHALL make no network requests at runtime:
  no CDN scripts, no webfonts, no analytics, no external images.

## 9. Currency

### Acceptance criteria

- **REQ-CU-01** — THE SYSTEM SHALL offer a currency selector with USD,
  IDR, EUR, and GBP.
- **REQ-CU-02** — WHEN the user changes currency, THE SYSTEM SHALL
  re-render every displayed amount in the new currency with the correct
  symbol and locale-appropriate grouping.
- **REQ-CU-03** — WHEN the currency changes, THE SYSTEM SHALL NOT convert
  stored amounts (amounts are stored currency-agnostic); it SHALL only
  change how they are displayed, and SHALL persist the chosen currency.
- **REQ-CU-04** — WHEN formatting IDR amounts, THE SYSTEM SHALL show no
  decimal places (rupiah has no minor unit in everyday use).

## 10. Non-functional requirements

- **REQ-NF-01** — THE SYSTEM SHALL work in any modern evergreen browser
  with JavaScript enabled and no build step; opening the app SHALL NOT
  require a server-side component (a plain static file server is enough).
- **REQ-NF-02** — THE SYSTEM SHALL remain usable with 1,000 transactions:
  tab switches and list renders SHALL complete without perceptible lag on
  a typical laptop.
- **REQ-NF-03** — THE SYSTEM SHALL keep the interface readable first:
  spooky styling (dark mansion palette, ghost and room motifs) SHALL
  never reduce text contrast or hide information. Decorative text SHALL
  NOT replace plain-language labels for money.
- **REQ-NF-04** — THE SYSTEM SHALL be fully usable by keyboard: all
  buttons, inputs, and tabs SHALL be reachable and operable without a
  mouse, and the active tab SHALL be announced via `aria-selected`.
