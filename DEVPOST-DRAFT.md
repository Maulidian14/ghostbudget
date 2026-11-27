# Devpost Draft — GhostBudget (Kiroween 2026)

> Draft submission text. Copy each section into the matching Devpost
> field. Bracketed notes are instructions for the submitter, not part
> of the submission.

## Project title

**GhostBudget — Exorcise Your Subscriptions**

## Tagline (one line)

A haunted-mansion budget tracker that turns forgotten subscriptions
into ghosts — and shows you exactly how much money each exorcism saves.

## Description

**The problem.** Most people leak money through subscriptions they
forgot they had. A $12.99 streaming service, a $9.99 cloud plan, a
$14.99 app nobody opens — each one is small, but together they quietly
drain hundreds of dollars a year. Traditional budget apps show you a
spreadsheet; spreadsheets don't make you cancel anything.

**The idea.** GhostBudget turns your budget into a haunted mansion.
Every recurring subscription is a ghost haunting the house. Every
spending category is a room. When a room goes over budget, it becomes
possessed. The theme makes the chore fun — but the numbers underneath
are dead serious: exorcise a ghost and the app tells you, to the cent,
how much you save per year.

**What it does.**

- **Overview** — balance, this month's income vs. expenses, a hand-rolled
  SVG donut of spending by category, a 6-month spending bar chart, and
  recent transactions.
- **Transactions** — add income/expenses with category, date, and note;
  filter by type, category, or text search; delete; export everything
  as JSON or CSV; import a JSON backup.
- **Ghosts** — every subscription shown with cost, monthly/yearly
  period, next charge date, and days until it charges. Ghosts charging
  within 7 days are highlighted. Hit **Exorcise** to cancel one and see
  the exact yearly saving (monthly × 12). Banished ghosts wait in the
  crypt and can be **Resurrected**.
- **Mansion** — monthly budgets for 8 categories, each a room of the
  mansion: Housing (Master Bedroom), Food (Kitchen), Transport
  (Carriage House), Entertainment (Ballroom), Bills (Dungeon), Health
  (Apothecary), Shopping (Attic), Other (Cellar). Rooms are **calm**
  under 70% of budget, **stirring** at 70–100%, and **possessed** over
  100%, with the overspend shown.
- **Currency selector** — USD, IDR, EUR, GBP.
- **Demo data & reset** — "Summon demo data" fills the app with a
  realistic dataset; "Banish all data" wipes it clean.
- **Private by design** — zero dependencies, zero network loads at
  runtime, no account, no tracking. All data lives in `localStorage`
  on the device, and the app works fully offline as an installable PWA.

**Why it matters.** The average person underestimates what they spend
on subscriptions. GhostBudget doesn't just show the leak — it names
the ghost, prices the haunting, and gives you one satisfying button to
end it. If it helps one person cancel one $15/month ghost, that's
$180 a year back in their pocket.

**Built with:** vanilla HTML/CSS/JS (ES modules), hand-rolled SVG
charts, `localStorage`, PWA manifest + service worker. No frameworks,
no build step, no dependencies. Tests: `npm test` (Node built-in test
runner over the pure logic module, including property-based checks).

**Try it:** any static server — `python3 -m http.server` — or the
GitHub Pages deployment. No install, no sign-up.

## Category

**Costume Contest** — GhostBudget is dressed up as a haunted mansion:
ghosts for subscriptions, rooms for budgets, exorcisms for
cancellations. The costume is the whole product idea, not a coat of
paint: every themed element maps to a real budgeting function.

## Bonus prizes to tick

- [x] **Best Demo** — the app ships with a one-click "Summon demo
  data" button, so the demo is the app itself: a judge can open it,
  summon the demo mansion, exorcise a ghost, and watch a room turn
  possessed in under a minute, with no setup and no account. A short
  demo video walks through exactly that flow (Overview → Ghosts →
  exorcise → yearly saving → Mansion room status).
- [x] **Blog** — a build-log post covering the spec-driven process:
  how the requirements were written first (EARS stories with stable
  IDs), how the design isolated all money math into pure testable
  functions before any UI existed, and what the Budget Exorcist
  custom agent adds. [Link to the published post to be added here
  before submission.]

## How Kiro was used

GhostBudget was built with **spec-driven development in Kiro**:

- **Specs** (`.kiro/specs/ghostbudget/`) — `requirements.md` (EARS user
  stories with acceptance criteria for all four tabs, ghosts, budgets,
  persistence, export/import, PWA, and currency), `design.md`
  (architecture, data model, state flow, error handling, testing
  strategy), and `tasks.md` (build waves, all complete). The pure logic
  and its tests were finished and green *before* any DOM code was
  written.
- **Steering** (`.kiro/steering/`) — `product.md` (vision and tone:
  "spooky but readable, never scary at the cost of clarity"),
  `tech.md` (zero dependencies, ES modules, `localStorage` key
  `ghostbudget.v1`, hand-rolled SVG, system fonts only, `node:test`),
  and `structure.md` (file tree and where new code goes).
- **Hooks** (`.kiro/hooks/run-tests-on-save.json`) — runs `npm test`
  after every JS file save, and asks for confirmation to run the full
  suite before a session stops.
- **Custom agent** (`.kiro/agents/budget-exorcist.md`) — the Budget
  Exorcist, a read-only agent that finds wasteful recurring spending,
  proposes exorcisms with exact yearly-savings math, and never deletes
  anything without confirmation.
- **MCP** (`.kiro/settings/mcp.json`) — a filesystem MCP server scoped
  to the project directory, so Kiro works directly on the real files.
- **Kiro CLI 3.6.2** is installed and was used to structure and verify
  the project; interactive agent sessions run under the user's Kiro
  login.

The full writeup is in `WRITEUP.md` in the repository, and the `.kiro`
directory is committed with the project on purpose.

## Links

- **Repository:** https://github.com/Maulidian14/ghostbudget
- **Live demo (GitHub Pages):** https://maulidian14.github.io/ghostbudget/
- **Demo video:** file `demo/ghostbudget-demo.mp4` in the repo (70 seconds, English narration) — upload to YouTube (public) and paste the link here before submitting.
- **Blog post:** [link — publish the build-log post and add the link before submitting]
