// DompetKeluarga main: hash router + store. The store starts from data.js
// and persists the user's own edits in this browser's localStorage only —
// nothing leaves the machine. A fresh browser shows the November 2026
// example data exactly as data.js defines it.
import { TRANSACTIONS, BUDGETS, GOALS } from './data.js';
import {
  viewDashboard, viewIncome, viewExpenses, viewBudget, viewSavings,
  viewCalculator, viewReport,
} from './views.js';

const STORE_KEY = 'dompetkeluarga-v1';
const page = document.getElementById('page');

const store = {
  txns: structuredClone(TRANSACTIONS),
  budgets: { ...BUDGETS },
  goals: structuredClone(GOALS),
  editing: null,
};

function saveStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ txns: store.txns, budgets: store.budgets, goals: store.goals }));
  } catch { /* private mode: edits still work for this visit */ }
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.txns) && data.txns.length) store.txns = data.txns;
    if (data.budgets) store.budgets = { ...BUDGETS, ...data.budgets };
    if (Array.isArray(data.goals) && data.goals.length) store.goals = data.goals;
  } catch { /* corrupt saved data: keep the example */ }
}

function resetStore() {
  store.txns = structuredClone(TRANSACTIONS);
  store.budgets = { ...BUDGETS };
  store.goals = structuredClone(GOALS);
  store.editing = null;
  try { localStorage.removeItem(STORE_KEY); } catch { /* ignore */ }
}

// Report filters live in the URL hash so a filtered view is a real link.
let reportFilters = { q: '', kind: 'semua', cat: 'semua', sort: 'date-desc' };

function route() {
  const raw = location.hash.slice(1) || '/';
  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query || '');
  let html = '';
  if (path === '/' || path === '') html = viewDashboard(store);
  else if (path === '/pemasukan') html = viewIncome(store);
  else if (path === '/pengeluaran') html = viewExpenses(store, params.get('kat') || 'semua');
  else if (path === '/anggaran') html = viewBudget(store);
  else if (path === '/tabungan') html = viewSavings(store);
  else if (path === '/kalkulator') html = viewCalculator(store);
  else if (path === '/laporan') html = viewReport(store, reportFilters);
  else html = viewDashboard(store);
  page.innerHTML = html;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const base = a.getAttribute('data-nav');
    a.classList.toggle('active', path === base || (base === '/' && (path === '/' || path === '')));
  });
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  store.editing = null;
  route();
}

// ---- Event wiring (delegation: views are re-rendered on every change) -----
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  const id = el.getAttribute('data-id');
  if (action === 'delete-tx') {
    const t = store.txns.find((x) => x.id === id);
    if (t && confirm(`Hapus transaksi "${t.desc}" (${t.amount.toLocaleString('id-ID')})?`)) {
      store.txns = store.txns.filter((x) => x.id !== id);
      saveStore();
      rerender();
    }
  } else if (action === 'edit-tx') {
    store.editing = store.txns.find((x) => x.id === id) || null;
    route();
    const form = document.querySelector('[data-form="add-tx"]');
    if (form) form.scrollIntoView({ block: 'center' });
  } else if (action === 'cancel-edit') {
    store.editing = null;
    route();
  } else if (action === 'reset-data') {
    if (confirm('Kembalikan semua angka ke data contoh November 2026? Perubahan Anda akan hilang.')) {
      resetStore();
      rerender();
    }
  } else if (action === 'export-csv') {
    const rows = [['tanggal', 'keterangan', 'kategori', 'jenis', 'jumlah']];
    const q = reportFilters.q.toLowerCase();
    for (const t of store.txns) {
      if (reportFilters.q && !t.desc.toLowerCase().includes(q)) continue;
      if (reportFilters.kind !== 'semua' && t.kind !== reportFilters.kind) continue;
      if (reportFilters.cat !== 'semua' && t.category !== reportFilters.cat) continue;
      rows.push([t.date, `"${t.desc.replace(/"/g, '""')}"`, t.category, t.kind === 'in' ? 'masuk' : 'keluar', t.amount]);
    }
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dompetkeluarga-november-2026.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
});

document.addEventListener('submit', (ev) => {
  const form = ev.target.closest('[data-form]');
  if (!form) return;
  ev.preventDefault();
  const kind = form.getAttribute('data-form');
  const data = new FormData(form);
  if (kind === 'add-tx') {
    const amount = Math.round(Number(data.get('amount')));
    const desc = String(data.get('desc') || '').trim();
    if (!desc || !(amount > 0)) return;
    const editId = String(data.get('editId') || '');
    if (editId) store.txns = store.txns.filter((x) => x.id !== editId);
    store.txns.push({
      id: editId || `u${Date.now().toString(36)}`,
      date: String(data.get('date') || '2026-11-26'),
      desc,
      category: String(data.get('category') || 'lainnya'),
      kind: String(data.get('kind') || 'out'),
      amount,
    });
    saveStore();
    rerender();
  } else if (kind === 'edit-budget') {
    const cat = String(data.get('category'));
    const amount = Math.round(Number(data.get('amount')));
    if (cat in store.budgets && amount >= 0) {
      store.budgets[cat] = amount;
      saveStore();
      rerender();
    }
  } else if (kind === 'add-saving') {
    const goal = store.goals.find((g) => g.id === String(data.get('goal')));
    const amount = Math.round(Number(data.get('amount')));
    if (goal && amount > 0) {
      goal.saved += amount;
      goal.monthly += amount;
      saveStore();
      rerender();
    }
  } else if (kind === 'add-goal') {
    const name = String(data.get('name') || '').trim();
    const target = Math.round(Number(data.get('target')));
    if (name && target > 0) {
      store.goals.push({
        id: `g${Date.now().toString(36)}`,
        name,
        target,
        saved: Math.max(0, Math.round(Number(data.get('saved')))),
        monthly: Math.max(0, Math.round(Number(data.get('monthly')))),
        note: `Target ${target.toLocaleString('id-ID')} — dibuat sendiri.`,
      });
      saveStore();
      rerender();
    }
  }
});

// Report filters + calculators update live, without a page reload.
document.addEventListener('input', (ev) => {
  const el = ev.target;
  if (el.matches('[data-filter]')) {
    reportFilters[el.getAttribute('data-filter')] = el.value;
    if (location.hash.startsWith('#/laporan')) route();
  }
  if (el.matches('[data-calc="income503020"]')) {
    const income = Math.max(0, Number(el.value) || 0);
    const fmt = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
    const set = (key, val) => {
      const node = document.querySelector(`[data-out="${key}"]`);
      if (node) node.textContent = val;
    };
    set('need', fmt(income * 0.5));
    set('want', fmt(income * 0.3));
    set('save', fmt(income * 0.2));
  }
  if (el.matches('[data-calc="expenseEmergency"], [data-calc="monthsEmergency"]')) {
    const expenseInput = document.querySelector('[data-calc="expenseEmergency"]');
    const monthsInput = document.querySelector('[data-calc="monthsEmergency"]');
    const expense = Math.max(0, Number(expenseInput?.value) || 0);
    const months = Number(monthsInput?.value) || 6;
    const saved = 18500000;
    const monthly = 3000000;
    const target = expense * months;
    const fmt = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
    const set = (key, val) => {
      const node = document.querySelector(`[data-out="${key}"]`);
      if (node) node.textContent = val;
    };
    set('target', fmt(target));
    set('saved', fmt(saved));
    set('gap', fmt(Math.max(0, target - saved)));
    const sub = document.querySelector('[data-out="gap"]')?.closest('.calc-box')?.querySelector('.sub');
    if (sub) sub.textContent = `≈ ${Math.max(0, Math.ceil((target - saved) / monthly))} bulan lagi dengan setoran Rp3 jt/bln`;
    const savedSub = document.querySelector('[data-out="saved"]')?.closest('.calc-box')?.querySelector('.sub');
    if (savedSub) savedSub.textContent = `${target > 0 ? ((saved / target) * 100).toFixed(1) : '0'}% dari target ${months} bulan`;
    const targetSub = document.querySelector('[data-out="target"]')?.closest('.calc-box')?.querySelector('.sub');
    if (targetSub) targetSub.textContent = `${months} × ${fmt(expense)}`;
  }
});

loadStore();
window.addEventListener('hashchange', () => {
  store.editing = null;
  route();
});
route();
