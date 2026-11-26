// DompetKeluarga charts: small hand-rolled SVG charts drawn from the site's
// own data. No library is vendored — the first load stays tiny. Every chart
// carries labelled values and a text summary so the figures are readable
// even without the picture.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

// Donut: shares of one total. `rows` is [{label, value, color}].
export function donutChart(rows, { size = 260, hole = 0.62, ariaLabel = '' } = {}) {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 8, ir = r * hole;
  let a0 = -Math.PI / 2;
  let paths = '';
  for (const row of rows) {
    const frac = row.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${row.color}"><title>${esc(row.label)}: ${(frac * 100).toFixed(1)}%</title></path>`;
    a0 = a1;
  }
  const mid = rows.length ? rows[0] : null;
  void mid;
  return `<svg viewBox="0 0 ${size} ${size}" width="100%" role="img" aria-label="${esc(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;
}

// Horizontal bars: `rows` is [{label, value, color, note}]. Values labelled.
export function hbarChart(rows, { width = 620, rowH = 34, barH = 16, fmtValue = (v) => String(v), ariaLabel = '' } = {}) {
  const max = niceMax(Math.max(...rows.map((r) => r.value), 1));
  const labelW = 132;
  const height = rows.length * rowH + 8;
  let g = '';
  rows.forEach((row, i) => {
    const y = 8 + i * rowH;
    const w = Math.max(2, ((width - labelW - 110) * row.value) / max);
    g += `<text x="0" y="${y + 13}" font-size="12" fill="#44403c">${esc(row.label)}</text>` +
      `<rect x="${labelW}" y="${y}" width="${w.toFixed(1)}" height="${barH}" rx="3" fill="${row.color}"><title>${esc(row.label)}: ${esc(fmtValue(row.value))}</title></rect>` +
      `<text x="${labelW + w + 8}" y="${y + 13}" font-size="12" font-weight="600" fill="#1c1917">${esc(fmtValue(row.value))}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

// Vertical bars: `rows` is [{label, value}].
export function barChart(rows, { width = 620, height = 260, color = '#15803d', fmtValue = (v) => String(v), ariaLabel = '' } = {}) {
  const max = niceMax(Math.max(...rows.map((r) => r.value), 1));
  const padL = 56, padB = 30, padT = 12;
  const iw = width - padL - 14, ih = height - padT - padB;
  const bw = Math.min(52, (iw / rows.length) * 0.55);
  let g = '';
  for (let t = 0; t <= 4; t++) {
    const v = (max * t) / 4;
    const y = padT + ih - (ih * t) / 4;
    g += `<line x1="${padL}" y1="${y}" x2="${width - 14}" y2="${y}" stroke="#e7e5e4" stroke-width="1"/>` +
      `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#78716c">${esc(fmtValue(v))}</text>`;
  }
  rows.forEach((row, i) => {
    const cx = padL + (iw * (i + 0.5)) / rows.length;
    const h = (ih * row.value) / max;
    g += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${(padT + ih - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${color}"><title>${esc(row.label)}: ${esc(fmtValue(row.value))}</title></rect>` +
      `<text x="${cx.toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="11" fill="#44403c">${esc(row.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

// Line chart: `series` is [{label, value}]. One line, labelled end points.
export function lineChart(series, { width = 620, height = 260, color = '#0369a1', fmtValue = (v) => String(v), ariaLabel = '' } = {}) {
  const vals = series.map((d) => d.value);
  const min = Math.min(...vals) * 0.92;
  const max = niceMax(Math.max(...vals));
  const padL = 56, padB = 30, padT = 14;
  const iw = width - padL - 14, ih = height - padT - padB;
  const x = (i) => padL + (iw * i) / (series.length - 1);
  const y = (v) => padT + ih - ((v - min) / (max - min)) * ih;
  let g = '';
  for (let t = 0; t <= 4; t++) {
    const v = min + ((max - min) * t) / 4;
    const yy = y(v);
    g += `<line x1="${padL}" y1="${yy}" x2="${width - 14}" y2="${yy}" stroke="#e7e5e4" stroke-width="1"/>` +
      `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#78716c">${esc(fmtValue(v))}</text>`;
  }
  const pts = series.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  g += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`;
  series.forEach((d, i) => {
    g += `<circle cx="${x(i).toFixed(1)}" cy="${y(d.value).toFixed(1)}" r="4" fill="#fff" stroke="${color}" stroke-width="2"><title>${esc(d.label)}: ${esc(fmtValue(d.value))}</title></circle>` +
      `<text x="${x(i).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="11" fill="#44403c">${esc(d.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}
