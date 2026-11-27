# How Kiro Was Used — GhostBudget (Kiroween 2026)

GhostBudget is a personal budget tracker with a haunted-mansion theme,
built for the Kiroween 2026 hackathon (Costume Contest category). It was
developed with **spec-driven development in Kiro**: the specification
came first, the code followed it, and the specification stayed in the
repository as the record of what was built and why.

## 1. Spec-driven development: requirements → design → tasks

Before a line of app code was written, the spec was written in
`.kiro/specs/ghostbudget/`:

- **`requirements.md`** — user stories with acceptance criteria in EARS
  style ("WHEN … THE SYSTEM SHALL …"), covering all four tabs
  (Overview, Transactions, Ghosts, Mansion), the exorcise/resurrect
  flow, per-category budgets, persistence, export/import, PWA/offline
  behaviour, currency selection, and non-functional requirements such
  as keyboard accessibility and readable contrast. Every criterion has
  a stable ID (e.g. `REQ-GH-05` for the exact yearly-savings formula),
  so any feature can be traced from the spec to the code to the test.
- **`design.md`** — the architecture: ES modules split by
  responsibility (`logic.js` for pure money math, `store.js` for
  persistence, `charts.js` for hand-rolled SVG, `seed.js` for demo
  data, `app.js` for DOM wiring), the data model (transaction,
  subscription/"ghost", budget map), one-way state flow, error
  handling (including corrupt-data recovery that never crashes), and
  the testing strategy — including property-based checks such as
  "totals never go negative", "exorcising never loses money math", and
  "a CSV round-trip preserves every row".
- **`tasks.md`** — the build plan as discrete, checkable tasks grouped
  in eight waves (skeleton → pure logic + tests → persistence → charts
  → Overview/Transactions UI → Ghosts/Mansion UI → PWA → docs and
  verification). Every task is marked complete, and the wave order
  mattered: the pure logic and its tests were finished and green
  *before* any DOM code was written, which is why the app's money math
  is testable in plain Node with no browser at all.

Working spec-first changed the build in concrete ways. The requirement
that exorcism savings be *exactly* monthly × 12 (REQ-GH-05) was written
before the feature, so the implementation had a formula to match rather
than a number to invent. The budget status boundaries (calm < 70%,
stirring 70–100%, possessed > 100%) were fixed in the spec, so the
boundary tests were written against the spec, not against whatever the
code happened to do.

## 2. Steering files: the rules that held the build together

Three steering files in `.kiro/steering/` acted as the project's
standing instructions:

- **`product.md`** — the vision (a budget app that feels like walking
  a haunted house, but with dead-serious numbers) and the tone rule
  that shaped every label in the app: *"spooky but readable, never
  scary at the cost of clarity."* A button may say "Exorcise", but the
  saving next to it is always stated in plain language with the full
  calculation. The file also records what is deliberately out of scope
  (no accounts, no sync, no bank connections), which kept the build
  focused.
- **`tech.md`** — the hard stack rules: zero dependencies, no build
  step, ES modules, one `localStorage` key (`ghostbudget.v1`), SVG
  charts hand-rolled, system font stacks only (no webfont dependency),
  and tests with Node's built-in `node:test`. These rules are what make
  the "no network loads at runtime" claim true — and checkable.
- **`structure.md`** — the file tree plus a "where new code goes"
  table, so every new behaviour lands in the right module instead of
  accumulating in `app.js`.

## 3. Hooks: tests that run themselves

`.kiro/hooks/run-tests-on-save.json` defines two hooks:

1. **"Run tests on save"** (`PostFileSave`, matching `\.(mjs|js)$`) —
   runs `npm test` every time a JavaScript file is saved, with a
   60-second timeout. A regression is caught at the moment it is
   introduced, not at demo time.
2. **"Confirm full check before stopping"** (`Stop`) — before a
   session ends, Kiro asks "Run the full test suite before finishing
   this session?" with "Yes, run tests" / "Skip" options, so no session
   ends with an unverified change.

## 4. Custom agent: the Budget Exorcist

`.kiro/agents/budget-exorcist.md` defines a specialist agent whose only
job is to hunt wasteful recurring spending. It reads the GhostBudget
data model (read-only), ranks suspect ghosts by yearly savings, shows
the full math for every proposal, suggests cheaper alternatives without
inventing prices, and — by rule — **never deletes anything without
confirmation**. The user always clicks "Exorcise" in the app; the agent
only makes the case. It is the product's core fantasy (exorcising
subscription ghosts) turned into a Kiro agent.

## 5. MCP: the filesystem server

`.kiro/settings/mcp.json` configures a filesystem MCP server
(`@modelcontextprotocol/server-filesystem`) scoped to the project
directory, so Kiro works directly on the real project files — reading
the spec, the code, and the tests as one connected workspace instead of
through copy-pasted snippets.

## 6. Kiro CLI

Kiro CLI 3.6.2 is installed (at `~/.local/bin/kiro-cli`) and was used
to structure and verify the project: scaffolding the `.kiro`
directory layout, checking that the spec, steering, hooks, agent, and
MCP files are present and well-formed, and validating the JSON files.
Interactive agent sessions run under the user's Kiro login (sign-in
happens in the user's browser), so the CLI is the tooling around the
work, and the signed-in Kiro agent sessions are where the spec-driven
development actually happened.

## What Kiro changed about the result

Without Kiro, GhostBudget would likely have been built UI-first with
the maths invented as it went. With Kiro, the order was reversed:
requirements with stable IDs, a design that isolated all money math
into pure, browser-free functions, tasks in verifiable waves, steering
rules that kept the stack at zero dependencies, hooks that ran the
tests on every save, and a custom agent that embodies the product's
central idea. The `.kiro` directory is committed with the project on
purpose — it is not just documentation of how the app was built, it is
part of the submission itself.
