# Structure — GhostBudget

## File tree

```
ghostbudget/
├── index.html                  App shell: header, currency selector,
│                               4 tabs, tab containers. Loads js/app.js.
├── styles.css                  Mansion theme (dark palette, room/ghost
│                               motifs, calm/stirring/possessed states).
├── manifest.webmanifest        PWA metadata: name, icons, theme colour,
│                               display standalone.
├── sw.js                       Service worker: cache-first app shell.
├── package.json                Scripts only ("test": "node --test tests/").
│                               Zero dependencies.
├── js/
│   ├── logic.js                PURE functions only: totals, ghost math,
│   │                           budget status, currency formatting, CSV.
│   │                           No DOM, no localStorage, no clock.
│   ├── store.js                Persistence: load/save localStorage
│   │                           (key ghostbudget.v1), schema versioning,
│   │                           corrupt-data recovery, import validation.
│   ├── charts.js               Hand-rolled SVG builders: donut + bars.
│   │                           Pure functions of numbers → SVG strings.
│   ├── seed.js                 Demo dataset for "Summon demo data".
│   └── app.js                  DOM wiring only: tab switching, forms,
│                               rendering, event handlers. No money math.
├── tests/
│   └── logic.test.js           node:test suite over js/logic.js (+ pure
│                               store validation helpers). Includes
│                               property-based checks (see design.md).
├── .kiro/
│   ├── specs/ghostbudget/
│   │   ├── requirements.md     EARS user stories + acceptance criteria.
│   │   ├── design.md           Architecture, data model, testing plan.
│   │   └── tasks.md            Build waves, all marked complete.
│   ├── steering/
│   │   ├── product.md          Vision, tone, audience, scope.
│   │   ├── tech.md             Stack rules (zero deps, ES modules…).
│   │   └── structure.md        This file.
│   ├── hooks/
│   │   └── run-tests-on-save.json   PostFileSave + Stop hooks.
│   ├── agents/
│   │   └── budget-exorcist.md  Custom agent: finds wasteful ghosts.
│   └── settings/
│       └── mcp.json            Filesystem MCP server (project path).
├── README.md                   User-facing docs: run, deploy, features.
├── WRITEUP.md                  "How Kiro was used" (Devpost).
├── DEVPOST-DRAFT.md            Draft submission text (Devpost).
├── LICENSE                     MIT, 2026 Maulidian Arif Rofiat.
└── .gitignore                  node_modules, logs, .DS_Store.
                                .kiro is INTENTIONALLY NOT ignored.
```

## Where new code goes

| What you're adding | Where it goes |
|---|---|
| Money math, totals, date math, formatting, CSV | `js/logic.js` (+ tests in `tests/`) |
| Loading, saving, migration, import validation | `js/store.js` |
| A new chart or a change to a chart's shape | `js/charts.js` |
| Demo / sample data | `js/seed.js` |
| A new tab, form, button, or rendering change | `index.html` + `styles.css` + `js/app.js` |
| A new requirement or acceptance criterion | `.kiro/specs/ghostbudget/requirements.md` |
| A new architectural decision | `.kiro/specs/ghostbudget/design.md` |
| A product or tone decision | `.kiro/steering/product.md` |
| A stack or tooling rule | `.kiro/steering/tech.md` |

## Rules

- **New logic first, UI second.** Any new money behaviour starts as a
  pure function in `logic.js` with a test, before any DOM code touches
  it. This is the rule that kept the app testable without a browser.
- **One state object.** All app data is the single JSON document in
  `store.js`. Never keep a second copy of truth in a DOM attribute or
  a module-level variable that can drift.
- **No new top-level files without a reason.** The flat layout above is
  the whole app; a new file needs a paragraph in `design.md` saying
  why it exists.
- **`.kiro/` is part of the repo.** It is committed, never gitignored —
  the Kiroween rules require the `.kiro` directory in the submission.
- **No `node_modules` in the repo.** There are no dependencies to
  install, so there should never be a `node_modules` directory at all.
