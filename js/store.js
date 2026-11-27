// GhostBudget — persistence. Everything lives in localStorage on the user's
// own device; nothing is ever sent to a server.
import { CATEGORIES } from './logic.js';

export const STORAGE_KEY = 'ghostbudget.v1';

export function emptyState() {
  return {
    version: 1,
    currency: 'USD',
    transactions: [],
    subscriptions: [],
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])),
    seeded: false,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return emptyState();
    const base = emptyState();
    return {
      ...base,
      ...data,
      transactions: Array.isArray(data.transactions) ? data.transactions : [],
      subscriptions: Array.isArray(data.subscriptions) ? data.subscriptions : [],
      budgets: { ...base.budgets, ...(data.budgets || {}) },
    };
  } catch {
    return emptyState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/** Parse an imported JSON blob into a state object. Throws on bad shape. */
export function parseImport(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object') throw new Error('Import file is not a GhostBudget export.');
  const txOk = Array.isArray(data.transactions) && data.transactions.every(
    (t) => t && typeof t === 'object' && ['income', 'expense'].includes(t.type) && Number(t.amount) > 0,
  );
  const subOk = Array.isArray(data.subscriptions) && data.subscriptions.every(
    (g) => g && typeof g === 'object' && typeof g.name === 'string' && Number(g.amount) > 0,
  );
  if (!txOk || !subOk) throw new Error('Import file is missing valid transactions or subscriptions.');
  const base = emptyState();
  return {
    ...base,
    ...data,
    transactions: data.transactions,
    subscriptions: data.subscriptions,
    budgets: { ...base.budgets, ...(data.budgets || {}) },
  };
}
