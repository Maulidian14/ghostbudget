// GhostBudget — pure logic (no DOM, no storage). Testable with node:test.
// All money is stored as plain numbers in the selected currency.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', room: 'Master Bedroom', color: '#8b5cf6', glyph: 'H' },
  { id: 'food', name: 'Food', room: 'Kitchen', color: '#f97316', glyph: 'F' },
  { id: 'transport', name: 'Transport', room: 'Carriage House', color: '#38bdf8', glyph: 'T' },
  { id: 'entertainment', name: 'Entertainment', room: 'Ballroom', color: '#f472b6', glyph: 'E' },
  { id: 'bills', name: 'Bills', room: 'Dungeon', color: '#a3a380', glyph: 'B' },
  { id: 'health', name: 'Health', room: 'Apothecary', color: '#34d399', glyph: 'H' },
  { id: 'shopping', name: 'Shopping', room: 'Attic', color: '#fbbf24', glyph: 'S' },
  { id: 'other', name: 'Other', room: 'Cellar', color: '#94a3b8', glyph: 'O' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** 'YYYY-MM' key for a Date or an ISO date string. */
export function monthKey(d) {
  const date = d instanceof Date ? d : new Date(d);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${m}`;
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatMoney(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat(currency === 'IDR' ? 'id-ID' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'IDR' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`;
  }
}

/** Sum of transactions of a type ('income' | 'expense') inside a month key. */
export function sumByType(transactions, type, month) {
  return transactions
    .filter((t) => t.type === type && monthKey(t.date) === month)
    .reduce((s, t) => s + Number(t.amount || 0), 0);
}

export function totalsForMonth(transactions, month) {
  const income = sumByType(transactions, 'income', month);
  const expense = sumByType(transactions, 'expense', month);
  return { income, expense, balance: income - expense };
}

/** Monthly cost of one ghost (yearly billing counts as 1/12). */
export function ghostMonthlyCost(ghost) {
  const amount = Number(ghost.amount || 0);
  return ghost.period === 'yearly' ? amount / 12 : amount;
}

export function ghostYearlyCost(ghost) {
  const amount = Number(ghost.amount || 0);
  return ghost.period === 'yearly' ? amount : amount * 12;
}

/** Active ghosts only. Returns { monthly, yearly, count }. */
export function ghostDrain(subscriptions) {
  const active = subscriptions.filter((g) => g.status === 'active');
  const monthly = active.reduce((s, g) => s + ghostMonthlyCost(g), 0);
  const yearly = active.reduce((s, g) => s + ghostYearlyCost(g), 0);
  return { monthly, yearly, count: active.length };
}

/** Money saved per year by exorcising one ghost. */
export function exorcismSavings(ghost) {
  return ghostYearlyCost(ghost);
}

/** Whole days from today until an ISO date (negative = overdue). */
export function daysUntil(isoDate, now = new Date()) {
  const target = new Date(`${isoDate}T00:00:00`);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - start) / 86400000);
}

/** Budget health for one room: calm < 70%, stirring 70–100%, possessed > 100%. */
export function budgetStatus(spent, limit) {
  const lim = Number(limit || 0);
  if (lim <= 0) return { pct: 0, status: 'unset', remaining: 0 };
  const pct = (Number(spent || 0) / lim) * 100;
  const status = pct < 70 ? 'calm' : pct <= 100 ? 'stirring' : 'possessed';
  return { pct, status, remaining: lim - Number(spent || 0) };
}

/** Spend per category inside a month key. */
export function categoryTotals(transactions, month) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of transactions) {
    if (t.type === 'expense' && monthKey(t.date) === month) {
      out[t.category] = (out[t.category] || 0) + Number(t.amount || 0);
    }
  }
  return out;
}

/** Last `n` months ending at `endMonth` ('YYYY-MM'), oldest first. */
export function lastMonths(endMonth, n) {
  const [y, m] = endMonth.split('-').map(Number);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

export function monthlySeries(transactions, endMonth, n = 6) {
  return lastMonths(endMonth, n).map((key) => ({
    key,
    label: key.slice(5),
    income: sumByType(transactions, 'income', key),
    expense: sumByType(transactions, 'expense', key),
  }));
}

/** Validate a transaction draft. Returns an array of error strings (empty = valid). */
export function validateTransaction(tx) {
  const errors = [];
  if (!['income', 'expense'].includes(tx.type)) errors.push('Type must be income or expense.');
  if (!(Number(tx.amount) > 0)) errors.push('Amount must be greater than zero.');
  if (!CATEGORIES.some((c) => c.id === tx.category)) errors.push('Pick a valid room (category).');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(tx.date || '')) || Number.isNaN(new Date(tx.date).getTime())) {
    errors.push('Date must be a valid date.');
  }
  if (tx.note && tx.note.length > 80) errors.push('Note must be 80 characters or fewer.');
  return errors;
}

export function validateGhost(g) {
  const errors = [];
  if (!g.name || !g.name.trim()) errors.push('Service name is required.');
  if (!(Number(g.amount) > 0)) errors.push('Cost must be greater than zero.');
  if (!['monthly', 'yearly'].includes(g.period)) errors.push('Billing period must be monthly or yearly.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(g.nextCharge || '')) || Number.isNaN(new Date(g.nextCharge).getTime())) {
    errors.push('Next charge date must be a valid date.');
  }
  if (!CATEGORIES.some((c) => c.id === g.category)) errors.push('Pick a valid room (category).');
  return errors;
}

export function toCSV(transactions) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['date', 'type', 'category', 'note', 'amount']];
  for (const t of [...transactions].sort((a, b) => String(a.date).localeCompare(String(b.date)))) {
    rows.push([t.date, t.type, t.category, t.note || '', Number(t.amount || 0)]);
  }
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}
