// GhostBudget — logic tests. Run with: npm test   (node --test tests/)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORIES, sumByType, totalsForMonth, ghostMonthlyCost, ghostYearlyCost,
  ghostDrain, exorcismSavings, daysUntil, budgetStatus, categoryTotals,
  monthlySeries, validateTransaction, validateGhost, toCSV, monthKey,
} from '../js/logic.js';

const TX = [
  { id: '1', type: 'income', amount: 3000, category: 'other', note: 'salary', date: '2026-11-01' },
  { id: '2', type: 'expense', amount: 900, category: 'housing', note: 'rent', date: '2026-11-02' },
  { id: '3', type: 'expense', amount: 120, category: 'food', note: 'groceries', date: '2026-11-05' },
  { id: '4', type: 'expense', amount: 60, category: 'food', note: 'takeout', date: '2026-10-20' },
  { id: '5', type: 'income', amount: 3000, category: 'other', note: 'salary', date: '2026-10-01' },
];

test('monthKey groups ISO dates by calendar month', () => {
  assert.equal(monthKey('2026-11-28'), '2026-11');
  assert.equal(monthKey(new Date(2026, 0, 5)), '2026-01');
});

test('totalsForMonth only counts the requested month', () => {
  const t = totalsForMonth(TX, '2026-11');
  assert.equal(t.income, 3000);
  assert.equal(t.expense, 1020);
  assert.equal(t.balance, 1980);
  assert.equal(sumByType(TX, 'expense', '2026-10'), 60);
});

test('ghost costs: monthly stays, yearly divides by 12', () => {
  assert.equal(ghostMonthlyCost({ amount: 12, period: 'monthly' }), 12);
  assert.equal(ghostMonthlyCost({ amount: 120, period: 'yearly' }), 10);
  assert.equal(ghostYearlyCost({ amount: 12, period: 'monthly' }), 144);
  assert.equal(ghostYearlyCost({ amount: 120, period: 'yearly' }), 120);
});

test('ghostDrain ignores banished ghosts', () => {
  const subs = [
    { amount: 10, period: 'monthly', status: 'active' },
    { amount: 120, period: 'yearly', status: 'active' },
    { amount: 99, period: 'monthly', status: 'banished' },
  ];
  const d = ghostDrain(subs);
  assert.equal(d.monthly, 20);
  assert.equal(d.yearly, 240);
  assert.equal(d.count, 2);
});

test('exorcismSavings equals the yearly cost of the ghost', () => {
  assert.equal(exorcismSavings({ amount: 15, period: 'monthly' }), 180);
  assert.equal(exorcismSavings({ amount: 60, period: 'yearly' }), 60);
});

test('daysUntil counts whole days from today', () => {
  const now = new Date(2026, 10, 27);
  assert.equal(daysUntil('2026-11-27', now), 0);
  assert.equal(daysUntil('2026-11-30', now), 3);
  assert.equal(daysUntil('2026-11-25', now), -2);
});

test('budgetStatus thresholds: calm <70, stirring 70–100, possessed >100', () => {
  assert.equal(budgetStatus(69, 100).status, 'calm');
  assert.equal(budgetStatus(70, 100).status, 'stirring');
  assert.equal(budgetStatus(100, 100).status, 'stirring');
  assert.equal(budgetStatus(101, 100).status, 'possessed');
  assert.equal(budgetStatus(50, 0).status, 'unset');
  assert.equal(budgetStatus(150, 100).remaining, -50);
});

test('categoryTotals only counts expenses in the month', () => {
  const totals = categoryTotals(TX, '2026-11');
  assert.equal(totals.housing, 900);
  assert.equal(totals.food, 120);
  assert.equal(totals.other, 0);
  assert.equal(Object.keys(totals).length, CATEGORIES.length);
});

test('monthlySeries returns 6 months ending at the given month', () => {
  const s = monthlySeries(TX, '2026-11', 6);
  assert.equal(s.length, 6);
  assert.equal(s[5].key, '2026-11');
  assert.equal(s[5].income, 3000);
  assert.equal(s[5].expense, 1020);
  assert.equal(s[0].key, '2026-06');
});

test('validateTransaction rejects bad data, accepts good data', () => {
  const good = { type: 'expense', amount: 25, category: 'food', date: '2026-11-27', note: 'ok' };
  assert.deepEqual(validateTransaction(good), []);
  assert.ok(validateTransaction({ ...good, amount: 0 }).length > 0);
  assert.ok(validateTransaction({ ...good, amount: -5 }).length > 0);
  assert.ok(validateTransaction({ ...good, type: 'gift' }).length > 0);
  assert.ok(validateTransaction({ ...good, category: 'nowhere' }).length > 0);
  assert.ok(validateTransaction({ ...good, date: 'yesterday' }).length > 0);
  assert.ok(validateTransaction({ ...good, note: 'x'.repeat(81) }).length > 0);
});

test('validateGhost rejects bad data, accepts good data', () => {
  const good = { name: 'StreamX', amount: 9.99, period: 'monthly', nextCharge: '2026-12-01', category: 'entertainment' };
  assert.deepEqual(validateGhost(good), []);
  assert.ok(validateGhost({ ...good, name: '  ' }).length > 0);
  assert.ok(validateGhost({ ...good, amount: 0 }).length > 0);
  assert.ok(validateGhost({ ...good, period: 'weekly' }).length > 0);
  assert.ok(validateGhost({ ...good, nextCharge: 'soon' }).length > 0);
});

test('toCSV round-trips: header + sorted rows + quoted notes', () => {
  const csv = toCSV(TX);
  const lines = csv.split('\n');
  assert.equal(lines[0], '"date","type","category","note","amount"');
  assert.equal(lines.length, TX.length + 1);
  assert.ok(lines[1].includes('"2026-10-01"')); // oldest first
  assert.ok(csv.includes('"salary"'));
});

// Property-style checks (the invariants the spec's correctness section names).
test('property: totals are never negative for non-negative amounts', () => {
  for (let i = 0; i < 50; i++) {
    const txs = Array.from({ length: 20 }, (_, j) => ({
      type: j % 2 ? 'income' : 'expense',
      amount: Math.random() * 500,
      date: `2026-11-${String(1 + (j % 28)).padStart(2, '0')}`,
    }));
    const t = totalsForMonth(txs, '2026-11');
    assert.ok(t.income >= 0 && t.expense >= 0);
    assert.equal(t.balance, t.income - t.expense);
  }
});

test('property: exorcising never changes the math (savings == yearly cost)', () => {
  for (const amount of [1, 9.99, 120, 0.5]) {
    for (const period of ['monthly', 'yearly']) {
      const g = { amount, period };
      assert.equal(exorcismSavings(g), ghostYearlyCost(g));
      assert.ok(Math.abs(ghostMonthlyCost(g) * 12 - ghostYearlyCost(g)) < 1e-9);
    }
  }
});
