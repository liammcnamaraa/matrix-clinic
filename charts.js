/* Minimal SVG charts (no dependencies, works offline). */
(function () {
  const fmtD = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fmtMY = d => new Date(d).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  function niceRange(min, max) {
    const pad = (max - min) * .15 || Math.abs(max) * .1 || 1;
    return [min - pad, max + pad];
  }

  // Marker trend: points [{date, value, src, label}], band [lo,hi], hold line, events [{date,label}]
  function trend(o) {
    const W = o.w || 520, H = o.h || 150, L = 34, R = 10, T = 10, B = 22;
    const pts = o.points.filter(p => p.value != null);
    if (!pts.length) return '<div class="empty small">No data</div>';
    const xs = pts.map(p => +new Date(p.date));
    let x0 = Math.min(...xs), x1 = Math.max(...xs);
    if (o.events) o.events.forEach(e => { x0 = Math.min(x0, +new Date(e.date)); });
    if (x1 - x0 < 864e5 * 30) x0 = x1 - 864e5 * 30;
    const vals = pts.map(p => p.value).concat(o.band ? o.band.filter(v => v != null) : []).concat(o.hold ? [o.hold] : []);
    let [y0, y1] = niceRange(Math.min(...vals), Math.max(...vals));
    if (o.yMin != null) y0 = Math.max(y0, o.yMin);
    const X = t => L + (t - x0) / (x1 - x0 || 1) * (W - L - R);
    const Y = v => T + (1 - (v - y0) / (y1 - y0 || 1)) * (H - T - B);
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    // band
    if (o.band) {
      const lo = o.band[0] != null ? o.band[0] : y0, hi = o.band[1] != null ? o.band[1] : y1;
      s += `<rect x="${L}" y="${Y(Math.min(hi, y1))}" width="${W - L - R}" height="${Math.max(0, Y(Math.max(lo, y0)) - Y(Math.min(hi, y1)))}" fill="#2F8F5E" opacity=".07"/>`;
      if (o.band[1] != null && o.band[1] < y1) s += `<line x1="${L}" x2="${W - R}" y1="${Y(o.band[1])}" y2="${Y(o.band[1])}" stroke="#2F8F5E" stroke-opacity=".35" stroke-dasharray="3 3"/>`;
      if (o.band[0] != null && o.band[0] > y0) s += `<line x1="${L}" x2="${W - R}" y1="${Y(o.band[0])}" y2="${Y(o.band[0])}" stroke="#2F8F5E" stroke-opacity=".35" stroke-dasharray="3 3"/>`;
    }
    if (o.hold && o.hold < y1) s += `<line x1="${L}" x2="${W - R}" y1="${Y(o.hold)}" y2="${Y(o.hold)}" stroke="#FA5B47" stroke-width="1.2" stroke-dasharray="5 3"/><text class="ax" x="${L + 4}" y="${Y(o.hold) - 4}" fill="#C23A27">hold ${o.hold}</text>`;
    // y ticks
    for (let i = 0; i <= 3; i++) { const v = y0 + (y1 - y0) * i / 3; s += `<text class="ax" x="${L - 6}" y="${Y(v) + 3}" text-anchor="end">${v >= 100 ? Math.round(v) : Math.round(v * 10) / 10}</text>`; }
    // x ticks
    const n = 4; for (let i = 0; i <= n; i++) { const t = x0 + (x1 - x0) * i / n; s += `<text class="ax" x="${X(t)}" y="${H - 5}" text-anchor="${i === 0 ? 'start' : i === n ? 'end' : 'middle'}">${fmtMY(t)}</text>`; }
    // events
    (o.events || []).forEach(e => { const x = X(+new Date(e.date)); s += `<line x1="${x}" x2="${x}" y1="${T}" y2="${H - B}" stroke="#1A1A1A" stroke-opacity=".25" stroke-dasharray="2 3"/><rect x="${x - 5}" y="${T - 2}" width="10" height="10" rx="2" fill="#1A1A1A" data-tip="${esc(e.label)}"/><text x="${x}" y="${T + 6}" text-anchor="middle" font-size="7" fill="#fff" pointer-events="none">↑</text>`; });
    // line
    const sorted = pts.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
    const path = sorted.map((p, i) => `${i ? 'L' : 'M'}${X(+new Date(p.date)).toFixed(1)},${Y(p.value).toFixed(1)}`).join('');
    s += `<path d="${path}" fill="none" stroke="#1A1A1A" stroke-width="1.6" stroke-linejoin="round"/>`;
    sorted.forEach(p => {
      const x = X(+new Date(p.date)), y = Y(p.value);
      const mx = p.src === 'Matrix kit';
      const out = (o.band && ((o.band[1] != null && p.value > o.band[1]) || (o.band[0] != null && p.value < o.band[0]))) || (o.hold && p.value >= o.hold);
      const tip = `${fmtD(p.date)} · ${p.value} ${o.unit || ''} · ${p.src}${p.pending ? ' · awaiting review' : ''}`;
      if (mx) s += `<circle cx="${x}" cy="${y}" r="${p.pending ? 5.5 : 4.2}" fill="${out ? '#FA5B47' : '#1A1A1A'}" stroke="#fff" stroke-width="1.5" data-tip="${esc(tip)}"/>`;
      else s += `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="${out ? '#FA5B47' : '#6D6B66'}" stroke-width="2" data-tip="${esc(tip)}"/>`;
      if (p.pending) s += `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#FA5B47" stroke-opacity=".45"><animate attributeName="r" values="6;12;6" dur="1.8s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".6;0;.6" dur="1.8s" repeatCount="indefinite"/></circle>`;
    });
    return s + '</svg>';
  }

  function spark(values, o = {}) {
    const W = o.w || 80, H = o.h || 22; if (values.length < 2) return '';
    const mn = Math.min(...values), mx = Math.max(...values);
    const X = i => i / (values.length - 1) * (W - 4) + 2, Y = v => H - 3 - (v - mn) / (mx - mn || 1) * (H - 6);
    const d = values.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
    const last = values[values.length - 1];
    return `<svg class="spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="${o.color || '#1A1A1A'}" stroke-width="1.4"/><circle cx="${X(values.length - 1)}" cy="${Y(last)}" r="2.4" fill="${o.dot || o.color || '#1A1A1A'}"/></svg>`;
  }

  // Area/line series chart with optional marker: series [{label, color, values:[{x,y}]}]
  function series(o) {
    const W = o.w || 560, H = o.h || 200, L = 36, R = 12, T = 14, B = 24;
    const all = o.series.flatMap(s => s.values);
    const x0 = Math.min(...all.map(p => p.x)), x1 = Math.max(...all.map(p => p.x));
    const y0 = o.yMin != null ? o.yMin : Math.min(...all.map(p => p.y)), y1 = o.yMax != null ? o.yMax : Math.max(...all.map(p => p.y));
    const X = x => L + (x - x0) / (x1 - x0 || 1) * (W - L - R);
    const Y = y => T + (1 - (y - y0) / (y1 - y0 || 1)) * (H - T - B);
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    for (let i = 0; i <= 4; i++) { const v = y0 + (y1 - y0) * i / 4; s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#EFEDE9"/><text class="ax" x="${L - 6}" y="${Y(v) + 3}" text-anchor="end">${Math.round(v)}${o.ySuffix || ''}</text>`; }
    (o.xLabels || []).forEach(l => { s += `<text class="ax" x="${X(l.x)}" y="${H - 6}" text-anchor="middle">${l.label}</text>`; });
    if (o.marker) { const x = X(o.marker.x); s += `<line x1="${x}" x2="${x}" y1="${T}" y2="${H - B}" stroke="#1A1A1A" stroke-dasharray="3 3" stroke-opacity=".5"/><text x="${x + 6}" y="${T + 9}" font-size="10.5" font-weight="600" fill="#1A1A1A">${o.marker.label}</text>`; }
    o.series.forEach(se => {
      const d = se.values.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
      if (se.fill) s += `<path d="${d}L${X(se.values[se.values.length - 1].x)},${Y(y0)}L${X(se.values[0].x)},${Y(y0)}Z" fill="${se.fill}"/>`;
      s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width || 2}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''} stroke-linejoin="round"/>`;
      se.values.forEach(p => { if (p.tip) s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="7" fill="transparent" data-tip="${esc(p.tip)}"/>`; });
    });
    return s + '</svg>';
  }

  function bars(o) {
    const W = o.w || 560, H = o.h || 180, L = 30, R = 8, T = 10, B = 22;
    const mx = o.max || Math.max(...o.data.map(d => d.v)) * 1.15;
    const bw = (W - L - R) / o.data.length;
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    for (let i = 0; i <= 3; i++) { const v = mx * i / 3; const y = T + (1 - i / 3) * (H - T - B); s += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#EFEDE9"/><text class="ax" x="${L - 5}" y="${y + 3}" text-anchor="end">${Math.round(v)}</text>`; }
    o.data.forEach((d, i) => {
      const h = d.v / mx * (H - T - B); const x = L + i * bw + bw * .18; const y = H - B - h;
      s += `<rect x="${x}" y="${y}" width="${bw * .64}" height="${h}" rx="4" fill="${d.color || '#1A1A1A'}" data-tip="${esc(d.tip || d.v)}"/>`;
      s += `<text class="ax" x="${x + bw * .32}" y="${H - 6}" text-anchor="middle">${d.label}</text>`;
    });
    return s + '</svg>';
  }

  function ring(pct, o = {}) {
    const R = o.r || 70, C = 2 * Math.PI * R, sw = o.sw || 12, size = (R + sw) * 2;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#FA5B47"/><stop offset=".55" stop-color="#F1B355"/><stop offset="1" stop-color="#E4B9FD"/></linearGradient></defs><circle cx="${size / 2}" cy="${size / 2}" r="${R}" fill="none" stroke="#EFEDE9" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${R}" fill="none" stroke="url(#rg)" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C * pct} ${C}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
  }

  // tooltips
  const tip = document.createElement('div'); tip.className = 'tip'; document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  document.addEventListener('mousemove', e => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (t) { tip.textContent = t.getAttribute('data-tip'); tip.classList.add('on'); tip.style.left = (e.clientX + 12) + 'px'; tip.style.top = (e.clientY - 34) + 'px'; }
    else tip.classList.remove('on');
  });

  window.MXC = { trend, spark, series, bars, ring, fmtD };
})();
