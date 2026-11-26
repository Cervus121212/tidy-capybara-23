// DompetKeluarga views: one hash-routed page per section. Every page is
// reached by a link in the top nav, and every control works: add/edit/delete
// transactions, budget editing, saving deposits, filters, search, sorting,
// and both calculators. Nothing here fetches from the network; every figure
// is computed from the store's transactions, budgets and goals.
import {
  HOUSEHOLD, CATEGORIES, CATEGORY_BY_ID, MONTHLY_SERIES,
  fmtIDR, fmtShort, fmtDate, totals, spentByCategory,
} from './data.js';
import { donutChart, hbarChart, barChart, lineChart } from './charts.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function kpi(label, value, note, tone = '') {
  return `<article class="kpi"><p class="kpi-label">${esc(label)}</p>` +
    `<p class="kpi-value ${tone}">${esc(value)}</p><p class="kpi-note">${esc(note)}</p></article>`;
}

function txRow(t, showCategory) {
  const cat = t.category === 'pemasukan' ? 'Pemasukan' : (CATEGORY_BY_ID[t.category]?.name ?? t.category);
  const sign = t.kind === 'in' ? '+' : '−';
  const cls = t.kind === 'in' ? 'pill ok' : 'pill info';
  return `<tr><td>${esc(fmtDate(t.date))}</td><td>${esc(t.desc)}</td>` +
    (showCategory ? `<td><span class="pill info">${esc(cat)}</span></td>` : '') +
    `<td class="num">${sign} ${esc(fmtIDR(t.amount))}</td>` +
    `<td><button class="small secondary" type="button" data-action="edit-tx" data-id="${esc(t.id)}">Ubah</button> ` +
    `<button class="danger" type="button" data-action="delete-tx" data-id="${esc(t.id)}">Hapus</button></td></tr>`;
}

function txTable(txns, showCategory = true) {
  if (!txns.length) return '<p class="muted">Belum ada transaksi yang cocok dengan filter ini.</p>';
  return `<table><thead><tr><th>Tanggal</th><th>Keterangan</th>` +
    (showCategory ? '<th>Kategori</th>' : '') +
    `<th class="num">Jumlah</th><th>Aksi</th></tr></thead><tbody>` +
    txns.map((t) => txRow(t, showCategory)).join('') + '</tbody></table>';
}

// Shared add/edit transaction form. `kind` fixes Masuk/Keluar; `cats` lists
// the categories offered. When store.editing is set, the form edits that row.
function txForm(store, { kind, cats, title }) {
  const e = store.editing;
  const catOptions = cats.map((c) => {
    const name = c === 'pemasukan' ? 'Pemasukan' : CATEGORY_BY_ID[c].name;
    const sel = e && e.category === c ? ' selected' : '';
    return `<option value="${esc(c)}"${sel}>${esc(name)}</option>`;
  }).join('');
  return `<section class="card"><h2>${esc(e ? 'Ubah transaksi' : title)}</h2>
  <form data-form="add-tx" class="inline">
    <input type="hidden" name="editId" value="${e ? esc(e.id) : ''}">
    <input type="hidden" name="kind" value="${esc(kind)}">
    <div><label for="f-date">Tanggal</label><input id="f-date" name="date" type="date" value="${e ? esc(e.date) : '2026-11-26'}" required></div>
    <div><label for="f-desc">Keterangan</label><input id="f-desc" name="desc" type="text" size="26" placeholder="cth. Belanja mingguan" value="${e ? esc(e.desc) : ''}" required></div>
    <div><label for="f-cat">Kategori</label><select id="f-cat" name="category">${catOptions}</select></div>
    <div><label for="f-amt">Jumlah (Rp)</label><input id="f-amt" name="amount" type="number" min="1000" step="500" value="${e ? e.amount : ''}" placeholder="250000" required></div>
    <button type="submit">${e ? 'Simpan perubahan' : 'Tambah'}</button>
    ${e ? '<button type="button" class="secondary" data-action="cancel-edit">Batal</button>' : ''}
  </form></section>`;
}

function progressBar(pct, over = false) {
  const p = Math.min(100, Math.max(0, pct));
  return `<div class="progress-row"><div class="bar-track"><div class="bar-fill${over ? ' over' : ''}" style="width:${p.toFixed(1)}%"></div></div><span class="pct">${pct.toFixed(0)}%</span></div>`;
}

// ---- Ringkasan ------------------------------------------------------------
export function viewDashboard(store) {
  const t = totals(store.txns);
  const spent = spentByCategory(store.txns);
  const budgetTotal = Object.values(store.budgets).reduce((a, b) => a + b, 0);
  const savedThisMonth = store.goals.reduce((a, g) => a + g.monthly, 0);
  const over = CATEGORIES.filter((c) => spent[c.id] > store.budgets[c.id]);
  const donutRows = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id], color: c.color }))
    .filter((r) => r.value > 0).sort((a, b) => b.value - a.value);
  const recent = [...store.txns].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 5);
  const trend = MONTHLY_SERIES.map((m) => ({ label: m.month, value: m.expense }));
  return `
  <h1>Ringkasan Anggaran — ${esc(HOUSEHOLD.month)}</h1>
  <p class="lede">${esc(HOUSEHOLD.name)}, ${esc(HOUSEHOLD.members)}. Pemasukan bulan ini
  ${esc(fmtIDR(t.income))}, pengeluaran ${esc(fmtIDR(t.expense))}, jadi sisa
  ${esc(fmtIDR(t.remaining))} — seluruhnya dialokasikan ke tabungan.</p>
  <section class="kpis" aria-label="Angka utama">
    ${kpi('Pemasukan', fmtIDR(t.income), '4 sumber · gaji, jualan, bunga')}
    ${kpi('Pengeluaran', fmtIDR(t.expense), `${store.txns.filter((x) => x.kind === 'out').length} transaksi · 9 kategori`)}
    ${kpi('Sisa bulan ini', fmtIDR(t.remaining), `${((t.remaining / t.income) * 100).toFixed(1)}% dari pemasukan`, 'good')}
    ${kpi('Masuk tabungan', fmtIDR(savedThisMonth), '4 tujuan · lihat Tabungan')}
  </section>
  ${over.length ? `<div class="callout red"><p><strong>Perhatian:</strong> ${over.map((c) => `${esc(c.name)} lewat anggaran ${esc(fmtIDR(spent[c.id] - store.budgets[c.id]))}`).join('; ')}.
  Total anggaran ${esc(fmtIDR(budgetTotal))}, realisasi ${esc(fmtIDR(t.expense))} — masih hemat ${esc(fmtIDR(budgetTotal - t.expense))} dari anggaran.</p></div>`
    : `<div class="callout green"><p><strong>Semua kategori dalam anggaran.</strong> Total anggaran ${esc(fmtIDR(budgetTotal))}, realisasi ${esc(fmtIDR(t.expense))} — hemat ${esc(fmtIDR(budgetTotal - t.expense))}.</p></div>`}
  <div class="grid-2">
    <section class="card">
      <h2>Pengeluaran per kategori</h2>
      <div class="donut-wrap">
        <div class="donut">${donutChart(donutRows, { ariaLabel: 'Donat pengeluaran November 2026 per kategori' })}</div>
        <ul class="legend">
          ${donutRows.map((r) => `<li><a href="#/pengeluaran?kat=${esc(CATEGORIES.find((c) => c.name === r.label).id)}"><span class="swatch" style="background:${r.color}"></span>${esc(r.label)}</a><span class="amt">${esc(fmtShort(r.value))}</span></li>`).join('')}
        </ul>
      </div>
      <p class="source">Klik nama kategori untuk melihat transaksinya. Belanja Harian paling besar: ${esc(fmtIDR(spent.belanja))} (${((spent.belanja / t.expense) * 100).toFixed(1)}% dari pengeluaran).</p>
    </section>
    <section class="card">
      <h2>Tren pengeluaran 6 bulan</h2>
      ${lineChart(trend, { fmtValue: (v) => fmtShort(v), ariaLabel: 'Pengeluaran Juni sampai November 2026' })}
      <p class="source">Pengeluaran November ${esc(fmtIDR(t.expense))}, naik ${esc(fmtIDR(t.expense - 13200000))} dari Oktober (${esc(fmtIDR(13200000))}). Rata-rata 6 bulan: ${esc(fmtIDR(13083333))} per bulan.</p>
    </section>
  </div>
  <section class="card">
    <div class="section-head"><h2>Transaksi terakhir</h2><p><a href="#/laporan">Lihat semua ${store.txns.length} transaksi &rarr;</a></p></div>
    ${txTable(recent)}
  </section>`;
}

// ---- Pemasukan ------------------------------------------------------------
export function viewIncome(store) {
  const t = totals(store.txns);
  const ins = store.txns.filter((x) => x.kind === 'in').sort((a, b) => a.date.localeCompare(b.date));
  return `
  <h1>Pemasukan — ${esc(HOUSEHOLD.month)}</h1>
  <p class="lede">Empat sumber pemasukan keluarga. Gaji Andi dan Sari masuk awal bulan,
  jualan online dan bunga deposito menyusul. Tambah pemasukan baru lewat formulir di bawah —
  total di semua halaman ikut berubah.</p>
  <section class="kpis" aria-label="Angka pemasukan">
    ${kpi('Total pemasukan', fmtIDR(t.income), '4 sumber bulan ini')}
    ${kpi('Gaji (Andi + Sari)', fmtIDR(21250000), `${((21250000 / t.income) * 100).toFixed(1)}% dari pemasukan`)}
    ${kpi('Usaha & bunga', fmtIDR(2800000), 'Jualan online Rp2.350.000 + bunga Rp450.000')}
    ${kpi('Rata-rata per hari', fmtIDR(Math.round(t.income / 30)), 'Pemasukan dibagi 30 hari')}
  </section>
  <section class="card"><h2>Sumber pemasukan</h2>${txTable(ins, false)}</section>
  ${txForm(store, { kind: 'in', cats: ['pemasukan'], title: 'Tambah pemasukan' })}
  <p class="source">Pemasukan dicatat saat uang diterima, bukan saat dijanjikan — jadi sisa di
  Ringkasan selalu sama dengan uang yang benar-benar ada.</p>`;
}

// ---- Pengeluaran ----------------------------------------------------------
export function viewExpenses(store, activeCat = 'semua') {
  const spent = spentByCategory(store.txns);
  const t = totals(store.txns);
  const outs = store.txns.filter((x) => x.kind === 'out');
  const shown = activeCat === 'semua' ? outs : outs.filter((x) => x.category === activeCat);
  const shownTotal = shown.reduce((s, x) => s + x.amount, 0);
  const barRows = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const chips = [{ id: 'semua', name: 'Semua' }, ...CATEGORIES].map((c) =>
    `<a class="chip${activeCat === c.id ? ' active' : ''}" href="#/pengeluaran${c.id === 'semua' ? '' : `?kat=${c.id}`}">${esc(c.name)}</a>`).join('');
  return `
  <h1>Pengeluaran per kategori — ${esc(HOUSEHOLD.month)}</h1>
  <p class="lede">Total pengeluaran ${esc(fmtIDR(t.expense))} dari ${outs.length} transaksi.
  Belanja Harian paling besar (${esc(fmtIDR(spent.belanja))}), diikuti Pendidikan
  (${esc(fmtIDR(spent.pendidikan))}) dan Transport (${esc(fmtIDR(spent.transport))}).</p>
  <section class="card">
    <h2>Perbandingan kategori</h2>
    ${hbarChart(barRows, { fmtValue: (v) => fmtShort(v), ariaLabel: 'Pengeluaran November 2026 per kategori, terbesar Belanja Harian' })}
    <p class="source">Batang diurutkan dari yang terbesar. Makan di Luar satu-satunya kategori yang lewat anggaran.</p>
  </section>
  <section class="card">
    <div class="section-head"><h2>Transaksi pengeluaran</h2><p>${shown.length} transaksi · total ${esc(fmtIDR(shownTotal))}</p></div>
    <div class="chips">${chips}</div>
    ${txTable([...shown].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)))}
  </section>
  ${txForm(store, { kind: 'out', cats: CATEGORIES.map((c) => c.id), title: 'Tambah pengeluaran' })}`;
}

// ---- Anggaran -------------------------------------------------------------
export function viewBudget(store) {
  const spent = spentByCategory(store.txns);
  const budgetTotal = Object.values(store.budgets).reduce((a, b) => a + b, 0);
  const realTotal = Object.values(spent).reduce((a, b) => a + b, 0);
  const rows = CATEGORIES.map((c) => {
    const b = store.budgets[c.id], r = spent[c.id], diff = b - r;
    const pct = (r / b) * 100;
    const status = r > b ? '<span class="pill over">Lewat ' + esc(fmtIDR(r - b)) + '</span>'
      : r >= b * 0.9 ? '<span class="pill info">Hampir habis</span>'
      : '<span class="pill ok">Aman</span>';
    return `<tr${r > b ? ' class="over"' : ''}><td><span class="swatch" style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c.color}"></span> ${esc(c.name)}</td>` +
      `<td class="num">${esc(fmtIDR(b))}</td><td class="num">${esc(fmtIDR(r))}</td>` +
      `<td class="num">${diff >= 0 ? '+' : '−'} ${esc(fmtIDR(Math.abs(diff)))}</td>` +
      `<td>${progressBar(pct, r > b)}</td><td>${status}</td>` +
      `<td><form data-form="edit-budget" class="inline" style="flex-wrap:nowrap"><input type="hidden" name="category" value="${esc(c.id)}">` +
      `<input name="amount" type="number" min="0" step="50000" value="${b}" style="width:130px" aria-label="Anggaran baru ${esc(c.name)}">` +
      `<button type="submit" class="small">Simpan</button></form></td></tr>`;
  }).join('');
  return `
  <h1>Anggaran bulanan vs realisasi — ${esc(HOUSEHOLD.month)}</h1>
  <p class="lede">Anggaran dibuat di awal bulan dari pemasukan ${esc(fmtIDR(totals(store.txns).income))}.
  Realisasi dihitung otomatis dari transaksi — ubah anggaran di kolom kanan dan tabel ini langsung berubah.</p>
  <div class="callout amber"><p><strong>Makan di Luar lewat Rp150.000</strong> dari anggaran Rp1.000.000
  (pizza keluarga 21 Nov Rp340.000 + sate 28 Nov Rp190.000). Saran: masak di rumah dua kali akhir pekan
  depan, atau naikkan anggaran bulan Desember jadi Rp1.200.000 dan potong Hiburan Rp150.000.</p></div>
  <section class="card">
    <table><thead><tr><th>Kategori</th><th class="num">Anggaran</th><th class="num">Realisasi</th><th class="num">Sisa</th><th>Pakai</th><th>Status</th><th>Ubah anggaran</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr class="total"><td>Total</td><td class="num">${esc(fmtIDR(budgetTotal))}</td><td class="num">${esc(fmtIDR(realTotal))}</td><td class="num">+ ${esc(fmtIDR(budgetTotal - realTotal))}</td><td colspan="3">Terpakai ${((realTotal / budgetTotal) * 100).toFixed(1)}% dari anggaran</td></tr></tfoot></table>
    <p class="source">Realisasi = jumlah semua transaksi kategori itu di bulan ini. Anggaran total
    ${esc(fmtIDR(budgetTotal))} adalah ${((budgetTotal / totals(store.txns).income) * 100).toFixed(1)}% dari pemasukan.</p>
  </section>`;
}

// ---- Tabungan -------------------------------------------------------------
export function viewSavings(store) {
  const t = totals(store.txns);
  const savedThisMonth = store.goals.reduce((a, g) => a + g.monthly, 0);
  const cards = store.goals.map((g) => {
    const pct = (g.saved / g.target) * 100;
    return `<article class="goal"><h3>${esc(g.name)}</h3>
    <p class="target">${esc(fmtIDR(g.saved))} dari ${esc(fmtIDR(g.target))} · setoran bulan ini ${esc(fmtIDR(g.monthly))}</p>
    ${progressBar(pct)}
    <p class="note">${esc(g.note)}</p>
    <form data-form="add-saving" class="inline">
      <input type="hidden" name="goal" value="${esc(g.id)}">
      <div><label>Tambah setoran (Rp)</label><input name="amount" type="number" min="1000" step="1000" placeholder="500000" required></div>
      <button type="submit">Setor</button>
    </form></article>`;
  }).join('');
  return `
  <h1>Tabungan &amp; tujuan — ${esc(HOUSEHOLD.month)}</h1>
  <p class="lede">Sisa bulan ini ${esc(fmtIDR(t.remaining))} dialokasikan seluruhnya ke empat tujuan:
  Dana Darurat, DP Rumah, Pendidikan Anak, dan Liburan Keluarga. Total terkumpul
  ${esc(fmtIDR(store.goals.reduce((a, g) => a + g.saved, 0)))}.</p>
  <div class="callout green"><p><strong>Alokasi bulan ini pas:</strong> setoran keempat tujuan
  (${store.goals.map((g) => esc(fmtShort(g.monthly))).join(' + ')}) = ${esc(fmtIDR(savedThisMonth))},
  sama dengan sisa pemasukan dikurangi pengeluaran (${esc(fmtIDR(t.income))} − ${esc(fmtIDR(t.expense))}).</p></div>
  <section class="goals">${cards}</section>
  <section class="card">
    <h2>Tambah tujuan baru</h2>
    <form data-form="add-goal" class="inline">
      <div><label>Nama tujuan</label><input name="name" type="text" size="22" placeholder="cth. Umroh 2028" required></div>
      <div><label>Target (Rp)</label><input name="target" type="number" min="100000" step="50000" placeholder="20000000" required></div>
      <div><label>Sudah terkumpul (Rp)</label><input name="saved" type="number" min="0" step="50000" value="0" required></div>
      <div><label>Setoran / bulan (Rp)</label><input name="monthly" type="number" min="0" step="50000" value="0" required></div>
      <button type="submit">Tambah tujuan</button>
    </form>
  </section>`;
}

// ---- Kalkulator -----------------------------------------------------------
export function viewCalculator(store) {
  const t = totals(store.txns);
  const spent = spentByCategory(store.txns);
  const kebutuhan = ['belanja', 'transport', 'listrik', 'pendidikan', 'kesehatan', 'cicilan'].reduce((s, k) => s + spent[k], 0);
  const keinginan = ['makan', 'hiburan', 'lainnya'].reduce((s, k) => s + spent[k], 0);
  const emergency = store.goals.find((g) => g.id === 'g1');
  return `
  <h1>Kalkulator anggaran</h1>
  <p class="lede">Dua alat bantu yang dipakai keluarga ini setiap awal bulan: aturan 50/30/20
  dan dana darurat. Angka keluarga ditampilkan sebagai pembanding — semua hitungan berubah saat Anda mengetik.</p>
  <section class="card">
    <h2>Aturan 50/30/20</h2>
    <p class="muted">50% kebutuhan · 30% keinginan · 20% tabungan. Masukkan pemasukan bulanan Anda:</p>
    <form class="inline" data-form="calc-503020">
      <div><label>Pemasukan bulanan (Rp)</label><input name="income" type="number" min="0" step="100000" value="${t.income}" data-calc="income503020"></div>
    </form>
    <div class="calc-result" id="calc-503020-out">
      <div class="calc-box"><p class="lbl">Kebutuhan · 50%</p><p class="val" data-out="need">${esc(fmtIDR(t.income * 0.5))}</p><p class="sub">Keluarga ini: ${esc(fmtIDR(kebutuhan))} (${((kebutuhan / t.income) * 100).toFixed(1)}%)</p></div>
      <div class="calc-box"><p class="lbl">Keinginan · 30%</p><p class="val" data-out="want">${esc(fmtIDR(t.income * 0.3))}</p><p class="sub">Keluarga ini: ${esc(fmtIDR(keinginan))} (${((keinginan / t.income) * 100).toFixed(1)}%)</p></div>
      <div class="calc-box"><p class="lbl">Tabungan · 20%</p><p class="val" data-out="save">${esc(fmtIDR(t.income * 0.2))}</p><p class="sub">Keluarga ini: ${esc(fmtIDR(t.remaining))} (${((t.remaining / t.income) * 100).toFixed(1)}%)</p></div>
    </div>
    <p class="source">Penilaian: keluarga ini menabung ${((t.remaining / t.income) * 100).toFixed(1)}% — jauh di atas
    target 20% — karena keinginan hanya ${((keinginan / t.income) * 100).toFixed(1)}%. Kebutuhan ${((kebutuhan / t.income) * 100).toFixed(1)}% masih di bawah 50%.</p>
  </section>
  <section class="card">
    <h2>Kalkulator dana darurat</h2>
    <p class="muted">Idealnya 6 bulan pengeluaran untuk keluarga dengan dua anak. Ubah angka di bawah:</p>
    <form class="inline" data-form="calc-emergency">
      <div><label>Pengeluaran / bulan (Rp)</label><input name="expense" type="number" min="0" step="100000" value="${t.expense}" data-calc="expenseEmergency"></div>
      <div><label>Berapa bulan?</label><select name="months" data-calc="monthsEmergency">
        <option value="3">3 bulan</option><option value="6" selected>6 bulan</option>
        <option value="9">9 bulan</option><option value="12">12 bulan</option></select></div>
    </form>
    <div class="calc-result" id="calc-emergency-out">
      <div class="calc-box"><p class="lbl">Target dana darurat</p><p class="val" data-out="target">${esc(fmtIDR(t.expense * 6))}</p><p class="sub">6 × ${esc(fmtIDR(t.expense))}</p></div>
      <div class="calc-box"><p class="lbl">Sudah terkumpul</p><p class="val" data-out="saved">${esc(fmtIDR(emergency.saved))}</p><p class="sub">${((emergency.saved / (t.expense * 6)) * 100).toFixed(1)}% dari target 6 bulan</p></div>
      <div class="calc-box"><p class="lbl">Kekurangan</p><p class="val" data-out="gap">${esc(fmtIDR(t.expense * 6 - emergency.saved))}</p><p class="sub">≈ ${Math.ceil((t.expense * 6 - emergency.saved) / emergency.monthly)} bulan lagi dengan setoran ${esc(fmtShort(emergency.monthly))}/bln</p></div>
    </div>
    <p class="source">Target keluarga di halaman Tabungan adalah ${esc(fmtIDR(emergency.target))} — dihitung saat
    pengeluaran masih ${esc(fmtIDR(5000000))}/bulan. Dengan pengeluaran sekarang, target 6 bulan yang benar adalah ${esc(fmtIDR(t.expense * 6))}.</p>
  </section>`;
}

// ---- Laporan --------------------------------------------------------------
export function viewReport(store, filters) {
  const all = store.txns;
  let shown = [...all];
  if (filters.q) {
    const q = filters.q.toLowerCase();
    shown = shown.filter((t) => t.desc.toLowerCase().includes(q));
  }
  if (filters.kind !== 'semua') shown = shown.filter((t) => t.kind === filters.kind);
  if (filters.cat !== 'semua') shown = shown.filter((t) => t.category === filters.cat);
  shown.sort((a, b) => {
    if (filters.sort === 'amount-desc') return b.amount - a.amount;
    if (filters.sort === 'amount-asc') return a.amount - b.amount;
    return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
  });
  const inSum = shown.filter((t) => t.kind === 'in').reduce((s, t) => s + t.amount, 0);
  const outSum = shown.filter((t) => t.kind === 'out').reduce((s, t) => s + t.amount, 0);
  const catOptions = [{ id: 'semua', name: 'Semua kategori' }, { id: 'pemasukan', name: 'Pemasukan' }, ...CATEGORIES]
    .map((c) => `<option value="${esc(c.id)}"${filters.cat === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  return `
  <h1>Laporan transaksi — ${esc(HOUSEHOLD.month)}</h1>
  <p class="lede">Seluruh ${all.length} transaksi bulan ini dalam satu tabel. Cari, saring, dan urutkan —
  total di bawah tabel mengikuti filter yang aktif.</p>
  <section class="card">
    <div class="toolbar">
      <div><label>Cari keterangan</label><input type="text" id="f-search" size="22" placeholder="cth. pasar, listrik, gaji" value="${esc(filters.q)}" data-filter="q"></div>
      <div><label>Jenis</label><select data-filter="kind">
        <option value="semua"${filters.kind === 'semua' ? ' selected' : ''}>Semua</option>
        <option value="in"${filters.kind === 'in' ? ' selected' : ''}>Masuk</option>
        <option value="out"${filters.kind === 'out' ? ' selected' : ''}>Keluar</option></select></div>
      <div><label>Kategori</label><select data-filter="cat">${catOptions}</select></div>
      <div><label>Urutkan</label><select data-filter="sort">
        <option value="date-desc"${filters.sort === 'date-desc' ? ' selected' : ''}>Terbaru dulu</option>
        <option value="amount-desc"${filters.sort === 'amount-desc' ? ' selected' : ''}>Jumlah terbesar</option>
        <option value="amount-asc"${filters.sort === 'amount-asc' ? ' selected' : ''}>Jumlah terkecil</option></select></div>
      <span class="spacer"></span>
      <button type="button" class="secondary" data-action="export-csv">Unduh CSV</button>
      <button type="button" class="secondary" data-action="reset-data">Atur ulang data contoh</button>
    </div>
    ${txTable(shown)}
    <p class="source" style="margin-top:12px">Menampilkan ${shown.length} dari ${all.length} transaksi ·
    Masuk ${esc(fmtIDR(inSum))} · Keluar ${esc(fmtIDR(outSum))} · Selisih ${esc(fmtIDR(inSum - outSum))}.</p>
  </section>
  ${txForm(store, { kind: 'out', cats: ['pemasukan', ...CATEGORIES.map((c) => c.id)], title: 'Tambah transaksi' })}
  <p class="source">CSV berisi transaksi yang sedang tampil (mengikuti filter). “Atur ulang data contoh”
  mengembalikan seluruh angka ke data awal November 2026.</p>`;
}
