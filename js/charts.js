// GhostBudget — hand-rolled SVG charts. No chart library, no network.
import { formatMoney } from './logic.js';

const PALETTE = ['#8b5cf6', '#f97316', '#38bdf8', '#f472b6', '#a3a380', '#34d399', '#fbbf24', '#94a3b8'];

/** Donut chart. parts: [{ label, value, color }]. Returns an SVG string. */
export function donutSVG(parts, size = 220) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 30;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No expenses yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#332a4d" stroke-width="${stroke}"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" fill="#a99dc4" font-size="13">No expenses yet</text>
    </svg>`;
  }
  const C = 2 * Math.PI * r;
  let offset = 0;
  const arcs = parts.map((p, i) => {
    const frac = p.value / total;
    const len = Math.max(frac * C - 2, 0.5);
    const dash = `${len} ${C - len}`;
    const dashoffset = -offset;
    offset += frac * C;
    const color = p.color || PALETTE[i % PALETTE.length];
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-dasharray="${dash}" stroke-dashoffset="${dashoffset}" transform="rotate(-90 ${cx} ${cy})"><title>${p.label}</title></circle>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">
    ${arcs}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#efeaf7" font-size="17" font-weight="700">${formatMoney(total)}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#a99dc4" font-size="11">spent this month</text>
  </svg>`;
}

/** Grouped bar chart. series: [{ label, income, expense }]. */
export function barsSVG(series, width = 640, height = 240) {
  const max = Math.max(1, ...series.map((s) => Math.max(s.income, s.expense)));
  const padL = 8;
  const padB = 22;
  const padT = 8;
  const chartH = height - padB - padT;
  const groupW = (width - padL * 2) / Math.max(series.length, 1);
  const barW = Math.min(26, groupW * 0.32);
  let out = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus expenses, last ${series.length} months">`;
  series.forEach((s, i) => {
    const x = padL + i * groupW + groupW / 2;
    const ih = (s.income / max) * chartH;
    const eh = (s.expense / max) * chartH;
    out += `<rect x="${(x - barW - 3).toFixed(1)}" y="${(padT + chartH - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="3" fill="#8b5cf6"><title>${s.label}: income ${s.income}</title></rect>`;
    out += `<rect x="${(x + 3).toFixed(1)}" y="${(padT + chartH - eh).toFixed(1)}" width="${barW}" height="${eh.toFixed(1)}" rx="3" fill="#f97316"><title>${s.label}: expenses ${s.expense}</title></rect>`;
    out += `<text x="${x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="#a99dc4" font-size="11">${s.label}</text>`;
  });
  out += '</svg>';
  return out;
}
