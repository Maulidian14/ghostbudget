// GhostBudget — demo data, generated relative to today so the demo always
// looks current (income this month, recent expenses, ghosts due soon).
import { uid } from './logic.js';

function iso(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function demoState() {
  const transactions = [
    { id: uid(), type: 'income', amount: 3200, category: 'other', note: 'Monthly salary', date: iso(-12) },
    { id: uid(), type: 'income', amount: 180, category: 'other', note: 'Freelance gig', date: iso(-6) },
    { id: uid(), type: 'expense', amount: 950, category: 'housing', note: 'Rent — The Old Manor', date: iso(-11) },
    { id: uid(), type: 'expense', amount: 132.4, category: 'food', note: 'Weekly groceries', date: iso(-9) },
    { id: uid(), type: 'expense', amount: 48.9, category: 'food', note: 'Pumpkin spice latte x3', date: iso(-7) },
    { id: uid(), type: 'expense', amount: 62, category: 'transport', note: 'Midnight carriage (ride-hailing)', date: iso(-8) },
    { id: uid(), type: 'expense', amount: 89, category: 'bills', note: 'Electricity — the chandelier', date: iso(-5) },
    { id: uid(), type: 'expense', amount: 24, category: 'entertainment', note: 'Horror movie night', date: iso(-4) },
    { id: uid(), type: 'expense', amount: 41.5, category: 'food', note: 'Candy for trick-or-treaters', date: iso(-3) },
    { id: uid(), type: 'expense', amount: 118, category: 'shopping', note: 'New cloak (winter coat)', date: iso(-2) },
    { id: uid(), type: 'expense', amount: 35, category: 'health', note: 'Potion refills (pharmacy)', date: iso(-1) },
    { id: uid(), type: 'expense', amount: 15.99, category: 'entertainment', note: 'Streaming — horror channel', date: iso(0) },
    // previous months, so the 6-month chart has shape
    { id: uid(), type: 'income', amount: 3200, category: 'other', note: 'Monthly salary', date: iso(-42) },
    { id: uid(), type: 'expense', amount: 1010, category: 'housing', note: 'Rent', date: iso(-41) },
    { id: uid(), type: 'expense', amount: 210, category: 'food', note: 'Groceries', date: iso(-38) },
    { id: uid(), type: 'income', amount: 3200, category: 'other', note: 'Monthly salary', date: iso(-72) },
    { id: uid(), type: 'expense', amount: 980, category: 'housing', note: 'Rent', date: iso(-71) },
    { id: uid(), type: 'expense', amount: 260, category: 'food', note: 'Groceries', date: iso(-66) },
  ];

  const subscriptions = [
    { id: uid(), name: 'StreamScream+', amount: 15.99, period: 'monthly', nextCharge: iso(4), category: 'entertainment', status: 'active' },
    { id: uid(), name: 'Cloud Crypt Storage', amount: 9.99, period: 'monthly', nextCharge: iso(9), category: 'bills', status: 'active' },
    { id: uid(), name: 'Gym of the Damned', amount: 29, period: 'monthly', nextCharge: iso(16), category: 'health', status: 'active' },
    { id: uid(), name: 'Forgotten Magazine', amount: 6.5, period: 'monthly', nextCharge: iso(2), category: 'shopping', status: 'active' },
    { id: uid(), name: 'Ancient VPN', amount: 59.99, period: 'yearly', nextCharge: iso(48), category: 'bills', status: 'active' },
    { id: uid(), name: 'Candle-of-the-Month Club', amount: 12, period: 'monthly', nextCharge: iso(-3), category: 'shopping', status: 'banished', banishedAt: iso(-3) },
  ];

  const budgets = {
    housing: 1000, food: 350, transport: 120, entertainment: 80,
    bills: 200, health: 90, shopping: 150, other: 100,
  };

  return { transactions, subscriptions, budgets };
}
