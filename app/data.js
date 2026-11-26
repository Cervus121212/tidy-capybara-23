// DompetKeluarga — data: satu sumber kebenaran untuk seluruh situs.
// Keluarga Prasetyo (fiktif), Jakarta Selatan, November 2026. Semua angka di
// situs ini dihitung dari TRANSACTIONS di bawah: total pemasukan, total
// pengeluaran per kategori, sisa, dan realisasi anggaran selalu konsisten
// karena semuanya dijumlah dari daftar yang sama. Anggaran dan tabungan
// adalah angka rencana keluarga ini, bukan data orang sungguhan.

export const HOUSEHOLD = {
  name: 'Keluarga Prasetyo',
  members: 'Andi (ayah) · Sari (ibu) · Dimas (12) · Nia (8)',
  city: 'Jakarta Selatan',
  month: 'November 2026',
  monthShort: 'Nov 2026',
  note: 'Data contoh keluarga fiktif untuk belajar mengatur anggaran rumah tangga.',
};

// Kategori pengeluaran. `kind` membedakan kebutuhan, keinginan, dan cicilan
// (dipakai kalkulator 50/30/20).
export const CATEGORIES = [
  { id: 'belanja', name: 'Belanja Harian', kind: 'kebutuhan', color: '#15803d' },
  { id: 'makan', name: 'Makan di Luar', kind: 'keinginan', color: '#d97706' },
  { id: 'transport', name: 'Transport', kind: 'kebutuhan', color: '#0369a1' },
  { id: 'listrik', name: 'Listrik & Air', kind: 'kebutuhan', color: '#ca8a04' },
  { id: 'pendidikan', name: 'Pendidikan', kind: 'kebutuhan', color: '#7c3aed' },
  { id: 'kesehatan', name: 'Kesehatan', kind: 'kebutuhan', color: '#db2777' },
  { id: 'hiburan', name: 'Hiburan', kind: 'keinginan', color: '#0891b2' },
  { id: 'cicilan', name: 'Cicilan', kind: 'kebutuhan', color: '#475569' },
  { id: 'lainnya', name: 'Lainnya', kind: 'keinginan', color: '#94a33c' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// Anggaran bulanan per kategori (Rp). Realisasi dihitung dari TRANSACTIONS.
export const BUDGETS = {
  belanja: 4500000,
  makan: 1000000,
  transport: 2000000,
  listrik: 1000000,
  pendidikan: 2500000,
  kesehatan: 800000,
  hiburan: 900000,
  cicilan: 1250000,
  lainnya: 600000,
};

// Transaksi November 2026. Pemasukan berkategori 'pemasukan'.
// Jumlah per kategori (dijumlah dari baris-baris ini):
// belanja 4.200.000 · makan 1.150.000 · transport 1.850.000 · listrik 950.000
// pendidikan 2.400.000 · kesehatan 600.000 · hiburan 750.000 · cicilan 1.250.000
// lainnya 450.000 → total pengeluaran 13.600.000; pemasukan 24.050.000;
// sisa 10.450.000, seluruhnya dialokasikan ke tabungan bulan ini.
export const TRANSACTIONS = [
  // --- Pemasukan ---
  { id: 't01', date: '2026-11-03', desc: 'Gaji Andi — karyawan swasta', category: 'pemasukan', kind: 'in', amount: 12500000 },
  { id: 't02', date: '2026-11-05', desc: 'Gaji Sari — guru dan les privat', category: 'pemasukan', kind: 'in', amount: 8750000 },
  { id: 't03', date: '2026-11-18', desc: 'Jualan online — toko Sari', category: 'pemasukan', kind: 'in', amount: 2350000 },
  { id: 't04', date: '2026-11-20', desc: 'Bunga deposito', category: 'pemasukan', kind: 'in', amount: 450000 },
  // --- Belanja Harian ---
  { id: 't05', date: '2026-11-02', desc: 'Pasar Minggu — sayur & lauk', category: 'belanja', kind: 'out', amount: 385000 },
  { id: 't06', date: '2026-11-05', desc: 'Super Indo — beras & kebutuhan dapur', category: 'belanja', kind: 'out', amount: 642000 },
  { id: 't07', date: '2026-11-09', desc: 'Pasar Minggu — sayur & lauk', category: 'belanja', kind: 'out', amount: 410000 },
  { id: 't08', date: '2026-11-12', desc: 'Super Indo — minyak, telur & susu', category: 'belanja', kind: 'out', amount: 588000 },
  { id: 't09', date: '2026-11-16', desc: 'Pasar Minggu — sayur & lauk', category: 'belanja', kind: 'out', amount: 375000 },
  { id: 't10', date: '2026-11-19', desc: 'Super Indo — beras & kebutuhan dapur', category: 'belanja', kind: 'out', amount: 655000 },
  { id: 't11', date: '2026-11-23', desc: 'Pasar Minggu — sayur & lauk', category: 'belanja', kind: 'out', amount: 398000 },
  { id: 't12', date: '2026-11-26', desc: 'Super Indo — stok mingguan', category: 'belanja', kind: 'out', amount: 747000 },
  // --- Makan di Luar ---
  { id: 't13', date: '2026-11-07', desc: 'Warteg Bahari — makan siang', category: 'makan', kind: 'out', amount: 85000 },
  { id: 't14', date: '2026-11-08', desc: 'Ayam geprek — makan malam', category: 'makan', kind: 'out', amount: 120000 },
  { id: 't15', date: '2026-11-14', desc: 'Bakso & es teh — jajan sore', category: 'makan', kind: 'out', amount: 95000 },
  { id: 't16', date: '2026-11-15', desc: 'Nasi Padang — makan keluarga', category: 'makan', kind: 'out', amount: 210000 },
  { id: 't17', date: '2026-11-21', desc: 'Pizza keluarga — akhir pekan', category: 'makan', kind: 'out', amount: 340000 },
  { id: 't18', date: '2026-11-22', desc: 'Kopi & roti — sarapan luar', category: 'makan', kind: 'out', amount: 110000 },
  { id: 't19', date: '2026-11-28', desc: 'Sate ayam — makan malam', category: 'makan', kind: 'out', amount: 190000 },
  // --- Transport ---
  { id: 't20', date: '2026-11-03', desc: 'Bensin motor', category: 'transport', kind: 'out', amount: 150000 },
  { id: 't21', date: '2026-11-06', desc: 'Tol & parkir kantor', category: 'transport', kind: 'out', amount: 220000 },
  { id: 't22', date: '2026-11-10', desc: 'Bensin mobil', category: 'transport', kind: 'out', amount: 350000 },
  { id: 't23', date: '2026-11-13', desc: 'KRL & ojek online', category: 'transport', kind: 'out', amount: 180000 },
  { id: 't24', date: '2026-11-17', desc: 'Bensin motor', category: 'transport', kind: 'out', amount: 150000 },
  { id: 't25', date: '2026-11-20', desc: 'Tol & parkir kantor', category: 'transport', kind: 'out', amount: 240000 },
  { id: 't26', date: '2026-11-24', desc: 'Bensin mobil', category: 'transport', kind: 'out', amount: 350000 },
  { id: 't27', date: '2026-11-27', desc: 'KRL & ojek online', category: 'transport', kind: 'out', amount: 210000 },
  // --- Listrik & Air ---
  { id: 't28', date: '2026-11-04', desc: 'Token listrik', category: 'listrik', kind: 'out', amount: 500000 },
  { id: 't29', date: '2026-11-11', desc: 'Air PAM', category: 'listrik', kind: 'out', amount: 180000 },
  { id: 't30', date: '2026-11-18', desc: 'Token listrik', category: 'listrik', kind: 'out', amount: 270000 },
  // --- Pendidikan ---
  { id: 't31', date: '2026-11-01', desc: 'SPP Dimas — kelas 7', category: 'pendidikan', kind: 'out', amount: 1200000 },
  { id: 't32', date: '2026-11-01', desc: 'SPP Nia — kelas 3', category: 'pendidikan', kind: 'out', amount: 800000 },
  { id: 't33', date: '2026-11-09', desc: 'Buku & alat tulis', category: 'pendidikan', kind: 'out', amount: 240000 },
  { id: 't34', date: '2026-11-16', desc: 'Les matematika Dimas', category: 'pendidikan', kind: 'out', amount: 160000 },
  // --- Kesehatan ---
  { id: 't35', date: '2026-11-12', desc: 'Puskesmas & obat', category: 'kesehatan', kind: 'out', amount: 250000 },
  { id: 't36', date: '2026-11-25', desc: 'Vitamin & masker', category: 'kesehatan', kind: 'out', amount: 350000 },
  // --- Hiburan ---
  { id: 't37', date: '2026-11-08', desc: 'Langganan streaming', category: 'hiburan', kind: 'out', amount: 149000 },
  { id: 't38', date: '2026-11-15', desc: 'Bioskop keluarga', category: 'hiburan', kind: 'out', amount: 380000 },
  { id: 't39', date: '2026-11-22', desc: 'Mainan Nia — hadiah rapor', category: 'hiburan', kind: 'out', amount: 221000 },
  // --- Cicilan ---
  { id: 't40', date: '2026-11-10', desc: 'Cicilan motor — bulan ke-14 dari 35', category: 'cicilan', kind: 'out', amount: 1250000 },
  // --- Lainnya ---
  { id: 't41', date: '2026-11-06', desc: 'Pulsa & paket data', category: 'lainnya', kind: 'out', amount: 200000 },
  { id: 't42', date: '2026-11-19', desc: 'Perawatan rumah — ganti lampu & keran', category: 'lainnya', kind: 'out', amount: 250000 },
];

// Tujuan tabungan. `saved` sudah termasuk setoran November 2026:
// Dana Darurat +3.000.000 · DP Rumah +4.000.000 · Pendidikan Anak +2.000.000
// Liburan Keluarga +1.450.000 → total setoran bulan ini 10.450.000,
// sama persis dengan sisa pemasukan dikurangi pengeluaran.
export const GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 30000000, saved: 18500000, monthly: 3000000, note: 'Target 6 bulan pengeluaran. Sudah 61,7% — kurang Rp11.500.000 lagi.' },
  { id: 'g2', name: 'DP Rumah', target: 150000000, saved: 42000000, monthly: 4000000, note: 'Rencana beli rumah 2028. Sudah 28% — kurang Rp108.000.000 lagi.' },
  { id: 'g3', name: 'Pendidikan Anak', target: 25000000, saved: 9750000, monthly: 2000000, note: 'Biaya masuk SMP Dimas 2027. Sudah 39% — kurang Rp15.250.000 lagi.' },
  { id: 'g4', name: 'Liburan Keluarga', target: 8000000, saved: 3200000, monthly: 1450000, note: 'Liburan ke Yogyakarta, Juni 2027. Sudah 40% — kurang Rp4.800.000 lagi.' },
];

// Tren 6 bulan terakhir (Rp) — dipakai grafik garis di Dashboard.
export const MONTHLY_SERIES = [
  { month: 'Jun 26', income: 23800000, expense: 12850000 },
  { month: 'Jul 26', income: 24100000, expense: 13100000 },
  { month: 'Agu 26', income: 23900000, expense: 12400000 },
  { month: 'Sep 26', income: 24200000, expense: 13750000 },
  { month: 'Okt 26', income: 24050000, expense: 13200000 },
  { month: 'Nov 26', income: 24050000, expense: 13600000 },
];

// ---- Helpers --------------------------------------------------------------
export function fmtIDR(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function fmtShort(n) {
  if (Math.abs(n) >= 1000000) return 'Rp' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (Math.abs(n) >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return fmtIDR(n);
}

export function fmtDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d} ${months[m - 1]} 2026`;
}

export function sumKind(txns, kind) {
  return txns.filter((t) => t.kind === kind).reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(txns) {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of txns) {
    if (t.kind === 'out' && out[t.category] !== undefined) out[t.category] += t.amount;
  }
  return out;
}

export function totals(txns) {
  const income = sumKind(txns, 'in');
  const expense = sumKind(txns, 'out');
  return { income, expense, remaining: income - expense };
}
