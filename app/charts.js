/* NestEgg — charts.
 * One job: turn numbers into inline SVG (donut, bars, rings). No library,
 * no network, no canvas: pure SVG strings so the views stay plain HTML.
 */

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const [sx, sy] = polar(cx, cy, r, startDeg);
  const [ex, ey] = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

/* Donut of spending by category. slices: [{label, value, color}] */
export function donut(slices, size = 220) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 16;
  const stroke = 34;
  let angle = 0;
  let paths = "";
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * 360;
    const gap = Math.min(2, sweep * 0.1);
    paths += `<path d="${arcPath(cx, cy, r, angle + gap / 2, angle + sweep - gap / 2)}" fill="none" stroke="${s.color}" stroke-width="${stroke}" />`;
    angle += sweep;
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category" class="chart-svg">${paths}<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">$${Math.round(total).toLocaleString("en-US")}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">spent in Nov</text></svg>`;
}

/* Vertical bar chart for monthly income vs spending. */
export function monthBars(rows, width = 640, height = 220) {
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent])) * 1.08;
  const padL = 44;
  const padB = 26;
  const padT = 12;
  const innerW = width - padL - 8;
  const innerH = height - padT - padB;
  const slot = innerW / rows.length;
  const barW = Math.min(26, slot / 3.4);
  let g = "";
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const x = padL + slot * i + slot / 2;
    const ih = (r.income / max) * innerH;
    const sh = (r.spent / max) * innerH;
    g += `<rect x="${(x - barW - 3).toFixed(1)}" y="${(padT + innerH - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="3" fill="#1f5c46" />`;
    g += `<rect x="${(x + 3).toFixed(1)}" y="${(padT + innerH - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="3" fill="#c96f4a" />`;
    g += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${r.month}</text>`;
  }
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 8}" y2="${y.toFixed(1)}" class="grid-line" /><text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="bar-label">$${Math.round((max * f) / 1000)}k</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly income versus spending" class="chart-svg">${grid}${g}</svg>`;
}

/* Horizontal progress bar for a budget or a goal. Returns HTML. */
export function progressBar(pct, color, tone = "") {
  const p = Math.max(0, Math.min(100, pct));
  const over = pct > 100;
  return `<div class="bar ${tone}" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%;background:${over ? "#b4432f" : color}"></span></div>`;
}

/* Small ring for the savings rate. light=true renders it for a dark background. */
export function ring(pct, size = 120, light = false) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, pct) / 100);
  const track = light ? "rgba(242,237,225,0.28)" : "#e8e2d4";
  const arc = light ? "#d9a441" : "#1f5c46";
  const numFill = light ? "#f7f3e8" : "#143d2e";
  const labelFill = light ? "#cfe0d4" : "#6b7a70";
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Savings rate ${pct.toFixed(1)} percent" class="chart-svg"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="11" /><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${arc}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" /><text x="${size / 2}" y="${size / 2 - 2}" text-anchor="middle" class="ring-num" fill="${numFill}">${pct.toFixed(1)}%</text><text x="${size / 2}" y="${size / 2 + 18}" text-anchor="middle" class="ring-label" fill="${labelFill}">saved</text></svg>`;
}
