/* Matrix Clinic — demo app (vanilla JS, hash routing). */
(function () {
  const M = window.MX, F = window.MXF, C = window.MXC;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const byId = id => M.patients.find(p => p.id === id);
  const prov = id => M.PROVIDERS.find(p => p.id === id) || { name: id, cred: '' };
  const provName = id => { const p = prov(id); return p.name + (p.cred && !p.name.startsWith('Dr.') ? ', ' + p.cred : ''); };
  const fmtD = iso => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fmtDY = iso => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtT = iso => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const fmtDT = iso => { const d = M.daysUntil(iso); return (d === 0 ? 'Today' : d === -1 ? 'Yesterday' : d === 1 ? 'Tomorrow' : fmtD(iso)) + ', ' + fmtT(iso); };
  const rel = iso => {
    const ms = new Date(iso) - new Date(); const a = Math.abs(ms); const m = Math.round(a / 6e4), h = Math.round(a / 36e5), d = Math.round(a / 864e5);
    const s = m < 60 ? m + 'm' : h < 24 ? h + 'h' : d + 'd';
    return ms < 0 ? s + ' ago' : 'in ' + s;
  };
  const relDay = iso => { const d = M.daysUntil(iso); return d === 0 ? 'today' : d === 1 ? 'tomorrow' : d === -1 ? 'yesterday' : d > 0 ? `in ${d} days` : `${-d} days ago`; };
  const initials = p => (p.first[0] + p.last[0]).toUpperCase();
  const av = (p, size) => `<div class="pav" style="background:${p.av[0]};color:${p.av[1]};${size ? `width:${size}px;height:${size}px` : ''}">${initials(p)}</div>`;
  const chip = (text, tone = 'grey', dot) => `<span class="chip ${tone}">${dot ? '<span class="d"></span>' : ''}${esc(text)}</span>`;
  const src = s => s === 'Matrix kit' ? `<span class="src mx"><i></i>Matrix kit</span>` : `<span class="src q"><i></i>${esc(s.replace(' Diagnostics', ''))}</span>`;
  const group = p => M.PROTOCOLS[p.protocol].group;
  const range = (p, k) => M.RANGES[group(p)][k] || [null, null];
  const isOut = (p, k, v) => { const [lo, hi] = range(p, k); if (k === 'hct' && group(p) === 'm' && v >= M.HOLD.hct) return 'H'; return hi != null && v > hi ? 'H' : lo != null && v < lo ? 'L' : null; };
  const fmtV = (k, v) => v == null ? '—' : (M.MARKERS[k].dp ? Number(v).toFixed(M.MARKERS[k].dp) : (v < 10 ? v : Math.round(v)));

  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.1 4.5 1.8 5 4.6"/>',
    inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
    pill: '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="m9.2 8.1 5.6 7.9" />',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
    msg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.7-4.3L3 9M3 4v5h5M4 13a8 8 0 0 0 14.7 4.3L21 15m0 5v-5h-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    down: '<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.6 1.6 0 0 0 5.9 21h12.2a1.6 1.6 0 0 0 1.4-2.5L14 9V3"/><path d="M7.5 15h9"/>',
    cam: '<path d="M4 7h3l2-2.5h6L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.8"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  };
  const ic = (n, s) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${s ? `style="width:${s}px;height:${s}px"` : ''}>${I[n]}</svg>`;
  const LOGO = (fill = '#FCFCFC') => `<svg viewBox="0 0 1680 1760" fill="${fill}"><circle cx="840" cy="163" r="163"/><circle cx="1195" cy="258" r="130"/><circle cx="1455" cy="518" r="163"/><circle cx="1550" cy="873" r="97"/><circle cx="1455" cy="1228" r="130"/><circle cx="1195" cy="1488" r="163"/><circle cx="840" cy="1583" r="130"/><circle cx="485" cy="1488" r="97"/><circle cx="225" cy="1228" r="163"/><circle cx="130" cy="873" r="130"/><circle cx="225" cy="518" r="163"/><circle cx="485" cy="258" r="97"/></svg>`;

  // ---------- UI state ----------
  const UI = { filter: 'all', q: '', protoFilter: 'all', reviewSel: null, appPatient: 'ryan', appTab: 'home', testStep: 0, timer: null, events: [] };
  const logEvent = (kind, text, pid) => UI.events.unshift({ kind, text, pid, at: new Date().toISOString() });

  function toast(html, ms = 3800) {
    const w = $('#toasts'); const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; w.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, ms);
  }
  function openDrawer(title, body, foot) {
    $('#drawer').innerHTML = `<div class="drawer-h"><h3>${title}</h3><button class="btn ghost sm right" data-close>${ic('x')}</button></div><div class="drawer-b">${body}</div>${foot ? `<div class="drawer-f">${foot}</div>` : ''}`;
    $('#drawer').classList.add('on'); $('#scrim').classList.add('on');
  }
  function closeDrawer() { $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); }
  const jsonHL = obj => esc(JSON.stringify(obj, null, 2)).replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2').replace(/:\s(&quot;.*?&quot;)/g, ': <span class="s">$1</span>').replace(/:\s(-?\d+\.?\d*)/g, ': <span class="n">$1</span>');

  // ---------- derived lists ----------
  const sev = x => x.flags.some(f => f.level === 'hold') ? 3 : x.flags.length ? 2 : 0;
  const pending = () => M.patients.flatMap(p => p.labs.filter(l => !l.reviewed).map(l => ({ p, l, flags: M.flagsFor(p, l.values) }))).sort((a, b) => (sev(b) - sev(a)) || b.l.date.localeCompare(a.l.date));
  const refillReqs = () => M.patients.filter(p => p.refill.requested && !p.refill.done).map(p => ({ p, g: M.gate(p) }));
  const activeKits = () => M.patients.flatMap(p => p.kits.filter(k => k.status !== 'resulted').map(k => ({ p, k })));

  // ---------- shell ----------
  function shell() {
    const pend = pending().length, holds = refillReqs().filter(r => r.g.state !== 'ok').length, kits = activeKits().length;
    const r = location.hash.slice(2).split('/')[0] || 'today';
    const link = (h, icon, label, ct, cls = '') => `<a href="#/${h}" class="${r === h || (h === 'patients' && r === 'patient') ? 'on' : ''}">${ic(icon)}${label}${ct ? `<span class="ct ${cls}">${ct}</span>` : ''}</a>`;
    const ehrOk = F.state.status !== 'error';
    $('#side').innerHTML = `
      <div class="brand">${LOGO()}<div class="wm">Matrix <span>Clinic</span></div></div>
      <div class="clinic-switch"><div class="av">${M.CLINIC.initials}</div><div><div class="nm">${M.CLINIC.name}</div><div class="sub">${M.CLINIC.location} · ${M.patients.length} patients</div></div></div>
      <nav class="nav">
        ${link('today', 'home', 'Today')}
        ${link('review', 'inbox', 'Results to review', pend)}
        ${link('patients', 'users', 'Patients')}
        ${link('refills', 'pill', 'Refills', holds, 'y')}
        ${link('kits', 'box', 'Kits', kits, 'g')}
        <div class="nav-h">Clinic</div>
        ${link('insights', 'chart', 'Insights')}
        ${link('integrations', 'plug', 'Integrations')}
        ${link('settings', 'gear', 'Protocols & rules')}
        <div class="nav-h">Preview</div>
        ${link('app', 'phone', 'Patient app')}
      </nav>
      <a href="#/integrations" class="ehr-pill ${ehrOk ? '' : 'off'}"><span class="dot"></span>${ehrOk ? `EHR connected · FHIR R4` : 'EHR connection error'}</a>
      <div class="side-foot"><div class="av">${M.CLINIC.user.initials}</div><div><div class="nm">${M.CLINIC.user.name}</div><div class="sub">Medical director</div></div></div>`;
  }

  // ---------- views ----------
  const V = {};

  V.today = () => {
    const pend = pending(), flagged = pend.filter(x => x.flags.length);
    const reqs = refillReqs(), holds = reqs.filter(r => r.g.state !== 'ok');
    const st = M.patients.map(p => ({ p, s: M.status(p) }));
    const overdue = st.filter(x => x.s.key === 'overdue');
    const kits = activeKits();
    const current = M.patients.length - overdue.length;
    const pct = current / M.patients.length;
    const hr = new Date().getHours();
    const tasks = [
      ...flagged.map(x => ({ tone: 'var(--red)', t: `<b>${x.p.first} ${x.p.last}</b> — ${x.flags.map(f => f.text).join('; ')}`, s: `${x.l.source} · ${fmtDT(x.l.date)}`, href: `#/review/${x.l.id}`, cta: 'Review' })),
      ...holds.filter(r => !flagged.some(f => f.p === r.p)).map(r => ({ tone: 'var(--yellow)', t: `<b>${r.p.first} ${r.p.last}</b> — refill on hold: ${r.g.fails.map(f => f.id === 'current' ? `labs ${f.detail.replace('Last draw ', '')} old` .replace(' ago old', ' old') : f.id === 'hct' ? f.detail : 'result not signed').join(', ')}`, s: `${r.p.refill.requested.from} requested ${rel(r.p.refill.requested.at)}`, href: '#/refills', cta: 'Open' })),
      ...pend.filter(x => !x.flags.length).map(x => ({ tone: 'var(--lilac-ink)', t: `<b>${x.p.first} ${x.p.last}</b> — new ${x.l.source === 'Matrix kit' ? 'kit' : 'lab'} result, all markers in range`, s: fmtDT(x.l.date), href: `#/review/${x.l.id}`, cta: 'Sign' })),
    ];
    const feed = [
      ...UI.events.map(e => ({ at: e.at, ic: e.kind === 'ehr' ? 'plug' : e.kind === 'msg' ? 'msg' : e.kind === 'kit' ? 'box' : 'check', bg: '#E3F3EA', fg: 'var(--green)', t: e.text })),
      ...M.patients.flatMap(p => p.labs.filter(l => M.daysUntil(l.date) >= -2).map(l => ({ at: l.date, ic: 'drop', bg: l.reviewed ? '#EFEDE9' : '#FEE9E5', fg: l.reviewed ? 'var(--ink-2)' : 'var(--red)', t: `<b>${p.first} ${p.last}</b> completed a ${l.source === 'Matrix kit' ? 'Matrix kit' : l.source + ' draw'}${l.reviewed ? '' : ' · awaiting review'}` }))),
      ...M.patients.flatMap(p => p.kits.filter(k => k.delivered && M.daysUntil(k.delivered) >= -3 && k.status !== 'resulted').map(k => ({ at: k.delivered, ic: 'truck', bg: '#E7EEFC', fg: 'var(--blue)', t: `Kit delivered to <b>${p.first} ${p.last}</b> · reminder scheduled` }))),
      ...M.patients.flatMap(p => p.kits.filter(k => k.auto && k.auto.startsWith('Refill hold')).map(k => ({ at: k.ordered, ic: 'bolt', bg: '#FDF2DF', fg: '#9A6411', t: `Refill hold for <b>${p.first} ${p.last}</b> — kit auto-shipped (${k.carrier})` }))),
      { at: M.at(0, 3, 0), ic: 'pill', bg: '#E3F3EA', fg: 'var(--green)', t: '<b>6 refill requests</b> pre-checked overnight — labs current, signed, in range' },
      { at: M.at(-1, 23, 40), ic: 'plug', bg: '#E3F3EA', fg: 'var(--green)', t: '<b>11 results</b> written back to the EHR as FHIR DiagnosticReports' },
    ].filter(x => new Date(x.at) <= new Date()).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 9);

    return `<div class="page">
      <div class="ph"><div><div class="hello">Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}, <em>Dr. Okafor</em></div><div class="sub">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · ${tasks.length} things need you, everything else is handled</div></div>
        <div class="acts"><a class="btn" href="#/kits">${ic('box')}Order kits</a><a class="btn pri" href="#/review">${ic('inbox')}Start review</a></div></div>
      <div class="grid g4">
        <a class="card kpi" href="#/review"><div class="bar" style="background:var(--red)"></div><div class="lb">${ic('inbox', 14)}Results to review</div><div class="v">${pend.length}</div><div class="d">${flagged.length} outside clinic range</div></a>
        <a class="card kpi" href="#/refills"><div class="bar" style="background:var(--yellow)"></div><div class="lb">${ic('pill', 14)}Refills on hold</div><div class="v">${holds.length}</div><div class="d">${reqs.length - holds.length} pre-checked, ready for your batch sign</div></a>
        <a class="card kpi" href="#/patients?f=overdue"><div class="bar" style="background:var(--lilac)"></div><div class="lb">${ic('clock', 14)}Labs overdue</div><div class="v">${overdue.length}</div><div class="d">${overdue.filter(x => x.s.kit).length} already have a kit on the way</div></a>
        <a class="card kpi" href="#/kits"><div class="bar" style="background:var(--blue)"></div><div class="lb">${ic('truck', 14)}Kits in motion</div><div class="v">${kits.length}</div><div class="d">${kits.filter(k => k.k.status === 'delivered').length} delivered, waiting on patient</div></a>
      </div>
      <div class="grid g-main" style="margin-top:16px">
        <div class="card"><div class="card-h"><h3>Needs you</h3><span class="sub">Hold-threshold flags first</span></div><div class="card-b">
          ${tasks.length ? tasks.map(t => `<div class="task"><div class="pri" style="background:${t.tone}"></div><div style="flex:1"><div>${t.t}</div><div class="small muted">${t.s}</div></div><a class="btn sm" href="${t.href}">${t.cta}</a></div>`).join('') : '<div class="empty">All clear.</div>'}
        </div></div>
        <div class="col" style="gap:16px">
          <div class="card"><div class="card-h"><h3>Panel health</h3><span class="sub">${M.patients.length} active patients</span></div>
            <div class="card-b row" style="gap:18px">
              <div class="ring" style="width:140px;height:140px;margin:0">${C.ring(pct, { r: 58, sw: 11 })}<div class="c"><div><b style="font-size:30px">${Math.round(pct * 100)}%</b><span class="small muted">on schedule</span></div></div></div>
              <div class="col" style="gap:8px;flex:1">
                <div class="row small"><span class="muted">On protocol</span><b class="right">${M.patients.length}</b></div>
                <div class="row small"><span class="muted">Monitored by Matrix kit</span><b class="right">${M.patients.filter(p => M.lastLab(p).source === 'Matrix kit').length}</b></div>
                <div class="row small"><span class="muted">Hct ≥ 52% (last draw)</span><b class="right">${M.patients.filter(p => M.lastLab(p).values.hct >= 52 && group(p) === 'm').length}</b></div>
                <div class="row small"><span class="muted">Median result → signed</span><b class="right">5.2 h</b></div>
                <div class="row small"><span class="muted">EHR sync</span><b class="right" style="color:var(--green)">${F.state.status === 'error' ? '—' : 'Live'}</b></div>
              </div></div></div>
          <div class="card"><div class="card-h"><h3>Activity</h3></div><div class="card-b feed">
            ${feed.map(f => `<div class="it"><div class="ic" style="background:${f.bg};color:${f.fg}">${ic(f.ic)}</div><div><div class="t">${f.t}</div><div class="w">${rel(f.at)}</div></div></div>`).join('')}
          </div></div>
        </div>
      </div></div>`;
  };

  V.patients = () => {
    const qs = new URLSearchParams(location.hash.split('?')[1] || ''); if (qs.get('f')) UI.filter = qs.get('f');
    const rows = M.patients.map(p => ({ p, s: M.status(p), l: M.lastLab(p) }));
    const counts = k => rows.filter(r => r.s.key === k || (k === 'review' && r.s.key === 'flagged')).length;
    const F_ = [['all', 'All', rows.length], ['review', 'Needs review', counts('review')], ['overdue', 'Overdue', counts('overdue')], ['due', 'Due ≤14d', counts('due')], ['kit', 'Kit out', counts('kit')], ['ok', 'On track', counts('ok')]];
    let list = rows.filter(r => UI.filter === 'all' || r.s.key === UI.filter || (UI.filter === 'review' && r.s.key === 'flagged'));
    if (UI.protoFilter !== 'all') list = list.filter(r => r.p.protocol === UI.protoFilter);
    if (UI.q) list = list.filter(r => (r.p.first + ' ' + r.p.last + ' ' + r.p.mrn).toLowerCase().includes(UI.q.toLowerCase()));
    const order = { flagged: 0, review: 1, overdue: 2, due: 3, kit: 4, ok: 5 };
    list.sort((a, b) => order[a.s.key] - order[b.s.key] || a.s.due - b.s.due);
    const cell = (p, k, l) => { const v = l.values[k]; const o = isOut(p, k, v); return `<span class="num ${o === 'H' ? 'hi' : o === 'L' ? 'lo' : ''}">${fmtV(k, v)}</span>`; };
    return `<div class="page">
      <div class="ph"><div><h1>Patients</h1><div class="sub">${M.patients.length} on active protocols · synced with ${M.CLINIC.ehr.vendor}</div></div>
        <div class="acts"><button class="btn" data-act="import">${ic('down')}Import from EHR</button><button class="btn pri" data-act="enroll">${ic('plus')}Enroll patient</button></div></div>
      <div class="row" style="margin-bottom:14px;flex-wrap:wrap">
        <div class="seg">${F_.map(f => `<button class="${UI.filter === f[0] ? 'on' : ''}" data-filter="${f[0]}">${f[1]} <span class="muted">${f[2]}</span></button>`).join('')}</div>
        <select class="btn" data-proto style="padding:7px 10px"><option value="all">All protocols</option>${Object.entries(M.PROTOCOLS).map(([k, v]) => `<option value="${k}" ${UI.protoFilter === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      </div>
      <div class="card" style="overflow:hidden"><table class="tbl">
        <thead><tr><th>Patient</th><th>Protocol</th><th>Total T</th><th>Hct %</th><th>E2</th><th>Trend (T)</th><th>Last labs</th><th>Next due</th><th>Refill</th><th>Status</th><th>EHR</th></tr></thead>
        <tbody>${list.map(({ p, s, l }) => {
          const g = s.gate; const ehr = l.ehr && l.ehr.status;
          return `<tr class="click" data-href="#/patient/${p.id}">
            <td><div class="pname">${av(p)}<div><div class="n">${p.first} ${p.last}</div><div class="s">${p.age}${p.sex} · ${p.mrn}</div></div></div></td>
            <td><div>${M.PROTOCOLS[p.protocol].label}</div><div class="small muted">${esc(p.dose.split(' (')[0])}</div></td>
            <td>${cell(p, 'tt', l)} <span class="small muted">${M.MARKERS.tt.unit}</span></td>
            <td>${cell(p, 'hct', l)}</td><td>${cell(p, 'e2', l)}</td>
            <td>${C.spark(p.labs.filter(x => x.phase !== 'baseline').map(x => x.values.tt).slice(-6))}</td>
            <td><div>${fmtD(l.date)}</div><div class="small">${src(l.source)}</div></td>
            <td class="${s.due < 0 ? 'hi' : ''}">${fmtD(p.nextDue)}<div class="small muted">${relDay(p.nextDue)}</div></td>
            <td>${g.state === 'ok' ? chip('Clear', 'green') : g.state === 'wait' ? chip('Pending sign', 'lilac') : chip('Hold', 'yellow')}</td>
            <td>${chip(s.label, s.tone, true)}</td>
            <td>${ehr === 'synced' ? `<span style="color:var(--green)">${ic('check', 16)}</span>` : `<span class="muted small">pending</span>`}</td></tr>`;
        }).join('') || `<tr><td colspan="11"><div class="empty">No patients match.</div></td></tr>`}</tbody></table></div></div>`;
  };

  // ---------- patient chart ----------
  V.patient = (id, tab = 'overview') => {
    const p = byId(id); if (!p) return `<div class="page"><div class="empty">Patient not found.</div></div>`;
    const s = M.status(p), l = M.lastLab(p), g = s.gate;
    const tabs = [['overview', 'Overview'], ['labs', `Labs (${p.labs.length})`], ['protocol', 'Protocol & refills'], ['kits', `Kits (${p.kits.length})`], ['messages', `Messages${p.messages.length ? ' (' + p.messages.length + ')' : ''}`]];
    let body = '';
    if (tab === 'overview') body = patientOverview(p, s, l, g);
    if (tab === 'labs') body = patientLabs(p);
    if (tab === 'protocol') body = patientProtocol(p, g);
    if (tab === 'kits') body = patientKits(p);
    if (tab === 'messages') body = patientMessages(p);
    return `<div class="page">
      <div class="small muted" style="margin-bottom:12px"><a href="#/patients">Patients</a> / ${p.first} ${p.last}</div>
      <div class="phead">${av(p)}<div><h1>${p.first} ${p.last}</h1>
        <div class="meta"><span>${p.age} y · ${p.sex === 'M' ? 'Male' : 'Female'} · DOB ${fmtDY(p.dob)}</span><span>${p.mrn}</span><span>${ic('phone', 13)}${p.phone}</span><span>${p.city}, ${p.state}</span><span class="muted">EHR ${p.fhirId ? 'FHIR Patient/' + p.fhirId : p.ehrId}</span></div>
        <div class="row" style="margin-top:8px;gap:6px">${chip(s.label, s.tone, true)}${p.tags.map(t => chip(t, 'grey')).join('')}</div></div>
        <div class="right row"><button class="btn" data-act="msg" data-p="${p.id}">${ic('msg')}Message</button><button class="btn" data-act="kit" data-p="${p.id}">${ic('box')}Send kit</button>${s.unreviewed ? `<a class="btn pri" href="#/review/${p.labs.find(x => !x.reviewed).id}">${ic('inbox')}Review result</a>` : ''}</div></div>
      <div class="tabs">${tabs.map(t => `<a href="#/patient/${p.id}/${t[0]}" class="${tab === t[0] ? 'on' : ''}">${t[1]}</a>`).join('')}</div>
      ${body}</div>`;
  };

  function gateCard(p, g, compact) {
    const tone = g.state === 'ok' ? 'ok' : g.state === 'wait' ? 'wait' : 'hold';
    const title = g.state === 'ok' ? 'Refill clear' : g.state === 'wait' ? 'Refill waits on your signature' : 'Refill on hold';
    const sub = g.state === 'ok' ? `Next fill ${relDay(p.refill.nextDue)} via ${p.pharmacy} · goes to prescriber pre-checked` : g.state === 'wait' ? 'Releases to the pharmacy as soon as the result is signed' : `${p.pharmacy} notified · patient told what's needed`;
    return `<div class="gate ${tone}"><div class="big" style="color:${tone === 'ok' ? 'var(--green)' : tone === 'wait' ? '#9A6411' : '#C23A27'}">${ic(tone === 'ok' ? 'check' : tone === 'wait' ? 'clock' : 'lock')}</div><div style="flex:1"><div style="font-weight:600">${title}</div><div class="small" style="color:var(--ink-2)">${sub}</div></div></div>
      ${compact ? '' : `<div class="rules">${g.rules.map(r => `<div class="rule"><span style="color:${r.ok ? 'var(--green)' : '#C23A27'}">${ic(r.ok ? 'check' : 'x')}</span>${r.label}<span class="muted right">${r.detail}</span></div>`).join('')}</div>`}`;
  }

  function markerCard(p, k, opts = {}) {
    const m = M.MARKERS[k];
    const pts = p.labs.map(l => ({ date: l.date, value: l.values[k], src: l.source, pending: !l.reviewed }));
    const last = pts[pts.length - 1], prev = pts[pts.length - 2];
    const [lo, hi] = range(p, k);
    const hold = k === 'hct' && group(p) === 'm' ? M.HOLD.hct : null;
    const o = isOut(p, k, last.value);
    const delta = prev ? last.value - prev.value : 0;
    return `<div class="card mk"><div class="mk-h"><span class="nm">${m.name}</span><span class="loinc">LOINC ${m.loinc}</span>
      <span class="val" style="color:${o ? '#C23A27' : 'inherit'}">${fmtV(k, last.value)}<span class="u">${m.unit}</span></span>
      ${prev ? `<span class="delta" style="color:${Math.abs(delta) < 0.01 ? 'var(--ink-3)' : 'var(--ink-2)'}">${delta > 0 ? '▲' : delta < 0 ? '▼' : ''} ${fmtV(k, Math.abs(delta))}</span>` : ''}</div>
      <div class="small muted" style="margin:2px 0 6px">${lo != null || hi != null ? `Clinic range ${lo != null && hi != null ? lo + '–' + hi : lo != null ? '≥ ' + lo : '≤ ' + hi}${hold ? ` · hold at ${hold}` : ''}` : 'Informational'}</div>
      <div class="chart">${C.trend({ points: pts, band: lo != null || hi != null ? [lo, hi] : null, hold, unit: m.unit, events: p.doseChanges.map(d => ({ date: d.date, label: `Dose → ${d.to}` })), h: opts.h || 140 })}</div></div>`;
  }

  function patientOverview(p, s, l, g) {
    const mk = group(p) === 'f' ? ['e2', 'tt', 'fsh', 'shbg'] : p.protocol === 'enclo' ? ['tt', 'lh', 'e2', 'hct'] : ['tt', 'hct', 'e2', 'ft'];
    const tl = [
      ...p.labs.map(x => ({ at: x.date, cls: x.source === 'Matrix kit' ? 'red' : '', t: `${x.phase === 'baseline' ? 'Baseline labs' : 'Labs resulted'} · ${x.source}`, x: `T ${fmtV('tt', x.values.tt)} · Hct ${x.values.hct}% · E2 ${x.values.e2}${x.reviewed ? ` · signed by ${prov(x.reviewedBy).name}` : ' · awaiting review'}` })),
      ...p.doseChanges.map(d => ({ at: d.date, cls: 'dark', t: `Dose changed → ${d.to}`, x: `${d.reason} · ${prov(d.by).name}` })),
      { at: p.start, cls: 'lilac', t: `Started ${M.PROTOCOLS[p.protocol].label}`, x: p.doseChanges.length ? p.doseChanges[0].from : p.dose },
      ...p.notes.map(n => ({ at: n.at, cls: '', t: `Note · ${prov(n.by).name}`, x: n.text })),
    ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 7);
    return `
      <div class="card facts" style="margin-bottom:16px">
        <div><div class="lb">Protocol</div><div class="v">${M.PROTOCOLS[p.protocol].label}</div><div class="s">since ${fmtDY(p.start)}</div></div>
        <div><div class="lb">Current dose</div><div class="v">${esc(p.dose)}</div><div class="s">${M.PROTOCOLS[p.protocol].drug}</div></div>
        <div><div class="lb">Provider</div><div class="v">${provName(p.provider)}</div><div class="s">Pharmacy: ${p.pharmacy}</div></div>
        <div><div class="lb">Last labs</div><div class="v">${fmtD(l.date)} · ${l.source === 'Matrix kit' ? 'Matrix kit' : l.source}</div><div class="s">${esc(l.timing)}</div></div>
        <div><div class="lb">Next labs</div><div class="v" style="color:${s.due < 0 ? '#C23A27' : 'inherit'}">${fmtD(p.nextDue)}</div><div class="s">every ${p.cadence} days${p.cadence < 90 ? ' (recheck interval)' : ''} · ${s.kit ? 'kit ' + s.kit.status : 'kit auto-ships 5 days prior'}</div></div>
      </div>
      <div class="grid" style="grid-template-columns:1fr 340px;align-items:start">
        <div class="col" style="gap:16px">
          <div class="row"><h3 style="font-size:14px">Trends</h3><div class="legend right"><span><i style="background:#1A1A1A;border-radius:9px"></i>Matrix kit</span><span><i style="border:2px solid #6D6B66;border-radius:9px;background:#fff"></i>Quest / Labcorp</span><span><i style="background:rgba(47,143,94,.15)"></i>Clinic range</span><span><i style="background:#1A1A1A"></i>Dose change</span></div></div>
          <div class="markers">${mk.map(k => markerCard(p, k)).join('')}</div>
        </div>
        <div class="col" style="gap:16px">
          <div class="card"><div class="card-h"><h3>Refill gate</h3><a class="r small muted" href="#/patient/${p.id}/protocol">Details</a></div><div class="card-b">${gateCard(p, g)}</div></div>
          <div class="card"><div class="card-h"><h3>Timeline</h3></div><div class="card-b"><div class="timeline">${tl.map(t => `<div class="tl ${t.cls}"><div class="d">${fmtDY(t.at)}</div><div class="t">${esc(t.t)}</div><div class="x">${esc(t.x)}</div></div>`).join('')}</div></div></div>
          ${p.messages.length ? `<div class="card"><div class="card-h"><h3>Latest message</h3><a class="r small muted" href="#/patient/${p.id}/messages">Open</a></div><div class="card-b"><div class="small muted">${p.messages[p.messages.length - 1].from === 'patient' ? p.first : esc(p.messages[p.messages.length - 1].who)} · ${rel(p.messages[p.messages.length - 1].at)}</div><div style="margin-top:4px">${esc(p.messages[p.messages.length - 1].text)}</div></div></div>` : ''}
        </div>
      </div>`;
  }

  function patientLabs(p) {
    const ks = M.ORDER;
    return `<div class="card" style="overflow:auto"><table class="tbl">
      <thead><tr><th>Date</th><th>Source</th><th>Timing</th>${ks.map(k => `<th style="text-align:right">${M.MARKERS[k].short}<div class="small" style="font-weight:400">${M.MARKERS[k].unit}</div></th>`).join('')}<th>Review</th><th>EHR</th><th></th></tr></thead>
      <tbody>${p.labs.slice().reverse().map(l => `<tr>
        <td><div>${fmtDY(l.date)}</div><div class="small muted">${fmtT(l.date)}</div></td>
        <td>${src(l.source)}${l.importedFrom ? `<div class="small muted">${esc(l.importedFrom)}</div>` : ''}</td>
        <td class="small">${esc(l.timing)}</td>
        ${ks.map(k => { const o = isOut(p, k, l.values[k]); return `<td style="text-align:right" class="num ${o === 'H' ? 'hi' : o === 'L' ? 'lo' : ''}">${fmtV(k, l.values[k])}${o ? ' ' + o : ''}</td>`; }).join('')}
        <td>${l.reviewed ? `<span class="small">${prov(l.reviewedBy).name}</span>` : `<a class="btn sm pri" href="#/review/${l.id}">Review</a>`}</td>
        <td>${l.ehr && l.ehr.status === 'synced' ? `<span class="small" style="color:var(--green)">${l.ehr.ref ? `<a href="${F.state.server.base}/${l.ehr.ref}" target="_blank">${l.ehr.ref}</a>` : 'Synced'}</span>` : l.ehr && l.ehr.status === 'error' ? chip('Retry', 'red') : '<span class="small muted">—</span>'}</td>
        <td><button class="btn sm ghost" data-act="fhir" data-p="${p.id}" data-l="${l.id}">FHIR</button></td></tr>`).join('')}</tbody></table></div>
      <div class="small muted" style="margin-top:10px">H/L = outside ${M.CLINIC.name}'s protocol ranges (Protocols & rules). Quest and Labcorp results arrive over HL7 ORU through the EHR; Matrix kit results arrive from the reader app.</div>`;
  }

  function patientProtocol(p, g) {
    const fills = []; let d = new Date(p.refill.lastFill); for (let i = 0; i < 5; i++) { fills.push(new Date(d)); d = new Date(d.getTime() - p.refill.supply * M.DAY); }
    const upcoming = []; let n = new Date(p.nextDue); for (let i = 0; i < 4; i++) { upcoming.push(new Date(n)); n = new Date(n.getTime() + (i === 0 ? p.cadence : 90) * M.DAY); }
    return `<div class="grid g2" style="align-items:start">
      <div class="col" style="gap:16px">
        <div class="card"><div class="card-h"><h3>Current prescription</h3></div><div class="card-b">
          <div style="font-size:16px;font-weight:600">${esc(p.dose)}</div><div class="muted">${M.PROTOCOLS[p.protocol].drug} · ${M.PROTOCOLS[p.protocol].route} · ${p.refill.supply}-day supply</div>
          <div class="sep"></div>
          <div class="row small"><span class="muted">Pharmacy</span><span class="right">${p.pharmacy} · e-Rx connected</span></div>
          <div class="row small" style="margin-top:6px"><span class="muted">Last fill</span><span class="right">${fmtDY(p.refill.lastFill)}</span></div>
          <div class="row small" style="margin-top:6px"><span class="muted">Next fill due</span><span class="right">${fmtDY(p.refill.nextDue)} (${relDay(p.refill.nextDue)})</span></div>
          <div class="row small" style="margin-top:6px"><span class="muted">Prescriber</span><span class="right">${provName(p.provider)}</span></div>
        </div></div>
        <div class="card"><div class="card-h"><h3>Dose history</h3></div><div class="card-b"><div class="timeline">
          ${p.doseChanges.slice().reverse().map(dc => `<div class="tl dark"><div class="d">${fmtDY(dc.date)} · ${prov(dc.by).name}</div><div class="t">${esc(dc.from)} → ${esc(dc.to)}</div><div class="x">${esc(dc.reason)}</div></div>`).join('')}
          <div class="tl lilac"><div class="d">${fmtDY(p.start)}</div><div class="t">Started ${esc(p.doseChanges.length ? p.doseChanges[0].from : p.dose)}</div><div class="x">Baseline T ${fmtV('tt', p.labs[0].values.tt)} ${M.MARKERS.tt.unit}</div></div>
        </div></div></div>
      </div>
      <div class="col" style="gap:16px">
        <div class="card"><div class="card-h"><h3>Refill gate</h3><span class="sub">Evaluated on every pharmacy request</span></div><div class="card-b">${gateCard(p, g)}
          <div class="sep"></div><div class="small muted" style="margin-bottom:6px">Fill history</div>
          ${fills.map((f, i) => `<div class="row small" style="padding:4px 0"><span>${fmtDY(f.toISOString())}</span><span class="muted right">${i === 0 ? 'Released' : 'Approved · all rules passed'}</span></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>Monitoring schedule</h3><span class="sub">Kits ship automatically</span></div><div class="card-b">
          ${upcoming.map((u, i) => `<div class="row small" style="padding:6px 0;border-bottom:1px solid var(--line-2)"><span style="width:90px">${fmtDY(u.toISOString())}</span><span>${i === 0 && p.cadence < 90 ? '6-week recheck after change' : 'Routine TRT panel'}</span><span class="muted right">ships ${fmtD(new Date(u.getTime() - 5 * M.DAY).toISOString())}</span></div>`).join('')}
        </div></div>
      </div></div>`;
  }

  function kitTimeline(k) {
    const steps = [['Ordered', k.ordered], ['Shipped', k.shipped], ['Delivered', k.delivered], ['Tested', k.tested], ['Resulted', k.tested]];
    return `<div class="timeline">${steps.map(s => `<div class="tl ${s[1] ? 'dark' : ''}"><div class="t" style="${s[1] ? '' : 'color:var(--ink-3)'}">${s[0]}</div><div class="d">${s[1] ? fmtDT(s[1]) : (s[0] === 'Delivered' && k.eta ? 'ETA ' + fmtD(k.eta) : '—')}</div></div>`).join('')}</div>`;
  }
  function patientKits(p) {
    return `<div class="card" style="overflow:hidden"><table class="tbl"><thead><tr><th>Kit</th><th>Status</th><th>Ordered</th><th>Carrier</th><th>Tracking</th><th>Lot</th><th>Trigger</th></tr></thead><tbody>
      ${p.kits.slice().reverse().map(k => `<tr class="click" data-act="kitd" data-p="${p.id}" data-k="${k.id}"><td class="mono">${k.id}</td><td>${kitChip(k)}</td><td>${fmtDY(k.ordered)}</td><td>${k.carrier}</td><td class="mono">${k.tracking || '—'}</td><td class="mono">${k.lot || '—'}</td><td class="small muted">${esc(k.auto || 'Routine')}</td></tr>`).join('') || '<tr><td colspan="7"><div class="empty">No kits yet.</div></td></tr>'}
      </tbody></table></div>`;
  }
  const kitChip = k => ({ ordered: chip('Ordered', 'grey'), transit: chip('In transit', 'blue'), delivered: chip('Delivered', 'yellow'), resulted: chip('Resulted', 'green') })[k.status];

  function patientMessages(p) {
    return `<div class="card" style="max-width:760px"><div class="card-b" style="display:flex;flex-direction:column;gap:12px;min-height:280px">
      ${p.messages.map(m => `<div style="align-self:${m.from === 'patient' ? 'flex-start' : 'flex-end'};max-width:70%"><div class="small muted" style="text-align:${m.from === 'patient' ? 'left' : 'right'}">${m.from === 'patient' ? p.first : esc(m.who)} · ${fmtDT(m.at)}</div><div style="background:${m.from === 'patient' ? '#F0EEEA' : 'var(--black)'};color:${m.from === 'patient' ? 'inherit' : '#fff'};padding:10px 13px;border-radius:14px;margin-top:3px">${esc(m.text)}</div></div>`).join('') || '<div class="empty">No messages yet.</div>'}
      </div><div class="card-b" style="border-top:1px solid var(--line);display:flex;gap:8px"><input id="msgIn" class="note" style="min-height:0;height:42px" placeholder="Message ${p.first} (SMS + app)"><button class="btn pri" data-act="send" data-p="${p.id}">${ic('send')}Send</button></div></div>`;
  }

  // ---------- review queue ----------
  function draftNote(p, l) {
    const prev = p.labs.filter(x => x !== l && x.date < l.date).slice(-2).reverse();
    const flags = M.flagsFor(p, l.values);
    const fl = flags.map(f => {
      const m = M.MARKERS[f.k]; const hist = prev.map(x => `${fmtV(f.k, x.values[f.k])}`).join(', ');
      return `${m.name} ${fmtV(f.k, l.values[f.k])} ${m.unit}${hist ? ` (prior ${hist})` : ''}${f.level === 'hold' ? ` — at/above ${M.HOLD.hct}% clinic hold threshold` : ` — ${f.dir === 'H' ? 'above' : 'below'} clinic range`}.`;
    });
    const ok = M.ORDER.filter(k => !flags.some(f => f.k === k) && ['tt', 'e2', 'hct', 'ft'].includes(k)).map(k => `${M.MARKERS[k].short} ${fmtV(k, l.values[k])}`).join(', ');
    const sym = p.messages.filter(m => m.from === 'patient' && M.daysUntil(m.at) >= -2 && /headache|puffy|tired|retention|acne|mood/i.test(m.text)).map(m => `Patient reports: "${m.text.split('. ').pop()}"`);
    return [`${l.source === 'Matrix kit' ? 'Matrix TRT Monitoring Panel' : l.source + ' panel'}, ${fmtD(l.date)} (${l.timing.toLowerCase()}).`, ...fl, ok ? `In range: ${ok}.` : '', ...sym, '', 'Plan: '].filter((x, i, a) => x !== '' || i === a.length - 2).join('\n');
  }

  V.review = (labId) => {
    const list = pending();
    if (!list.length) return `<div class="page"><div class="ph"><div><h1>Results to review</h1><div class="sub">Inbox zero</div></div></div><div class="card"><div class="empty" style="padding:60px"><div style="font-size:34px">✓</div>Every result is signed and in the EHR.</div></div></div>`;
    const sel = list.find(x => x.l.id === labId) || list[0];
    UI.reviewSel = sel.l.id;
    const { p, l, flags } = sel;
    const prev = p.labs.filter(x => x !== l && x.date < l.date).slice(-2).reverse();
    const g = M.gate(p);
    const marcus = p.id === 'marcus';
    const plan = flags.some(f => f.k === 'hct') ? ['Hold refill until recheck', 'Refer for therapeutic phlebotomy', 'Recheck kit in 2 weeks', 'Order sleep study', 'Schedule provider call'] : flags.some(f => f.k === 'e2') ? ['Recheck kit in 4 weeks', 'Discuss symptoms at follow-up', 'Schedule provider call'] : flags.some(f => f.dir === 'L') ? ['Confirm dose adherence and injection timing', 'Repeat kit in 1 week', 'Schedule provider call'] : ['Continue current protocol', 'Next routine kit in 90 days'];
    return `<div class="page">
      <div class="ph"><div><h1>Results to review</h1><div class="sub">${list.length} waiting · ${list.filter(x => x.flags.length).length} outside clinic range · signed results go straight to the EHR</div></div></div>
      <div class="rq">
        <div class="card rq-list">${list.map(x => `<a class="rq-item ${x.l.id === l.id ? 'on' : ''}" href="#/review/${x.l.id}">${av(x.p)}<div style="flex:1;min-width:0"><div class="row"><span class="n">${x.p.first} ${x.p.last}</span><span class="small muted right">${rel(x.l.date)}</span></div><div class="s">${M.PROTOCOLS[x.p.protocol].label} · ${x.l.source === 'Matrix kit' ? 'Matrix kit' : x.l.source}</div><div class="flags">${x.flags.length ? x.flags.map(f => chip(`${M.MARKERS[f.k].short} ${fmtV(f.k, x.l.values[f.k])}${f.dir === 'H' ? '↑' : '↓'}`, f.level === 'hold' ? 'red' : 'yellow')).join('') : chip('All in range', 'green')}</div></div></a>`).join('')}</div>
        <div class="col" style="gap:16px">
          <div class="card"><div class="card-h">${av(p)}<div><h3><a href="#/patient/${p.id}">${p.first} ${p.last}</a></h3><div class="sub">${p.age}${p.sex} · ${M.PROTOCOLS[p.protocol].label} · ${esc(p.dose)}</div></div><div class="r">${src(l.source)}<span class="small muted">${fmtDT(l.date)}</span></div></div>
            <div class="card-b">
              ${l.readQuality ? `<div class="row small muted" style="margin-bottom:10px;gap:14px"><span>${ic('cam', 13)} ${l.readQuality.frames}-frame burst read</span><span>${ic('clock', 13)} ${l.readQuality.window}</span><span style="color:var(--green)">${ic('check', 13)} ${l.readQuality.control}</span><span>${esc(l.timing)}</span></div>` : ''}
              <table class="cmp"><thead><tr><th>Marker</th><th>Clinic range</th>${prev.map(x => `<th>${fmtD(x.date)}</th>`).join('')}<th>Now</th><th></th></tr></thead><tbody>
              ${M.ORDER.map(k => { const o = isOut(p, k, l.values[k]); const [lo, hi] = range(p, k); return `<tr class="${o ? 'flag' : ''}"><td>${M.MARKERS[k].name} <span class="small muted">${M.MARKERS[k].unit}</span></td><td class="muted small">${lo != null || hi != null ? `${lo != null ? lo : '<'}${lo != null && hi != null ? '–' : ''}${hi != null ? hi : '+'}` : '—'}</td>${prev.map(x => `<td class="muted">${fmtV(k, x.values[k])}</td>`).join('')}<td class="now ${o === 'H' ? 'hi' : o === 'L' ? 'lo' : ''}" style="color:${o === 'H' ? '#C23A27' : o === 'L' ? 'var(--blue)' : ''}">${fmtV(k, l.values[k])}</td><td style="width:90px">${C.spark(p.labs.filter(x => x.date <= l.date).map(x => x.values[k]).slice(-5), { w: 70, h: 20, color: o ? '#FA5B47' : '#8A8984' })}</td></tr>`; }).join('')}
              </tbody></table>
              ${flags.some(f => f.k === 'hct') ? `<div style="margin-top:14px">${markerCard(p, 'hct', { h: 120 })}</div>` : ''}
            </div></div>
          <div class="grid g2" style="align-items:start">
            <div class="card"><div class="card-h"><h3>Note</h3><span class="sub">Facts pre-filled · plan is yours</span></div><div class="card-b">
              <textarea class="note" id="noteIn">${esc(draftNote(p, l))}</textarea>
              <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">${plan.map(x => `<button class="btn sm" data-plan="${esc(x)}">${ic('plus', 12)}${esc(x)}</button>`).join('')}</div>
            </div></div>
            <div class="card"><div class="card-h"><h3>When you sign</h3></div><div class="card-b">
              <div class="check-list" id="onSign">
                <label><input type="checkbox" checked data-do="ehr"> ${l.source === 'Matrix kit' ? `Write result + note to ${M.CLINIC.ehr.vendor} <span class="muted small right">FHIR DiagnosticReport</span>` : `Write signed note to ${M.CLINIC.ehr.vendor} <span class="muted small right">FHIR DocumentReference</span>`}</label>
                <label><input type="checkbox" checked data-do="release"> Release results to ${p.first}'s app</label>
                ${g.rules.some(r => r.id === 'hct' && !r.ok) ? `<label><input type="checkbox" checked data-do="hold"> Keep refill on hold, tell ${p.pharmacy}</label>` : p.refill.requested ? `<label><input type="checkbox" checked data-do="refill"> Release pending refill to ${p.pharmacy}</label>` : ''}
                ${flags.length ? `<label><input type="checkbox" ${marcus ? 'checked' : ''} data-do="recheck"> Ship recheck kit <span class="muted small right">arrives ${fmtD(M.at(3))}</span></label>` : `<label><input type="checkbox" checked data-do="schedule"> Schedule next kit <span class="muted small right">${fmtD(M.at(85))}</span></label>`}
                ${flags.length ? `<label><input type="checkbox" checked data-do="msg"> Message ${p.first} that a provider will call</label>` : ''}
              </div>
              <div class="row" style="margin-top:14px"><button class="btn pri" data-act="sign" data-p="${p.id}" data-l="${l.id}" style="flex:1;justify-content:center">${ic('check')}Sign & send</button><button class="btn" data-act="fhir" data-p="${p.id}" data-l="${l.id}" title="Preview FHIR payload">${ic('file')}FHIR</button></div>
              <div class="small muted" style="margin-top:8px">Signing as ${M.CLINIC.user.name}, ${M.CLINIC.user.cred}</div>
            </div></div>
          </div>
        </div></div></div>`;
  };

  async function signAndSend(pid, lid) {
    const p = byId(pid), l = p.labs.find(x => x.id === lid);
    const note = ($('#noteIn') || {}).value || draftNote(p, l);
    const dos = $$('#onSign input:checked').map(i => i.dataset.do);
    const signer = `${M.CLINIC.user.name}, ${M.CLINIC.user.cred}`;
    const stepsHtml = (st) => `<div class="steps">${st.map(s => `<div class="step ${s.st}"><span class="ic">${s.st === 'done' ? ic('check') : s.st === 'err' ? ic('x') : ''}</span><span>${s.t}</span>${s.x ? `<span class="small muted right">${s.x}</span>` : ''}</div>`).join('')}</div>`;
    const steps = [];
    const isMx = l.source === 'Matrix kit';
    const bundle = isMx ? F.buildBundle(p, l, note, signer) : F.buildNoteBundle(p, l, note, signer);
    const nObs = bundle.entry.filter(e => e.resource.resourceType === 'Observation').length;
    const render = (extra = '') => openDrawer(`Signing ${p.first} ${p.last}'s result`, stepsHtml(steps) + extra, `<button class="btn" data-close>Close</button>`);
    steps.push({ t: `Signed by ${signer}`, st: 'done', x: fmtT(new Date().toISOString()) });
    if (dos.includes('ehr')) {
      steps.push({ t: isMx ? `Built FHIR R4 transaction: ${p.fhirId ? '' : 'Patient (match on MRN), '}${nObs} Observations (LOINC), 1 DiagnosticReport` : `${l.source} values are already in the EHR via the lab interface · sending the signed note only (DocumentReference)`, st: 'done' });
      steps.push({ t: `POST ${F.state.server.base}`, st: 'run', x: F.state.server.name });
      render();
      try {
        const r = isMx ? await F.pushResult(p, l, note, signer) : await F.pushNote(p, l, note, signer);
        steps[steps.length - 1] = { t: `POST ${F.state.server.base}`, st: 'done', x: `${F.state.log[0].status} · ${F.state.log[0].ms} ms` };
        steps.push({ t: `${r.patientRef} ${p.fhirId && r.bundle.entry[0].resource.resourceType !== 'Patient' ? 'linked' : 'matched/created'}`, st: 'done' });
        steps.push({ t: isMx ? `${r.reportRef} + ${r.obsRefs.length} Observations created` : `${r.reportRef} (signed progress note) created`, st: 'done' });
        l.ehr = { status: 'synced', at: new Date().toISOString(), ref: r.reportRef, patientRef: r.patientRef, obs: r.obsRefs };
        logEvent('ehr', `<b>${p.first} ${p.last}</b>'s result written to the EHR · ${r.reportRef}`, p.id);
      } catch (e) {
        steps[steps.length - 1] = { t: `POST ${F.state.server.base}`, st: 'err', x: esc(e.message.slice(0, 80)) };
        l.ehr = { status: 'error', error: e.message };
      }
    }
    l.reviewed = true; l.reviewedBy = 'okafor'; l.note = note;
    p.notes.push({ at: new Date().toISOString(), by: 'okafor', text: note });
    const flags = M.flagsFor(p, l.values);
    if (dos.includes('release')) steps.push({ t: `Results released to ${p.first}'s app`, st: 'done' });
    if (dos.includes('hold')) { steps.push({ t: `Refill held · ${p.pharmacy} notified (Rx on hold, reason: Hct ${l.values.hct}%)`, st: 'done' }); p.refill.manualHold = true; }
    if (dos.includes('refill')) { steps.push({ t: `Refill released to ${p.pharmacy}`, st: 'done' }); p.refill.done = true; }
    if (dos.includes('recheck') || dos.includes('schedule')) {
      const soon = dos.includes('recheck');
      p.kits.push({ id: M.uid('KIT-'), status: 'ordered', carrier: 'UPS', tracking: '', ordered: new Date().toISOString(), auto: soon ? 'Recheck ordered at sign-off' : 'Scheduled 90-day kit' });
      if (soon) { p.cadence = 14; p.nextDue = M.at(14); } else { p.cadence = 90; p.nextDue = M.at(90); }
      steps.push({ t: soon ? `Recheck kit ordered · ships today, arrives ${fmtD(M.at(3))}` : `Next kit scheduled · ships ${fmtD(M.at(85))}`, st: 'done' });
    }
    if (dos.includes('msg')) {
      p.messages.push({ from: 'clinic', at: new Date().toISOString(), who: 'Matrix (automated)', text: `Hi ${p.first}, Dr. Okafor has reviewed your results and the team will call you today to go over next steps.` });
      steps.push({ t: `Message sent to ${p.first} (SMS + app)`, st: 'done' });
    }
    const ok = l.ehr && l.ehr.status === 'synced';
    render(ok ? `<div class="card" style="padding:14px;margin-top:4px"><div class="row"><b>Live in the EHR</b><span class="right">${chip('FHIR R4', 'green')}</span></div>
      <div class="small muted" style="margin:6px 0 10px">Open the records the clinic's EHR now holds:</div>
      <div class="col" style="gap:6px">
        <a class="btn sm" target="_blank" href="${F.state.server.base}/${l.ehr.ref}?_format=json">${ic('ext')}${l.ehr.ref}</a>
        <a class="btn sm" target="_blank" href="${F.state.server.base}/${l.ehr.patientRef}?_format=json">${ic('ext')}${l.ehr.patientRef}</a>
        <a class="btn sm" target="_blank" href="${F.state.server.base}/Observation?patient=${l.ehr.patientRef.split('/')[1]}&_sort=-date&_format=json">${ic('ext')}All Observations for this patient</a>
      </div></div>
      <details style="margin-top:14px"><summary class="small" style="cursor:pointer">Payload sent (${(JSON.stringify(bundle).length / 1024).toFixed(1)} KB)</summary><pre class="json" style="margin-top:8px">${jsonHL(bundle)}</pre></details>`
      : (l.ehr && l.ehr.status === 'error' ? `<div class="banner" style="background:var(--red-soft);color:#7A2416">${ic('alert')}EHR write failed; the result is signed and queued for retry. <button class="btn sm right" data-act="retry" data-p="${p.id}" data-l="${l.id}">Retry now</button></div>` : ''));
    toast(`${ic('check', 16)} Signed${ok ? ` · <a target="_blank" href="${F.state.server.base}/${l.ehr.ref}?_format=json">${l.ehr.ref}</a> in EHR` : ''}`);
    shell();
    const next = pending()[0];
    if (location.hash.startsWith('#/review')) location.hash = next ? `#/review/${next.l.id}` : '#/review';
    else route();
  }

  // ---------- refills ----------
  V.refills = () => {
    const reqs = refillReqs().sort((a, b) => ({ hold: 0, wait: 1, ok: 2 })[a.g.state] - ({ hold: 0, wait: 1, ok: 2 })[b.g.state]);
    const done = M.patients.filter(p => p.refill.done);
    return `<div class="page">
      <div class="ph"><div><h1>Refills</h1><div class="sub">Every pharmacy request is pre-checked against your protocol rules. A prescriber signs each release (EPCS, Schedule III).</div></div>
        <div class="acts"><button class="btn pri" data-act="batchSign" ${reqs.some(r => r.g.state === 'ok') ? '' : 'disabled'}>${ic('check')}Sign clear refills (${reqs.filter(r => r.g.state === 'ok').length})</button></div></div>
      <div class="grid g4" style="margin-bottom:16px">
        <div class="card kpi"><div class="lb">Requests open</div><div class="v">${reqs.length}</div></div>
        <div class="card kpi"><div class="lb">On hold</div><div class="v" style="color:#C23A27">${reqs.filter(r => r.g.state === 'hold').length}</div><div class="d">kit auto-sent to each</div></div>
        <div class="card kpi"><div class="lb">Released, last 30 days</div><div class="v">54</div><div class="d">92% signed in a batch, no chart-pulling</div></div>
        <div class="card kpi"><div class="lb">Median request → release</div><div class="v">11 min</div><div class="d">was 2.3 days by phone and fax</div></div>
      </div>
      <div class="card" style="overflow:hidden"><table class="tbl"><thead><tr><th>Patient</th><th>Request</th><th>Pharmacy</th><th>Received</th><th>Rules</th><th>Decision</th><th></th></tr></thead><tbody>
        ${reqs.map(({ p, g }) => `<tr>
          <td><a class="pname" href="#/patient/${p.id}">${av(p)}<div><div class="n">${p.first} ${p.last}</div><div class="s">${esc(p.dose.split(' (')[0])}</div></div></a></td>
          <td class="small">${esc(p.refill.requested.rx)}</td><td class="small">${p.refill.requested.from}</td><td class="small">${rel(p.refill.requested.at)}</td>
          <td><div class="row" style="gap:4px;flex-wrap:wrap">${g.rules.map(r => { const lbl = r.id === 'current' ? (r.ok ? 'Labs current' : 'Labs ' + r.detail.replace('Last draw ', '').replace(' ago', ' old')) : r.id === 'reviewed' ? (r.ok ? 'Signed' : 'Unsigned') : (r.ok ? `Hct < ${M.HOLD.hct}%` : r.detail); return `<span title="${esc(r.label + ': ' + r.detail)}">${chip(lbl, r.ok ? 'green' : 'red')}</span>`; }).join('')}</div></td>
          <td>${g.state === 'ok' ? chip('Pre-checked', 'green', true) : g.state === 'wait' ? chip('Waiting on signature', 'lilac', true) : chip('Hold', 'red', true)}${g.state === 'hold' && M.activeKit(p) ? `<div class="small muted" style="margin-top:3px">Kit ${M.activeKit(p).status === 'transit' ? 'arrives ' + fmtD(M.activeKit(p).eta) : M.activeKit(p).status}</div>` : ''}</td>
          <td style="text-align:right">${g.state === 'ok' ? `<button class="btn sm pri" data-act="release" data-p="${p.id}">Sign</button>` : g.state === 'wait' ? `<a class="btn sm" href="#/review/${M.lastLab(p).id}">Review</a>` : `<button class="btn sm" data-act="override" data-p="${p.id}">Override…</button>`}</td></tr>`).join('') || '<tr><td colspan="7"><div class="empty">No open requests.</div></td></tr>'}
      </tbody></table></div>
      ${done.length ? `<div class="small muted" style="margin-top:12px">${done.length} released this session: ${done.map(p => p.first + ' ' + p.last).join(', ')}</div>` : ''}
    </div>`;
  };

  // ---------- kits ----------
  V.kits = () => {
    const all = M.patients.flatMap(p => p.kits.map(k => ({ p, k })));
    const lanes = [['ordered', 'Ordered', all.filter(x => x.k.status === 'ordered')], ['transit', 'In transit', all.filter(x => x.k.status === 'transit')], ['delivered', 'Delivered · waiting on patient', all.filter(x => x.k.status === 'delivered')],
      ['resulted', 'Resulted (7 days)', all.filter(x => x.k.status === 'resulted' && M.daysUntil(x.k.tested) >= -7)]];
    const dueNoKit = M.patients.filter(p => { const s = M.status(p); return (s.key === 'due' || s.key === 'overdue') && !M.activeKit(p); });
    return `<div class="page">
      <div class="ph"><div><h1>Kits</h1><div class="sub">Matrix TRT Monitoring Panel · ships automatically 5 days before each patient is due</div></div>
        <div class="acts"><button class="btn pri" data-act="bulkKits" ${dueNoKit.length ? '' : 'disabled'}>${ic('box')}Ship early to ${dueNoKit.length} patients</button></div></div>
      <div class="board" style="grid-template-columns:repeat(5,1fr)">
        <div class="lane" style="background:#FBF3E6"><h4>${ic('clock', 14)}Due in 6–14 days<span class="c">${dueNoKit.length}</span></h4>${dueNoKit.map(p => `<div class="kit" data-href="#/patient/${p.id}"><div class="n">${p.first} ${p.last}</div><div class="s">Due ${fmtD(p.nextDue)} · ${relDay(p.nextDue)}</div></div>`).join('')}</div>
        ${lanes.map(([k, label, items]) => `<div class="lane"><h4>${label}<span class="c">${items.length}</span></h4>${items.sort((a, b) => (b.k.ordered || '').localeCompare(a.k.ordered || '')).map(({ p, k: kit }) => `<div class="kit" data-act="kitd" data-p="${p.id}" data-k="${kit.id}"><div class="row"><span class="n">${p.first} ${p.last}</span><span class="right">${kit.carrier ? `<span class="small muted">${kit.carrier}</span>` : ''}</span></div><div class="s">${kit.status === 'transit' && kit.eta ? 'ETA ' + fmtD(kit.eta) : kit.status === 'delivered' ? 'Delivered ' + relDay(kit.delivered) + (kit.reminder ? ' · reminded' : '') : kit.status === 'resulted' ? 'Resulted ' + relDay(kit.tested) : 'Ordered ' + relDay(kit.ordered)}</div>${kit.auto ? `<div class="trk">${esc(kit.auto)}</div>` : ''}</div>`).join('')}</div>`).join('')}
      </div></div>`;
  };

  // ---------- integrations ----------
  V.integrations = () => {
    const st = F.state;
    const ints = [
      ['EHR', [['El', '#2B6CB0', 'Elation Health', 'Patients, problems, meds in · signed results + notes out', 'Connected'], ['He', '#16A085', 'Healthie', 'Popular with virtual TRT/HRT clinics · API + FHIR', 'Available'], ['At', '#7B2D8E', 'athenahealth', 'FHIR R4 + athenaOne Marketplace', 'Available'], ['Ce', '#C0392B', 'Cerbo', 'Functional & hormone medicine EHR', 'Available'], ['Om', '#D35400', 'OptiMantra', 'Integrative / HRT clinics', 'Available'], ['Ep', '#B7312C', 'Epic · Oracle Health', 'SMART on FHIR launch inside the chart', 'Beta']]],
      ['Pharmacy', [['Em', '#1F3A5F', 'Empower Pharmacy', 'Refill requests in, gated releases out', 'Connected'], ['Ol', '#0E7C86', 'Olympia Pharmacy', 'e-Rx + refill status', 'Connected'], ['Be', '#5A3E85', 'Belmar Pharma Solutions', 'e-Rx + refill status', 'Connected']]],
      ['Labs & logistics', [['Q', '#2E7D32', 'Quest Diagnostics', 'HL7 v2 ORU results via the EHR', 'Connected'], ['Lc', '#004B87', 'Labcorp', 'HL7 v2 ORU results via the EHR', 'Connected'], ['UP', '#4E342E', 'UPS · USPS · FedEx', 'Kit labels, tracking, delivery events', 'Connected']]],
      ['Patient data', [['Ou', '#1A1A1A', 'Oura', 'Sleep, HRV, temperature', 'Available'], ['Wh', '#222', 'WHOOP', 'Recovery, strain, sleep', 'Available'], ['', '#FA5B47', 'Apple Health', 'Via the Matrix patient app', 'Connected']]],
    ];
    const statusChip = s => s === 'Connected' ? chip('Connected', 'green', true) : s === 'Beta' ? chip('Beta', 'lilac') : chip('Available', 'grey');
    const synced = M.patients.reduce((a, p) => a + p.labs.filter(l => l.ehr && l.ehr.status === 'synced').length, 0);
    return `<div class="page">
      <div class="ph"><div><h1>Integrations</h1><div class="sub">Matrix sits beside the EHR: it reads the chart and writes signed results back, so nothing is double-entered</div></div></div>
      <div class="card" style="margin-bottom:16px"><div class="card-h"><div class="int" style="padding:0;flex-direction:row;align-items:center"><div class="lg" style="background:#2B6CB0">El</div><div><h3>Clinic EHR · HL7 FHIR R4</h3><div class="sub">Demo endpoint: ${st.server.name} (${st.server.base})</div></div></div>
        <div class="r">${st.status === 'connected' ? chip(`Connected · FHIR ${st.meta.fhirVersion}`, 'green', true) : st.status === 'error' ? chip('Unreachable', 'red', true) : chip('Checking…', 'grey')}
          <select class="btn sm" data-server>${Object.values(F.SERVERS).map(s => `<option value="${s.id}" ${s.id === st.server.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
          <button class="btn sm" data-act="test">${ic('refresh')}Test</button><button class="btn sm pri" data-act="import">${ic('down')}Import patients</button></div></div>
        <div class="card-b">
          <div class="grid g4" style="margin-bottom:14px">
            <div><div class="small muted">Server</div><div style="font-weight:600">${st.meta && st.meta.software ? esc(st.meta.software) : '—'}</div></div>
            <div><div class="small muted">Results synced to EHR</div><div style="font-weight:600">${synced} reports</div></div>
            <div><div class="small muted">Inbound</div><div style="font-weight:600">Patient, Observation, MedicationRequest</div></div>
            <div><div class="small muted">Outbound</div><div style="font-weight:600">Patient, Observation, DiagnosticReport</div></div>
          </div>
          <div class="grid g2" style="align-items:start">
            <div><div class="row" style="margin-bottom:6px"><b class="small">Live request log</b><span class="small muted right">real HTTP to ${new URL(st.server.base).host}</span></div>
              <div class="log" id="fhirLog">${logHtml()}</div></div>
            <div><b class="small">Field mapping</b><table class="tbl map" style="margin-top:6px"><thead><tr><th>Matrix marker</th><th>LOINC</th><th>UCUM</th></tr></thead><tbody>${M.ORDER.map(k => `<tr><td>${M.MARKERS[k].name}</td><td class="mono">${M.MARKERS[k].loinc}</td><td class="mono">${M.MARKERS[k].ucum}</td></tr>`).join('')}<tr><td>Panel</td><td class="mono" colspan="2">matrixbio.tech/panels#TRT-MON-1</td></tr></tbody></table></div>
          </div></div></div>
      ${ints.map(([h, items]) => `<h3 style="font-size:13px;color:var(--ink-2);margin:20px 0 10px">${h}</h3><div class="ints">${items.map(i => `<div class="card int"><div class="row"><div class="lg" style="background:${i[1]}">${i[0] || ic('drop', 18)}</div><div><div class="n">${i[2]}</div></div><span class="right">${statusChip(i[4])}</span></div><div class="d">${i[3]}</div></div>`).join('')}</div>`).join('')}
    </div>`;
  };
  function logHtml() {
    const L = F.state.log; if (!L.length) return '<div class="muted small" style="padding:10px 0">No requests yet.</div>';
    return L.map(e => `<div class="l"><span class="muted">${e.t.toLocaleTimeString('en-US', { hour12: false })}</span><b>${e.method}</b><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(e.url)}">${esc(e.label || e.url.replace(F.state.server.base, ''))}</span><span class="${e.ok ? 'ok' : e.status === '…' ? 'muted' : 'err'}">${e.status}</span><span class="muted">${e.ms != null ? e.ms + ' ms' : ''}</span></div>`).join('');
  }

  async function importFlow() {
    openDrawer('Import patients from EHR', `<div class="row" style="margin-bottom:12px"><input id="impQ" class="note" style="min-height:0;height:38px" placeholder="Search by name, or leave blank for male patients 30–64"><button class="btn" data-act="impSearch">${ic('search')}Search</button></div><div id="impList"><div class="steps"><div class="step run"><span class="ic"></span>Querying ${F.state.server.name}…</div></div></div>`,
      `<span class="small muted" style="margin-right:auto">Reads Patient, Observation, MedicationRequest</span><button class="btn" data-close>Cancel</button><button class="btn pri" data-act="impGo">${ic('down')}Import selected</button>`);
    impSearch();
  }
  async function impSearch() {
    const q = ($('#impQ') || {}).value || '';
    $('#impList').innerHTML = `<div class="steps"><div class="step run"><span class="ic"></span>Querying ${F.state.server.name}…</div></div>`;
    try {
      const list = await F.searchPatients(q);
      UI.impResults = list;
      const existing = new Set(M.patients.map(p => p.fhirId).filter(Boolean));
      $('#impList').innerHTML = list.length ? `<div class="check-list">${list.map((r, i) => `<label><input type="checkbox" data-i="${i}" ${existing.has(r.id) ? 'disabled' : ''} ${i < 2 && !existing.has(r.id) ? 'checked' : ''}><div style="flex:1"><div style="font-weight:600">${esc(r.first)} ${esc(r.last)}</div><div class="small muted">${r.gender || ''} · DOB ${r.birthDate || '—'} · ${esc(r.city || '')}${r.state ? ', ' + r.state : ''}</div></div><span class="mono muted">Patient/${esc(r.id.slice(0, 13))}${r.id.length > 13 ? '…' : ''}</span>${existing.has(r.id) ? chip('In Matrix', 'green') : ''}</label>`).join('')}</div>` : '<div class="empty">No patients found.</div>';
    } catch (e) { $('#impList').innerHTML = `<div class="banner" style="background:var(--red-soft);color:#7A2416">${ic('alert')}${esc(e.message)}</div>`; }
  }
  async function impGo() {
    const picks = $$('#impList input:checked').map(i => UI.impResults[+i.dataset.i]);
    if (!picks.length) return toast('Select at least one patient');
    const steps = picks.map(r => ({ r, st: 'run', x: '' }));
    const draw = () => { $('.drawer-b').innerHTML = `<div class="steps">${steps.map(s => `<div class="step ${s.st}"><span class="ic">${s.st === 'done' ? ic('check') : s.st === 'err' ? ic('x') : ''}</span><span>${esc(s.r.first)} ${esc(s.r.last)}</span><span class="small muted right">${s.x}</span></div>`).join('')}</div>`; };
    draw(); $('.drawer-f').innerHTML = `<button class="btn" data-close>Close</button>`;
    let firstId = null;
    for (const s of steps) {
      try {
        const [labs, meds] = await Promise.all([F.fetchLabs(s.r.id), F.fetchMeds(s.r.id).catch(() => [])]);
        const age = s.r.birthDate ? Math.floor((Date.now() - new Date(s.r.birthDate)) / 31557600000) : 40;
        const p = {
          id: 'ehr-' + s.r.id.slice(0, 8), fhirId: s.r.id, mrn: 'NL-' + (49000 + Math.floor(Math.random() * 900)), first: s.r.first, last: s.r.last, sex: s.r.gender === 'female' ? 'F' : 'M', age,
          dob: s.r.birthDate || '1985-01-01', phone: s.r.phone || '—', email: '', city: s.r.city || '—', state: s.r.state || '', provider: 'okafor', protocol: s.r.gender === 'female' ? 'hrt-f' : 'trt-im',
          dose: s.r.gender === 'female' ? M.DOSES['hrt-f'][0] : M.DOSES['trt-im'][0], start: new Date().toISOString(), pharmacy: 'Empower Pharmacy', av: [['#E7EEFC', '#3B6FD8'], ['#F6EAFE', '#8B4FC0']][Math.floor(Math.random() * 2)],
          ehrId: 'Patient/' + s.r.id, labs: [], doseChanges: [], kits: [], messages: [], notes: [], tags: ['New', 'Imported from EHR'], refill: { supply: 28, lastFill: new Date().toISOString(), nextDue: M.at(28) }, cadence: 42,
        };
        const lo = k => labs.find(x => x.loinc === M.MARKERS[k].loinc);
        const hct = lo('hct'), tt = lo('tt');
        const vals = { tt: tt ? tt.value : null, ft: null, e2: null, hct: hct ? Math.round(hct.value * 10) / 10 : null, shbg: null, lh: null, fsh: null };
        const bdate = (hct || tt || {}).date || M.at(-20);
        p.labs.push({ id: M.uid('LAB-'), date: bdate, day: M.daysUntil(bdate), source: 'Quest Diagnostics', specimen: 'Venous', timing: 'Baseline (from EHR)', values: vals, reviewed: true, reviewedBy: 'okafor', ehr: { status: 'synced' }, phase: 'baseline', importedFrom: `EHR · ${labs.length} prior Observations · ${meds.length} meds` });
        p.nextDue = M.at(42);
        p.kits.push({ id: M.uid('KIT-'), status: 'ordered', carrier: 'UPS', tracking: '', ordered: new Date().toISOString(), auto: 'Week-6 kit, scheduled on enrollment' });
        p.importMeds = meds;
        M.patients.unshift(p); firstId = firstId || p.id;
        s.st = 'done'; s.x = `${labs.length} labs${hct ? ` · Hct ${vals.hct}%` : ''} · ${meds.length} meds`;
        logEvent('ehr', `Imported <b>${p.first} ${p.last}</b> from the EHR · first kit queued`, p.id);
      } catch (e) { s.st = 'err'; s.x = esc(e.message.slice(0, 60)); }
      draw();
    }
    $('.drawer-f').innerHTML = `<button class="btn" data-close>Close</button>${firstId ? `<a class="btn pri" href="#/patient/${firstId}" data-close>Open chart</a>` : ''}`;
    shell(); if (location.hash.startsWith('#/patients') || location.hash.startsWith('#/integrations')) route();
  }

  // ---------- insights ----------
  V.insights = () => {
    const months = []; for (let i = 11; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(d); }
    const live = 5; // index where Matrix went live (~7 months ago)
    const cur = months.map((d, i) => ({ x: i, y: i < live ? 54 + Math.sin(i) * 3 + i * .4 : Math.min(93, 66 + (i - live) * 6 + Math.sin(i) * 1.5), tip: '' }));
    cur[11].y = Math.round(100 * M.patients.filter(p => M.status(p).key !== 'overdue').length / M.patients.length);
    cur.forEach((p, i) => { p.y = Math.round(p.y); p.tip = `${months[i].toLocaleDateString('en-US', { month: 'short' })}: ${p.y}% of patients with current labs`; });
    const ret = months.map((d, i) => ({ x: i, y: Math.round(i < live ? 71 - i * .6 : 70 + (i - live) * 2.4), tip: '' }));
    ret.forEach((p, i) => { p.tip = `${months[i].toLocaleDateString('en-US', { month: 'short' })}: ${p.y}% retained at 6 mo`; });
    const xl = months.map((d, i) => ({ x: i, label: d.toLocaleDateString('en-US', { month: 'short' }) })).filter((_, i) => i % 2 === 0);
    const tat = [{ label: 'Before', v: 98, color: '#CFCCC5', tip: 'Before Matrix: 4.1 days result → signed' }, ...[22, 14, 9, 7, 6, 5.2].map((v, i) => ({ label: months[live + 1 + i] ? months[live + 1 + i].toLocaleDateString('en-US', { month: 'short' }) : '', v, color: '#1A1A1A', tip: `${v} h result → signed` }))];
    return `<div class="page">
      <div class="ph"><div><h1>Insights</h1><div class="sub">${M.CLINIC.name} · since switching monitoring to Matrix on ${fmtDY(M.at(M.GO_LIVE))}</div></div><div class="acts"><span class="demo-tag">Illustrative demo data</span></div></div>
      <div class="grid g4">
        <div class="card kpi"><div class="lb">Patients with labs on schedule</div><div class="v">${cur[11].y}%</div><div class="d" style="color:var(--green)">▲ from ${cur[live - 1].y}% before go-live</div></div>
        <div class="card kpi"><div class="lb">Result → signed (median)</div><div class="v">5.2 h</div><div class="d" style="color:var(--green)">▼ from 4.1 days</div></div>
        <div class="card kpi"><div class="lb">Staff hours on refills / wk</div><div class="v">1.5</div><div class="d" style="color:var(--green)">▼ from 6 (phone and fax)</div></div>
        <div class="card kpi"><div class="lb">6-month patient retention</div><div class="v">${ret[11].y}%</div><div class="d" style="color:var(--green)">▲ from ${ret[live - 1].y}% before go-live</div></div>
      </div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card"><div class="card-h"><h3>Patients with labs on schedule</h3><span class="sub">not past their due date</span></div><div class="card-b chart">${C.series({ series: [{ color: '#1A1A1A', fill: 'rgba(228,185,253,.25)', values: cur }], yMin: 40, yMax: 100, ySuffix: '%', xLabels: xl, marker: { x: live - .5, label: 'Matrix live' } })}</div></div>
        <div class="card"><div class="card-h"><h3>Result to provider sign-off</h3><span class="sub">median hours</span></div><div class="card-b chart">${C.bars({ data: tat, max: 110 })}</div></div>
        <div class="card"><div class="card-h"><h3>6-month retention</h3><span class="sub">patients still on protocol</span></div><div class="card-b chart">${C.series({ series: [{ color: '#FA5B47', values: ret }], yMin: 50, yMax: 100, ySuffix: '%', xLabels: xl, marker: { x: live - .5, label: 'Matrix live' } })}</div></div>
        <div class="card"><div class="card-h"><h3>Safety catches</h3><span class="sub">last 90 days</span></div><div class="card-b">
          <table class="tbl"><tbody>
            <tr><td>Hct ≥ 54% caught before a refill went out</td><td class="num" style="text-align:right;font-weight:600">3</td></tr>
            <tr><td>E2 above range, flagged same day</td><td class="num" style="text-align:right;font-weight:600">8</td></tr>
            <tr><td>Refills released without current labs</td><td class="num" style="text-align:right;font-weight:600;color:var(--green)">0</td></tr>
            <tr><td>Patients who lapsed on labs, re-engaged by auto-kit</td><td class="num" style="text-align:right;font-weight:600">11</td></tr>
          </tbody></table></div></div>
      </div></div>`;
  };

  // ---------- settings ----------
  V.settings = () => {
    const row = (g, k) => { const [lo, hi] = M.RANGES[g][k]; return `<tr><td>${M.MARKERS[k].name}</td><td class="mono small">${M.MARKERS[k].loinc}</td><td><input class="btn sm" style="width:80px" data-rng="${g}|${k}|0" value="${lo != null ? lo : ''}" placeholder="—"></td><td><input class="btn sm" style="width:80px" data-rng="${g}|${k}|1" value="${hi != null ? hi : ''}" placeholder="—"></td><td class="small muted">${M.MARKERS[k].unit}</td></tr>`; };
    const pts = M.patients.length, plan = M.CLINIC.plan;
    return `<div class="page">
      <div class="ph"><div><h1>Protocols & rules</h1><div class="sub">Your clinic's numbers. Matrix flags against them and runs the workflow; dosing decisions stay with your providers.</div></div></div>
      <div class="grid g2" style="align-items:start">
        <div class="card"><div class="card-h"><h3>Target ranges · men's TRT</h3></div><div class="card-b"><table class="tbl"><thead><tr><th>Marker</th><th>LOINC</th><th>Low</th><th>High</th><th></th></tr></thead><tbody>${M.ORDER.map(k => row('m', k)).join('')}</tbody></table>
          <div class="row" style="margin-top:12px"><span class="small">Hematocrit hold threshold</span><input class="btn sm right" style="width:80px" data-hold value="${M.HOLD.hct}"><span class="small muted">%</span></div></div></div>
        <div class="col" style="gap:16px">
          <div class="card"><div class="card-h"><h3>Monitoring & refill rules</h3></div><div class="card-b col" style="gap:12px">
            <div class="row"><span>Labs count as current for</span><input class="btn sm right" style="width:70px" data-rule="labWindow" value="${M.CLINIC.rules.labWindow}"><span class="small muted">days</span></div>
            <div class="row"><span>Routine monitoring interval</span><input class="btn sm right" style="width:70px" data-rule="stableCadence" value="${M.CLINIC.rules.stableCadence}"><span class="small muted">days</span></div>
            <div class="row"><span>Recheck after a dose change</span><input class="btn sm right" style="width:70px" data-rule="changeCadence" value="${M.CLINIC.rules.changeCadence}"><span class="small muted">days</span></div>
            <label class="row"><input type="checkbox" checked> Auto-ship a kit when a refill is held for stale labs</label>
            <label class="row"><input type="checkbox" checked> Queue refills that pass every rule for one-click batch signing</label>
            <label class="row"><input type="checkbox" checked> Release in-range results to the patient as soon as they're signed</label>
            <label class="row"><input type="checkbox" checked> Remind patients 3 days and 1 day before a test</label>
          </div></div>
          <div class="card"><div class="card-h"><h3>Plan</h3></div><div class="card-b">
            <div class="row"><div><div style="font-weight:600">${plan.name}</div><div class="small muted">$${plan.perPatient} per active patient / month · ${plan.kitsIncluded} TRT panels per patient / year included · extra kits $${plan.extraKit}</div></div></div>
            <div class="sep"></div>
            <div class="row small"><span class="muted">Active patients this month</span><b class="right">${pts}</b></div>
            <div class="row small" style="margin-top:6px"><span class="muted">Estimated December invoice</span><b class="right">$${(pts * plan.perPatient).toLocaleString()}</b></div>
          </div></div>
        </div></div></div>`;
  };

  // ---------- patient app ----------
  V.app = () => {
    const p = byId(UI.appPatient) || M.patients[0];
    return `<div class="page">
      <div class="ph"><div><h1>Patient app</h1><div class="sub">What ${p.first} sees. Same data, same rules, no separate system.</div></div>
        <div class="acts"><select class="btn" data-apppt>${['marcus', 'tom', 'derek', 'laura', 'ryan'].map(id => byId(id)).map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${x.first} ${x.last}</option>`).join('')}</select></div></div>
      <div class="phone-stage">
        <div class="phone"><div class="screen"><div class="notch"></div><div class="sbar"><span>${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '')}</span><span style="letter-spacing:1px">●●●● 5G</span></div>
          <div class="pscroll" id="pscroll">${appScreen(p)}</div>
          <div class="ptabs">${[['home', 'home', 'Home'], ['test', 'drop', 'Test'], ['results', 'chart', 'Results'], ['msgs', 'msg', 'Messages']].map(t => `<button class="${UI.appTab === t[0] ? 'on' : ''}" data-ptab="${t[0]}">${ic(t[1])}${t[2]}</button>`).join('')}</div>
        </div></div>
        <div class="side-notes">
          <h3>Why patients stay with the clinic</h3>
          <ul>
            <li>Kits show up before they're due. No lab visit, no requisition.</li>
            <li>The app times the read, so every result is taken in the valid window.</li>
            <li>Results come back the same day, after the provider signs.</li>
            <li>Refill status is always visible: what's holding it and what clears it.</li>
            <li>Messages go to the care team, threaded into the chart.</li>
          </ul>
          <div class="sep"></div>
          <div class="small muted">Results are released only after a provider signs. The app explains values against the clinic's own ranges and never suggests dose changes.</div>
        </div>
      </div></div>`;
  };
  function appScreen(p) {
    const g = M.gate(p), kit = M.activeKit(p), rel_ = p.labs.filter(l => l.reviewed), last = rel_[rel_.length - 1];
    if (UI.appTab === 'home') return `
      <div class="small muted" style="margin-top:6px">${M.CLINIC.name}</div><div class="ptitle">Hi ${p.first}</div>
      <div class="pcard grad"><div class="small" style="opacity:.75">Next test</div><div style="font-family:var(--display);font-size:22px;margin:2px 0">${M.lastLab(p).reviewed === false ? 'Done ' + relDay(M.lastLab(p).date) + ' ✓' : fmtD(p.nextDue)}</div><div class="small">${kit ? (kit.status === 'transit' ? `Kit arriving ${fmtD(kit.eta)} · ${kit.carrier}` : kit.status === 'delivered' ? 'Your kit is here. Test before your next injection.' : 'Kit ships soon') : M.lastLab(p).reviewed ? `Kit ships ${fmtD(new Date(new Date(p.nextDue) - 5 * M.DAY).toISOString())}` : `${provName(p.provider)} is reviewing your results`}</div>
        ${kit && kit.status === 'delivered' ? `<button class="pbtn" style="margin-top:12px" data-ptab="test">Start test</button>` : ''}</div>
      <div class="pcard"><div class="row"><div style="font-weight:600">Refill</div><span class="right">${g.state === 'ok' ? chip('Ready', 'green') : g.state === 'wait' ? chip('Reviewing', 'lilac') : chip('On hold', 'yellow')}</span></div>
        <div class="small muted" style="margin-top:4px">${g.state === 'ok' ? `${p.pharmacy} will ship ${fmtD(p.refill.nextDue)}` : g.state === 'wait' ? 'Releases as soon as your provider signs your results' : g.fails.some(f => f.id === 'current') ? 'Complete your test to release your refill' : 'Your care team will call you about next steps'}</div></div>
      <div class="pcard"><div style="font-weight:600">Protocol</div><div class="small" style="margin-top:4px">${esc(p.dose)}</div><div class="small muted">${provName(p.provider)}</div></div>`;
    if (UI.appTab === 'test') {
      const S = [
        ['Get ready', 'Test before your next injection. Wash your hands in warm water for 30 seconds.', 'Start'],
        ['Collect', 'Lance the side of your fingertip and fill the collector to the line.', 'Next'],
        ['Run the test', 'Press the collector into the cassette, then add 2 drops of buffer.', 'Start timer'],
        ['Wait', '', ''],
        ['Scan', 'Hold the cassette inside the frame. We take 5 photos and average them.', 'Scan'],
        ['Sent', `Your results are with ${provName(p.provider)}. You'll get a notification when they're signed.`, 'Done'],
      ];
      const s = UI.testStep, st = S[s];
      let mid = `<div class="small muted" style="margin-bottom:14px">${st[1]}</div>`;
      if (s === 3) { const left = UI.timerLeft != null ? UI.timerLeft : 600; mid = `<div class="ring" style="width:190px;height:190px">${C.ring(1 - left / 600, { r: 82, sw: 12 })}<div class="c"><div><b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b><span class="small muted">until the read window</span></div></div></div><button class="btn sm" style="margin:0 auto 12px;display:flex" data-act="ffwd">Skip ahead (demo)</button>`; }
      if (s === 4) mid = `<div style="height:200px;border-radius:18px;background:#1A1A1A;position:relative;margin-bottom:12px;overflow:hidden"><div style="position:absolute;inset:30px 70px;border:2px dashed #E4B9FD;border-radius:10px"></div><div style="position:absolute;left:96px;right:96px;top:44px;bottom:44px;background:#F3F1EC;border-radius:6px"><div style="position:absolute;left:12px;right:12px;top:40%;height:3px;background:#C9A2A0"></div><div style="position:absolute;left:12px;right:12px;top:58%;height:3px;background:#B98886"></div></div><div style="position:absolute;bottom:8px;width:100%;text-align:center;color:#fff;font-size:11px">Read window open · 10:42</div></div>`;
      if (s === 5) mid = `<div style="text-align:center;font-size:50px;margin:16px 0">✓</div><div class="small muted" style="text-align:center;margin-bottom:16px">${st[1]}</div>`;
      return `<div class="small muted" style="margin-top:6px">Matrix TRT panel · step ${Math.min(s + 1, 6)} of 6</div><div class="ptitle">${st[0]}</div>${mid}${st[2] ? `<button class="pbtn" data-act="tnext">${st[2]}</button>` : ''}`;
    }
    if (UI.appTab === 'results') {
      if (!last) return `<div class="ptitle">Results</div><div class="small muted">Nothing released yet.</div>`;
      const ks = group(p) === 'f' ? ['e2', 'tt', 'fsh', 'shbg'] : ['tt', 'ft', 'e2', 'hct'];
      return `<div class="small muted" style="margin-top:6px">Signed by ${prov(last.reviewedBy).name} · ${fmtD(last.date)}</div><div class="ptitle">Results</div>
        ${ks.map(k => { const o = isOut(p, k, last.values[k]); return `<div class="pcard"><div class="row"><div><div class="small muted">${M.MARKERS[k].name}</div><div style="font-family:var(--display);font-size:22px">${fmtV(k, last.values[k])} <span class="small muted">${M.MARKERS[k].unit}</span></div></div><span class="right">${o ? chip('Talk to your team', 'yellow') : chip('In your range', 'green')}</span></div>${C.spark(p.labs.filter(l => l.reviewed).map(l => l.values[k]).slice(-6), { w: 260, h: 30, color: '#1A1A1A', dot: o ? '#FA5B47' : '#2F8F5E' })}</div>`; }).join('')}
        ${M.lastLab(p).reviewed ? '' : `<div class="pcard" style="background:var(--lilac-soft);border:0"><div class="small">Your ${fmtD(M.lastLab(p).date)} results are with your provider.</div></div>`}`;
    }
    return `<div class="ptitle">Care team</div>${p.messages.map(m => `<div style="display:flex;justify-content:${m.from === 'patient' ? 'flex-end' : 'flex-start'};margin-bottom:8px"><div style="max-width:80%;background:${m.from === 'patient' ? 'var(--black)' : '#EFEDE9'};color:${m.from === 'patient' ? '#fff' : 'inherit'};padding:9px 12px;border-radius:16px;font-size:13px">${esc(m.text)}</div></div>`).join('') || '<div class="small muted">No messages yet.</div>'}`;
  }

  // ---------- router ----------
  function route() {
    clearInterval(UI.timer);
    const [path] = location.hash.slice(2).split('?');
    const parts = path.split('/');
    const view = parts[0] || 'today';
    shell();
    let html;
    if (view === 'patient') html = V.patient(parts[1], parts[2]);
    else if (view === 'review') html = V.review(parts[1]);
    else html = (V[view] || V.today)();
    $('#page').innerHTML = html;
    if (!parts[1] || view !== 'review') $('#main').scrollTop = 0;
    if (view === 'integrations' && F.state.status === 'unknown') F.testConnection();
  }

  // ---------- events ----------
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-close],[data-act],[data-filter],[data-href],[data-plan],[data-ptab]');
    if (!t) return;
    if (t.hasAttribute('data-close')) { closeDrawer(); if (t.tagName !== 'A') return; }
    if (t.dataset.href && !t.dataset.act) { location.hash = t.dataset.href; return; }
    if (t.dataset.filter) { UI.filter = t.dataset.filter; history.replaceState(null, '', '#/patients'); route(); return; }
    if (t.dataset.plan) { const n = $('#noteIn'); n.value = n.value.replace(/\s*$/, '') + (n.value.trim().endsWith('Plan:') ? ' ' : '; ') + t.dataset.plan; return; }
    if (t.dataset.ptab) { UI.appTab = t.dataset.ptab; route(); return; }
    const a = t.dataset.act, p = t.dataset.p && byId(t.dataset.p);
    if (a === 'sign') signAndSend(t.dataset.p, t.dataset.l);
    if (a === 'retry') { const l = p.labs.find(x => x.id === t.dataset.l); l.reviewed = false; signAndSend(p.id, l.id); }
    if (a === 'fhir') { const l = p.labs.find(x => x.id === t.dataset.l); const b = (l.source === 'Matrix kit' ? F.buildBundle : F.buildNoteBundle)(p, l, l.note || draftNote(p, l), `${M.CLINIC.user.name}, ${M.CLINIC.user.cred}`); openDrawer(`FHIR R4 payload · ${p.first} ${p.last}, ${fmtD(l.date)}`, `<div class="small muted" style="margin-bottom:10px">Transaction Bundle, ${b.entry.length} resources. ${l.ehr && l.ehr.ref ? `Already in the EHR as <a target="_blank" style="text-decoration:underline" href="${F.state.server.base}/${l.ehr.ref}?_format=json">${l.ehr.ref}</a>.` : `This is exactly what is POSTed to ${F.state.server.base} on sign-off.`}</div><pre class="json">${jsonHL(b)}</pre>`, `<button class="btn" data-act="copyFhir">${ic('file')}Copy JSON</button><button class="btn" data-close>Close</button>`); UI.lastBundle = b; }
    if (a === 'copyFhir') { navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(UI.lastBundle, null, 2)); toast('Copied'); }
    if (a === 'test') { await F.testConnection(); route(); toast(F.state.status === 'connected' ? `${ic('check', 16)} Connected · ${esc(F.state.meta.software)} · FHIR ${F.state.meta.fhirVersion}` : `Connection failed: ${esc(F.state.meta.error)}`); }
    if (a === 'import') importFlow();
    if (a === 'impSearch') impSearch();
    if (a === 'impGo') impGo();
    if (a === 'enroll') importFlow();
    if (a === 'release') { p.refill.done = true; logEvent('rx', `Refill for <b>${p.first} ${p.last}</b> released to ${p.pharmacy}`, p.id); toast(`${ic('check', 16)} Signed by ${M.CLINIC.user.name} · sent to ${p.pharmacy}`); route(); }
    if (a === 'batchSign') { const r = refillReqs().filter(x => x.g.state === 'ok'); openDrawer(`Sign ${r.length} refills`, `<div class="small muted" style="margin-bottom:10px">Each passed every rule: labs current, latest result signed, Hct below ${M.HOLD.hct}%.</div><div class="check-list">${r.map(x => `<label><input type="checkbox" checked><div style="flex:1"><b>${x.p.first} ${x.p.last}</b><div class="small muted">${esc(x.p.dose)} · ${x.p.refill.requested.from}</div></div><span class="small muted">Last labs ${fmtD(M.lastLab(x.p).date)}</span></label>`).join('')}</div>`, `<button class="btn" data-close>Cancel</button><button class="btn pri" data-act="approveAll">${ic('lock')}Sign as ${M.CLINIC.user.name} (EPCS)</button>`); }
    if (a === 'approveAll') { closeDrawer(); const r = refillReqs().filter(x => x.g.state === 'ok'); r.forEach(x => x.p.refill.done = true); logEvent('rx', `<b>${r.length} refills</b> released`, null); toast(`${ic('check', 16)} ${r.length} refills signed and sent (EPCS)`); route(); }
    if (a === 'override') openDrawer(`Override hold · ${p.first} ${p.last}`, `${gateCard(p, M.gate(p))}<div class="field" style="margin-top:16px"><label>Reason (recorded in the chart and sent to the EHR)</label><textarea class="note" id="ovr" placeholder="e.g. Labs drawn at outside lab 11/28, reviewed by phone"></textarea></div><div class="field" style="margin-top:12px"><label>Release</label><select><option>One fill (${p.refill.supply} days)</option><option>Bridge supply (14 days)</option></select></div>`, `<button class="btn" data-close>Cancel</button><button class="btn red" data-act="ovrGo" data-p="${p.id}">Override & release</button>`);
    if (a === 'ovrGo') { p.refill.done = true; p.notes.push({ at: new Date().toISOString(), by: 'okafor', text: 'Refill hold overridden: ' + ($('#ovr').value || 'no reason given') }); closeDrawer(); toast(`Released with override · logged to chart`); route(); }
    if (a === 'kit' || a === 'msg') {
      if (a === 'kit') { p.kits.push({ id: M.uid('KIT-'), status: 'ordered', carrier: 'UPS', tracking: '', ordered: new Date().toISOString(), auto: 'Sent manually by Dr. Okafor' }); logEvent('kit', `Kit ordered for <b>${p.first} ${p.last}</b>`, p.id); toast(`${ic('box', 16)} Kit ships today · arrives ${fmtD(M.at(3))}`); route(); }
      else location.hash = `#/patient/${p.id}/messages`;
    }
    if (a === 'send') { const v = $('#msgIn').value.trim(); if (!v) return; p.messages.push({ from: 'clinic', at: new Date().toISOString(), who: 'Dr. Maya Okafor', text: v }); logEvent('msg', `Message sent to <b>${p.first} ${p.last}</b>`, p.id); route(); toast('Sent by SMS and in the app'); }
    if (a === 'kitd') { const k = p.kits.find(x => x.id === t.dataset.k); openDrawer(`${k.id} · ${p.first} ${p.last}`, `<div class="row" style="margin-bottom:14px">${kitChip(k)}<span class="small muted">${k.carrier} ${k.tracking ? '· <span class="mono">' + k.tracking + '</span>' : ''}</span></div>${kitTimeline(k)}<div class="sep"></div><div class="small muted">Trigger: ${esc(k.auto || 'Routine')}${k.lot ? ' · Lot ' + k.lot : ''}</div>`, `<a class="btn" href="#/patient/${p.id}" data-close>Open chart</a>`); }
    if (a === 'bulkKits') { const due = M.patients.filter(x => { const s = M.status(x); return (s.key === 'due' || s.key === 'overdue') && !M.activeKit(x); }); due.forEach(x => x.kits.push({ id: M.uid('KIT-'), status: 'ordered', carrier: 'UPS', tracking: '', ordered: new Date().toISOString(), auto: 'Bulk order' })); logEvent('kit', `<b>${due.length} kits</b> ordered for due patients`); toast(`${ic('box', 16)} ${due.length} kits ordered · labels created`); route(); }
    if (a === 'tnext') {
      if (UI.testStep === 2) { UI.testStep = 3; UI.timerLeft = 600; route(); UI.timer = setInterval(() => { UI.timerLeft = Math.max(0, UI.timerLeft - 1); if (UI.timerLeft === 0) { clearInterval(UI.timer); UI.testStep = 4; } const sc = $('#pscroll'); if (sc) sc.innerHTML = appScreen(byId(UI.appPatient)); }, 1000); return; }
      if (UI.testStep === 5) { UI.testStep = 0; UI.appTab = 'home'; route(); return; }
      UI.testStep++; route();
    }
    if (a === 'ffwd') { clearInterval(UI.timer); UI.testStep = 4; UI.timerLeft = 0; route(); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-proto]')) { UI.protoFilter = t.value; route(); }
    if (t.matches('[data-server]')) { F.setServer(t.value).then(route); route(); }
    if (t.matches('[data-apppt]')) { UI.appPatient = t.value; UI.testStep = 0; route(); }
    if (t.matches('[data-rng]')) { const [g, k, i] = t.dataset.rng.split('|'); M.RANGES[g][k][+i] = t.value === '' ? null : +t.value; toast('Range saved · flags recalculated'); }
    if (t.matches('[data-hold]')) { M.HOLD.hct = +t.value; toast('Hold threshold saved'); }
    if (t.matches('[data-rule]')) { M.CLINIC.rules[t.dataset.rule] = +t.value; toast('Rule saved'); }
  });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); $('#q').focus(); }
    if (e.key === 'Escape') closeDrawer();
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'q') { UI.q = e.target.value; if (!location.hash.startsWith('#/patients')) location.hash = '#/patients'; else route(); setTimeout(() => { const q = $('#q'); q.focus(); }, 0); }
  });
  $('#q') && $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { const m = M.patients.find(p => (p.first + ' ' + p.last).toLowerCase().includes(e.target.value.toLowerCase())); if (m) { location.hash = `#/patient/${m.id}`; e.target.value = ''; UI.q = ''; } } });
  $('#scrim').addEventListener('click', closeDrawer);
  F.onChange(() => { const l = $('#fhirLog'); if (l) l.innerHTML = logHtml(); });
  window.addEventListener('hashchange', route);
  route();
  F.testConnection().then(() => shell());
})();
