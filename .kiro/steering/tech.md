# Tech — GhostBudget

## Stack rules

These rules are load-bearing for the Kiroween submission. Do not bend
them for convenience.

1. **Zero dependencies.** No frameworks, no libraries, no bundler, no
   build step. `package.json` contains scripts only. If a feature seems
   to need a library, hand-roll it or drop the feature.
2. **ES modules.** All JavaScript is native ES modules (`type="module"`),
   split by responsibility: `logic.js`, `store.js`, `charts.js`,
   `seed.js`, `app.js`. No global script soup.
3. **No build step.** What is in the repo is what runs. Opening the
   app is `python3 -m http.server` (or any static server) and nothing
   else.
4. **localStorage persistence.** One key: `ghostbudget.v1`. One JSON
   document, schema version `1`. Nothing else is persisted anywhere.
5. **SVG charts, hand-rolled.** The donut and bar charts are generated
   SVG strings from pure functions in `charts.js`. No chart library,
   no canvas, no images pretending to be charts.
6. **System font stacks only.** No webfont dependency of any kind —
   no Google Fonts, no `@font-face` to a remote file. Use system stacks
   (e.g. `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`).
   This is what makes the "zero network loads" claim true.
7. **No network loads at runtime.** No CDN scripts, no analytics, no
   external images, no fetch to any server. The only network-adjacent
   thing in the app is the service worker caching local files.
8. **Tests with `node:test`.** Node's built-in test runner only:
   `npm test` runs `node --test tests/`. No test framework dependency.
   Tests import pure logic directly; no DOM, no browser, no jsdom.
9. **Pure logic separation.** All money math lives in `logic.js` and
   must be importable and testable in plain Node with no DOM and no
   `localStorage`. `app.js` does DOM wiring only and must not contain
   money math inline.
10. **Progressive enhancement of the PWA.** The service worker and
    manifest are enhancements: if registration fails, the app still
    works fully online. Offline support must never be a hard dependency
    of any feature.

## Conventions

- **Dates** are ISO strings (`yyyy-mm-dd`). Never store `Date` objects
  in state; parse at the boundary.
- **Money** is stored as plain numbers, currency-agnostic. Currency
  only affects display via `Intl.NumberFormat`. Never convert stored
  amounts when the currency changes.
- **Rounding** happens once, at display time. Never round intermediate
  sums.
- **IDs** are generated at creation (`tx_…`, `gh_…`) and are never
  reused after deletion.
- **Errors** are shown inline next to the field that caused them, in
  plain language. Never `alert()`. Never fail silently.
- **Accessibility**: tabs use `aria-selected`; status is conveyed by
  text ("possessed") as well as colour; every control is keyboard
  operable.
