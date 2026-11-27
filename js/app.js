// GhostBudget — DOM wiring. Imports pure logic (logic.js), persistence
// (store.js), charts (charts.js) and demo data (seed.js).
import {
  CATEGORIES, categoryById, uid, monthKey, todayISO, formatMoney,
  totalsForMonth, ghostDrain, exorcismSavings, daysUntil, budgetStatus,
  categoryTotals, monthlySeries, validateTransaction, validateGhost, toCSV,
} from './logic.js';
import { loadState, saveState, parseImport, STORAGE_KEY } from './store.js';
import { donutSVG, barsSVG } from './charts.js';
import { demoState } from './seed.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

let state = loadState();
let currentTab = 'overview';
let pendingExorcismId = null;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ---------------- helpers ---------------- */

function money(n) {
  return formatMoney(n, state.currency);
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 3500);
}

function download(filename, text, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/* ---------------- tabs ---------------- */

$$('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentTab = btn.dataset.tab;
    $$('.tab').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    $$('.panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${currentTab}`));
    render();
  });
});

/* ---------------- overview ---------------- */

function renderOverview() {
  const month = monthKey(todayISO());
  const { income, expense, balance } = totalsForMonth(state.transactions, month);
  $('#balanceValue').textContent = money(balance);
  $('#balanceValue').style.color = balance < 0 ? 'var(--red)' : 'var(--text)';
  $('#balanceNote').textContent = balance >= 0
    ? 'You are in the black — the mansion is quiet.'
    : 'Overspent this month — something is stirring.';
  $('#incomeValue').textContent = money(income);
  $('#expenseValue').textContent = money(expense);
  $('#incomeCount').textContent = `${state.transactions.filter((t) => t.type === 'income' && monthKey(t.date) === month).length} entries`;
  $('#expenseCount').textContent = `${state.transactions.filter((t) => t.type === 'expense' && monthKey(t.date) === month).length} entries`;

  const drain = ghostDrain(state.subscriptions);
  $('#ghostDrainValue').innerHTML = `${money(drain.monthly)}<span class="per">/mo</span>`;
  $('#ghostDrainYear').textContent = drain.yearly > 0
    ? `${money(drain.yearly)} per year — exorcise them!`
    : 'No active ghosts. The wallet rests.';
  $('#ghostCountBadge').textContent = String(drain.count);

  const totals = categoryTotals(state.transactions, month);
  const parts = CATEGORIES
    .map((c) => ({ label: c.name, value: totals[c.id] || 0, color: c.color }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);
  $('#donutWrap').innerHTML = donutSVG(parts);
  const totalSpent = parts.reduce((s, p) => s + p.value, 0);
  $('#donutLegend').innerHTML = parts.length ? parts.map((p) => `
    <li><span class="swatch" style="background:${p.color}"></span>${esc(p.label)}
    <span class="legend-amount">${money(p.value)} · ${totalSpent ? Math.round((p.value / totalSpent) * 100) : 0}%</span></li>`).join('')
    : '<li class="hint">No expenses this month yet.</li>';

  const series = monthlySeries(state.transactions, month, 6).map((s) => ({
    ...s,
    label: MONTH_NAMES[Number(s.key.slice(5)) - 1],
  }));
  $('#barsWrap').innerHTML = barsSVG(series);

  const recent = [...state.transactions]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 6);
  $('#recentList').innerHTML = recent.length ? recent.map(txRow).join('')
    : '<li class="hint">No transactions yet. Add one, or summon the demo data.</li>';
}

function txRow(t) {
  const c = categoryById(t.category);
  const sign = t.type === 'income' ? '+' : '−';
  return `<li>
    <span class="tx-icon" style="color:${c.color}" aria-hidden="true">${c.glyph}</span>
    <span class="tx-main"><span class="tx-note">${esc(t.note || c.name)}</span><br>
    <span class="tx-meta">${esc(c.room)} · ${esc(t.date)}</span></span>
    <span class="tx-amount ${t.type}">${sign}${money(Number(t.amount))}</span>
    <button class="icon-btn" type="button" data-del-tx="${t.id}" aria-label="Delete transaction">✕</button>
  </li>`;
}

/* ---------------- transactions ---------------- */

function renderTransactions() {
  const typeF = $('#filterType').value;
  const catF = $('#filterCategory').value;
  const q = ($('#filterSearch').value || '').toLowerCase();
  const list = [...state.transactions]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .filter((t) => (typeF === 'all' || t.type === typeF)
      && (catF === 'all' || t.category === catF)
      && (!q || (t.note || '').toLowerCase().includes(q)));
  $('#txList').innerHTML = list.map(txRow).join('');
  $('#txEmpty').hidden = list.length > 0;
}

$('#txForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const tx = {
    id: uid(),
    type: $('#txType').value,
    amount: Number($('#txAmount').value),
    category: $('#txCategory').value,
    date: $('#txDate').value,
    note: $('#txNote').value.trim(),
  };
  const errors = validateTransaction(tx);
  if (errors.length) {
    const el = $('#txError');
    el.textContent = errors.join(' ');
    el.hidden = false;
    return;
  }
  $('#txError').hidden = true;
  state.transactions.push(tx);
  saveState(state);
  e.target.reset();
  $('#txDate').value = todayISO();
  render();
  toast('Transaction added to the ledger.');
});

$('#filterType').addEventListener('change', renderTransactions);
$('#filterCategory').addEventListener('change', renderTransactions);
$('#filterSearch').addEventListener('input', renderTransactions);

/* ---------------- ghosts ---------------- */

function renderGhosts() {
  const active = state.subscriptions.filter((g) => g.status === 'active');
  const banished = state.subscriptions.filter((g) => g.status === 'banished');
  const drain = ghostDrain(state.subscriptions);
  const maxDrain = 1200; // meter scale: $1,200/year = full
  $('#ghostMeterFill').style.width = `${Math.min(100, (drain.yearly / maxDrain) * 100)}%`;
  $('#ghostMeterText').textContent = `${money(drain.yearly)} / year`;
  $('#ghostActiveCount').textContent = String(drain.count);

  $('#ghostList').innerHTML = active.length ? active.map((g) => {
    const c = categoryById(g.category);
    const d = daysUntil(g.nextCharge);
    const when = d < 0 ? `charged ${-d} day${-d === 1 ? '' : 's'} ago`
      : d === 0 ? 'charges TODAY'
      : `charges in ${d} day${d === 1 ? '' : 's'}`;
    const soon = d >= 0 && d <= 7;
    const per = g.period === 'monthly' ? '/month' : '/year';
    return `<li class="ghost-item${soon ? ' charging-soon' : ''}" data-ghost="${g.id}">
      <span class="ghost-icon" aria-hidden="true"><svg viewBox="0 0 64 64" width="24" height="24"><path d="M32 4C18 4 8 15 8 29v27c0 2 2.6 3.2 4.4 2L18 54l4 4c1.2 1.2 3.2 1.2 4.4 0l5.6-5.6 5.6 5.6c1.2 1.2 3.2 1.2 4.4 0l4-4 5.6 4c1.8 1.2 4.4 0 4.4-2V29C56 15 46 4 32 4Z" fill="#e8e4f5"/><circle cx="23" cy="28" r="4" fill="#171221"/><circle cx="41" cy="28" r="4" fill="#171221"/><ellipse cx="32" cy="40" rx="4" ry="5.5" fill="#171221"/></svg></span>
      <span class="ghost-main"><span class="ghost-name">${esc(g.name)}</span>${soon ? ' <span class="soon-tag">Charges soon</span>' : ''}<br>
      <span class="ghost-meta">${esc(c.room)} · ${when} · next: ${esc(g.nextCharge)}</span></span>
      <span class="ghost-cost"><strong>${money(Number(g.amount))}${per}</strong>
      <span class="saved">${money(exorcismSavings(g))}/yr if banished</span></span>
      <button class="btn btn-primary" type="button" data-exorcise="${g.id}">Exorcise</button>
    </li>`;
  }).join('') : '';
  $('#ghostEmpty').hidden = active.length > 0;

  $('#banishedList').innerHTML = banished.length ? banished.map((g) => `
    <li class="ghost-item banished">
      <span class="ghost-icon" aria-hidden="true">✝</span>
      <span class="ghost-main"><span class="ghost-name">${esc(g.name)}</span><br>
      <span class="ghost-meta">Banished ${esc(g.banishedAt || '')} · was ${money(Number(g.amount))}/${g.period === 'monthly' ? 'month' : 'year'}</span></span>
      <span class="ghost-cost"><span class="saved">saves ${money(exorcismSavings(g))}/yr</span></span>
      <button class="btn btn-ghost" type="button" data-resurrect="${g.id}">Resurrect</button>
    </li>`).join('') : '';
  $('#banishedEmpty').hidden = banished.length > 0;
  const saved = banished.reduce((s, g) => s + exorcismSavings(g), 0);
  $('#banishedTotal').textContent = banished.length
    ? `Total saved by banishments: ${money(saved)} every year.`
    : '';
}

$('#ghostForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const g = {
    id: uid(),
    name: $('#ghostName').value.trim(),
    amount: Number($('#ghostAmount').value),
    period: $('#ghostPeriod').value,
    nextCharge: $('#ghostNext').value,
    category: $('#ghostCategory').value,
    status: 'active',
  };
  const errors = validateGhost(g);
  if (errors.length) {
    const el = $('#ghostError');
    el.textContent = errors.join(' ');
    el.hidden = false;
    return;
  }
  $('#ghostError').hidden = true;
  state.subscriptions.push(g);
  saveState(state);
  e.target.reset();
  $('#ghostNext').value = todayISO();
  render();
  toast(`A new ghost stirs: ${g.name}.`);
});

/* exorcise / resurrect / delete — delegated clicks */
document.addEventListener('click', (e) => {
  const delTx = e.target.closest('[data-del-tx]');
  if (delTx) {
    state.transactions = state.transactions.filter((t) => t.id !== delTx.dataset.delTx);
    saveState(state);
    render();
    toast('Transaction removed from the ledger.');
    return;
  }
  const ex = e.target.closest('[data-exorcise]');
  if (ex) {
    const g = state.subscriptions.find((x) => x.id === ex.dataset.exorcise);
    if (!g) return;
    pendingExorcismId = g.id;
    $('#confirmText').textContent = `Banishing "${g.name}" saves you ${money(exorcismSavings(g))} every year. The ghost will stop charging you — are you sure?`;
    $('#confirmOverlay').hidden = false;
    return;
  }
  const res = e.target.closest('[data-resurrect]');
  if (res) {
    const g = state.subscriptions.find((x) => x.id === res.dataset.resurrect);
    if (!g) return;
    g.status = 'active';
    delete g.banishedAt;
    saveState(state);
    render();
    toast(`"${g.name}" has returned from the grave.`);
  }
});

$('#confirmYes').addEventListener('click', () => {
  const g = state.subscriptions.find((x) => x.id === pendingExorcismId);
  $('#confirmOverlay').hidden = true;
  if (!g) return;
  const row = document.querySelector(`[data-ghost="${g.id}"]`);
  if (row) row.classList.add('exorcised');
  setTimeout(() => {
    g.status = 'banished';
    g.banishedAt = todayISO();
    saveState(state);
    render();
    toast(`👻 ${g.name} exorcised! You save ${money(exorcismSavings(g))} every year.`);
  }, 450);
});
$('#confirmNo').addEventListener('click', () => {
  $('#confirmOverlay').hidden = true;
  pendingExorcismId = null;
});
$('#confirmOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    e.currentTarget.hidden = true;
    pendingExorcismId = null;
  }
});

/* ---------------- mansion ---------------- */

function renderMansion() {
  const month = monthKey(todayISO());
  const totals = categoryTotals(state.transactions, month);
  $('#roomGrid').innerHTML = CATEGORIES.map((c) => {
    const spent = totals[c.id] || 0;
    const limit = Number(state.budgets[c.id] || 0);
    const { pct, status, remaining } = budgetStatus(spent, limit);
    const statusLabel = status === 'unset' ? 'No budget set' : status;
    return `<div class="room ${status}">
      <h3>${esc(c.room)}</h3>
      <p class="room-name">${esc(c.name)} · spent ${money(spent)}${limit ? ` of ${money(limit)}` : ''}</p>
      <div class="bar" role="progressbar" aria-valuenow="${Math.round(Math.min(pct, 100))}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(c.name)} budget used">
        <div class="bar-fill" style="width:${Math.min(pct, 100)}%"></div>
      </div>
      <div class="room-numbers">
        <span class="room-status">${statusLabel}</span>
        <span>${limit ? `${Math.round(pct)}% · ${remaining >= 0 ? money(remaining) + ' left' : money(-remaining) + ' over'}` : 'set a budget below'}</span>
      </div>
      <div class="budget-edit">
        <input type="number" min="0" step="1" inputmode="decimal" value="${limit || ''}" placeholder="Monthly budget" aria-label="Monthly budget for ${esc(c.name)}" data-budget="${c.id}">
        <button class="btn" type="button" data-save-budget="${c.id}">Set</button>
      </div>
    </div>`;
  }).join('');
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-save-budget]');
  if (!btn) return;
  const id = btn.dataset.saveBudget;
  const input = document.querySelector(`[data-budget="${id}"]`);
  const value = Math.max(0, Number(input.value) || 0);
  state.budgets[id] = value;
  saveState(state);
  render();
  toast(`Budget for ${categoryById(id).room} set to ${money(value)} / month.`);
});

/* ---------------- header actions ---------------- */

$('#currencySelect').addEventListener('change', (e) => {
  state.currency = e.target.value;
  saveState(state);
  render();
});

$('#demoBtn').addEventListener('click', () => {
  if (state.seeded) {
    toast('Demo data is already haunting this mansion. Banish all data first to re-summon it.');
    return;
  }
  const demo = demoState();
  state.transactions = demo.transactions;
  state.subscriptions = demo.subscriptions;
  state.budgets = demo.budgets;
  state.seeded = true;
  saveState(state);
  render();
  toast('Demo data summoned. The mansion is alive — explore the ghosts!');
});

$('#exportBtn').addEventListener('click', () => {
  download('ghostbudget-export.json', JSON.stringify(state, null, 2));
  download('ghostbudget-transactions.csv', toCSV(state.transactions), 'text/csv');
  toast('Exported JSON + CSV. Check your downloads.');
});

$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    state = parseImport(text);
    state.seeded = true;
    saveState(state);
    $('#currencySelect').value = state.currency;
    render();
    toast('Import complete — the ledger has been restored.');
  } catch (err) {
    toast(`Import failed: ${err.message}`);
  }
  e.target.value = '';
});

$('#wipeBtn').addEventListener('click', () => {
  if (!confirm('Banish ALL GhostBudget data from this browser? This cannot be undone.')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = loadState();
  $('#currencySelect').value = state.currency;
  render();
  toast('All data banished. The mansion is empty.');
});

/* ---------------- init ---------------- */

function fillCategorySelects() {
  const opts = CATEGORIES.map((c) => `<option value="${c.id}">${c.name} — ${c.room}</option>`).join('');
  $('#txCategory').innerHTML = opts;
  $('#ghostCategory').innerHTML = opts;
  $('#filterCategory').innerHTML = `<option value="all">All rooms</option>${opts}`;
}

function render() {
  if (currentTab === 'overview') renderOverview();
  else if (currentTab === 'transactions') renderTransactions();
  else if (currentTab === 'ghosts') renderGhosts();
  else renderMansion();
  // keep the badge fresh on every tab
  $('#ghostCountBadge').textContent = String(ghostDrain(state.subscriptions).count);
}

fillCategorySelects();
$('#txDate').value = todayISO();
$('#ghostNext').value = todayISO();
$('#currencySelect').value = state.currency;
render();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is best-effort */ });
}
