/* Matrix Clinic demo — synthetic clinic data (seeded, so it's identical on every load).
   Dates are generated relative to today so the demo always looks current. */
(function () {
  const DAY = 86400000;
  const TODAY = new Date();
  const at = (days, h = 8, m = 0) => { const d = new Date(TODAY.getTime() + days * DAY); d.setHours(h, m, 0, 0); return d.toISOString(); };

  // mulberry32
  let seed = 20261202;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const between = (a, b) => a + (b - a) * rnd();
  const jitter = (v, pct) => v * (1 + (rnd() * 2 - 1) * pct);
  const r0 = v => Math.round(v);
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;

  const MARKERS = {
    tt:   { key: 'tt',   name: 'Total testosterone', short: 'Total T', loinc: '2986-8',  display: 'Testosterone [Mass/volume] in Serum or Plasma', unit: 'ng/dL', ucum: 'ng/dL', dp: 0 },
    ft:   { key: 'ft',   name: 'Free testosterone',  short: 'Free T',  loinc: '2991-8',  display: 'Testosterone Free [Mass/volume] in Serum or Plasma', unit: 'pg/mL', ucum: 'pg/mL', dp: 0 },
    e2:   { key: 'e2',   name: 'Estradiol',          short: 'E2',      loinc: '2243-4',  display: 'Estradiol (E2) [Mass/volume] in Serum or Plasma', unit: 'pg/mL', ucum: 'pg/mL', dp: 0 },
    hct:  { key: 'hct',  name: 'Hematocrit',         short: 'Hct',     loinc: '20570-8', display: 'Hematocrit [Volume Fraction] of Blood', unit: '%', ucum: '%', dp: 1 },
    shbg: { key: 'shbg', name: 'SHBG',               short: 'SHBG',    loinc: '13967-5', display: 'Sex hormone binding globulin [Moles/volume] in Serum or Plasma', unit: 'nmol/L', ucum: 'nmol/L', dp: 0 },
    lh:   { key: 'lh',   name: 'LH',                 short: 'LH',      loinc: '10501-5', display: 'Lutropin [Units/volume] in Serum or Plasma', unit: 'mIU/mL', ucum: 'm[IU]/mL', dp: 1 },
    fsh:  { key: 'fsh',  name: 'FSH',                short: 'FSH',     loinc: '15067-2', display: 'Follitropin [Units/volume] in Serum or Plasma', unit: 'mIU/mL', ucum: 'm[IU]/mL', dp: 1 },
  };
  const ORDER = ['tt', 'ft', 'e2', 'hct', 'shbg', 'lh', 'fsh'];

  // Clinic-defined target ranges (editable in Settings). Matrix flags against these; it never suggests a dose.
  const RANGES = {
    m: { tt: [450, 1100], ft: [100, 300], e2: [10, 50], hct: [null, 52], shbg: [10, 57], lh: [null, null], fsh: [null, null] },
    f: { tt: [15, 70], ft: [1, 8.5], e2: [50, 200], hct: [null, 46], shbg: [40, 120], lh: [null, null], fsh: [null, null] },
  };
  const HOLD = { hct: 54 };

  const PROTOCOLS = {
    'trt-im':   { label: 'TRT · IM injection',   group: 'm', drug: 'Testosterone cypionate 200 mg/mL', route: 'IM' },
    'trt-subq': { label: 'TRT · SubQ injection', group: 'm', drug: 'Testosterone cypionate 200 mg/mL', route: 'SubQ' },
    'trt-hcg':  { label: 'TRT + hCG',            group: 'm', drug: 'Testosterone cypionate + hCG', route: 'SubQ' },
    'enclo':    { label: 'Enclomiphene',         group: 'm', drug: 'Enclomiphene citrate 12.5 mg', route: 'PO' },
    'hrt-f':    { label: "Women's HRT",          group: 'f', drug: 'Estradiol patch + progesterone + T cream', route: 'TD' },
  };
  const DOSES = {
    'trt-im':   ['140 mg/wk (70 mg 2×/wk)', '160 mg/wk (80 mg 2×/wk)', '180 mg/wk (90 mg 2×/wk)', '200 mg/wk (100 mg 2×/wk)'],
    'trt-subq': ['100 mg/wk (50 mg 2×/wk)', '120 mg/wk (40 mg 3×/wk)', '140 mg/wk (20 mg daily)'],
    'trt-hcg':  ['Test cyp 140 mg/wk + hCG 500 IU 2×/wk', 'Test cyp 160 mg/wk + hCG 500 IU 2×/wk'],
    'enclo':    ['12.5 mg daily', '25 mg daily', '12.5 mg every other day'],
    'hrt-f':    ['E2 patch 0.05 mg 2×/wk + P4 100 mg qhs + T cream 0.5 mg/d', 'E2 patch 0.075 mg 2×/wk + P4 200 mg qhs'],
  };

  const PROVIDERS = [
    { id: 'okafor', name: 'Dr. Maya Okafor', cred: 'MD', initials: 'MO' },
    { id: 'reyes',  name: 'Dr. Daniel Reyes', cred: 'DO', initials: 'DR' },
    { id: 'blake',  name: 'Jordan Blake', cred: 'NP', initials: 'JB' },
  ];
  const PHARMACIES = ['Empower Pharmacy', 'Olympia Pharmacy', 'Belmar Pharma Solutions', 'Hallandale Pharmacy'];
  const CARRIERS = ['UPS', 'USPS', 'FedEx'];
  const CITIES = [['Austin', 'TX'], ['Round Rock', 'TX'], ['Cedar Park', 'TX'], ['San Marcos', 'TX'], ['Georgetown', 'TX'], ['Pflugerville', 'TX'], ['Dripping Springs', 'TX'], ['Lakeway', 'TX']];
  const MALE = ['James', 'Michael', 'Chris', 'Kevin', 'Brian', 'Jason', 'Eric', 'Luis', 'Omar', 'Tyler', 'Nathan', 'Ben', 'Sam', 'Jorge', 'Will', 'Aaron', 'Victor', 'Trevor', 'Hassan', 'Kenji', 'Mateo', 'Grant', 'Isaac', 'Paul', 'Dmitri', 'Caleb', 'Raj', 'Wes', 'Colin', 'Darnell', 'Ethan', 'Felix', 'Hugo', 'Ian', 'Jamal', 'Leo'];
  const FEMALE = ['Laura', 'Dana', 'Michelle', 'Priya', 'Karen', 'Renee', 'Sofia', 'Angela'];
  const LAST = ['Carter', 'Nguyen', 'Patel', 'Morales', 'Okoro', 'Lindqvist', 'Sullivan', 'Haddad', 'Brooks', 'Tanaka', 'Romero', 'Fischer', 'Park', 'Delgado', 'Mitchell', 'Osei', 'Kowalski', 'Bennett', 'Ramirez', 'Abbott', 'Chen', 'Duarte', 'Foster', 'Greer', 'Holloway', 'Iverson', 'Jensen', 'Khan', 'Larsen', 'Moreau', 'Novak', 'Ortega', 'Price', 'Quinn', 'Rossi', 'Shah', 'Torres', 'Underwood', 'Vasquez', 'Walsh', 'Young', 'Zimmer'];
  const AV_COLORS = [['#FEE9E5', '#C23A27'], ['#FDF2DF', '#9A6411'], ['#F6EAFE', '#8B4FC0'], ['#E3F3EA', '#2F8F5E'], ['#E7EEFC', '#3B6FD8'], ['#EFEDE9', '#4A4A48']];

  const GO_LIVE = -214; // days: when the clinic switched monitoring to Matrix kits
  const uid = (() => { let i = 1000; return p => p + (i++).toString(36).toUpperCase(); })();
  const trk = c => c === 'UPS' ? '1Z' + Math.floor(rnd() * 1e9).toString().padStart(9, '0') + 'MX' + Math.floor(rnd() * 1e5) : c === 'USPS' ? '9400 1' + Math.floor(rnd() * 1e11).toString().padStart(11, '0') : '7' + Math.floor(rnd() * 1e11).toString().padStart(11, '0');

  // ---------- value model ----------
  function labValues(p, phase, ctx) {
    const g = PROTOCOLS[p.protocol].group;
    const v = {};
    if (g === 'f') {
      if (phase === 'baseline') { v.tt = between(10, 22); v.e2 = between(8, 28); v.fsh = between(48, 92); v.lh = between(24, 42); v.shbg = between(55, 95); }
      else { v.tt = jitter(ctx.tMean, .15); v.e2 = jitter(ctx.e2Mean, .2); v.fsh = between(22, 48); v.lh = between(14, 30); v.shbg = between(60, 105); }
      v.ft = v.tt * 10 * (0.012 - 0.00004 * v.shbg);
      v.hct = jitter(ctx.hct0 + (phase === 'baseline' ? 0 : 0.6), .02);
    } else {
      if (phase === 'baseline') {
        v.tt = between(165, 330); v.shbg = between(22, 48); v.lh = between(1.6, 6.5); v.fsh = between(1.8, 7.5); v.hct = ctx.hct0; v.e2 = v.tt * between(.055, .085);
      } else {
        const mean = ctx.tMean * (ctx.doseFactor || 1);
        v.tt = jitter(mean, .11);
        v.shbg = jitter(ctx.shbg0 * (p.protocol === 'enclo' ? 1 : .8), .08);
        if (p.protocol === 'enclo') { v.lh = between(7.5, 14.5); v.fsh = between(6.5, 12.5); }
        else if (p.protocol === 'trt-hcg') { v.lh = between(.1, .3); v.fsh = between(.2, .8); }
        else { v.lh = between(.1, .4); v.fsh = between(.1, .5); }
        v.hct = ctx.hctNow;
        v.e2 = v.tt * ctx.arom * jitter(1, .1);
      }
      const frac = Math.max(0.012, 0.034 - 0.00028 * v.shbg);
      v.ft = v.tt * 10 * frac;
    }
    return { tt: r0(v.tt * (g === 'f' ? 10 : 1)) / (g === 'f' ? 10 : 1), ft: g === 'f' ? r1(v.ft) : r0(v.ft), e2: r0(v.e2), hct: r1(v.hct), shbg: r0(v.shbg), lh: r1(v.lh), fsh: r1(v.fsh) };
  }

  function makeDraw(p, day, phase, ctx, opts = {}) {
    const isMx = opts.source ? opts.source === 'Matrix kit' : (day >= GO_LIVE ? rnd() < .93 : false);
    const source = opts.source || (isMx ? 'Matrix kit' : pick(['Quest Diagnostics', 'Labcorp']));
    const h = isMx ? pick([6, 7, 7, 8, 9]) : pick([8, 9, 10, 11]);
    const d = {
      id: uid('LAB-'), date: at(day, h, pick([5, 12, 20, 34, 41, 52])), day, source,
      specimen: isMx ? 'Capillary whole blood (fingerstick, Matrix reader)' : 'Venous serum (venipuncture)',
      timing: p.protocol === 'enclo' || PROTOCOLS[p.protocol].group === 'f' ? 'Morning draw' : (phase === 'baseline' ? 'Baseline, AM fasting' : pick(['Trough · day 3 of 3.5', 'Trough · day 3 of 3.5', 'Mid-cycle · day 2'])),
      values: opts.values || labValues(p, phase, ctx),
      reviewed: opts.reviewed !== undefined ? opts.reviewed : true,
      reviewedBy: opts.reviewedBy || p.provider,
      ehr: opts.ehr !== undefined ? opts.ehr : { status: 'synced', at: at(day + (isMx ? 0 : 2), 15, 10) },
      phase,
    };
    if (isMx) d.kitId = uid('KIT-');
    if (isMx) d.readQuality = { frames: 5, window: 'Read at 10:42 (window 10:00–12:00)', control: 'Control line OK' };
    return d;
  }

  function flagsFor(p, values) {
    const g = PROTOCOLS[p.protocol].group;
    const out = [];
    for (const k of ORDER) {
      const [lo, hi] = RANGES[g][k] || [];
      const x = values[k]; if (x == null) continue;
      if (k === 'hct' && x >= HOLD.hct && g === 'm') out.push({ k, dir: 'H', level: 'hold', text: `Hct ${x}% ≥ ${HOLD.hct}% hold threshold` });
      else if (hi != null && x > hi) out.push({ k, dir: 'H', level: 'flag', text: `${MARKERS[k].short} ${x} ${MARKERS[k].unit} above clinic range` });
      else if (lo != null && x < lo) out.push({ k, dir: 'L', level: 'flag', text: `${MARKERS[k].short} ${x} ${MARKERS[k].unit} below clinic range` });
    }
    return out;
  }

  // ---------- patients ----------
  const patients = [];
  const USED = new Set();
  function basePatient(o) {
    const sex = o.sex || 'M';
    let first = o.first, last = o.last;
    if (!first || !last) { let n = 0; const f0 = first, l0 = last; do { first = f0 || (sex === 'F' ? pick(FEMALE) : pick(MALE)); last = l0 || pick(LAST); n++; } while ((USED.has('n:' + first + last) || (n < 40 && (USED.has('f:' + first) || USED.has('l:' + last)))) && n < 400); }
    USED.add('f:' + first); USED.add('l:' + last); USED.add('n:' + first + last);
    const age = o.age || r0(between(29, 63));
    const city = pick(CITIES);
    const dob = new Date(TODAY.getFullYear() - age, Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 27));
    const av = AV_COLORS[patients.length % AV_COLORS.length];
    return {
      id: o.id || uid('p'), mrn: 'NL-' + (40210 + patients.length * 7), first, last, sex, age,
      dob: dob.toISOString().slice(0, 10), phone: `(512) ${String(200 + Math.floor(rnd() * 790))}-${String(1000 + Math.floor(rnd() * 8999))}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@${pick(['gmail.com', 'icloud.com', 'outlook.com', 'yahoo.com'])}`,
      city: city[0], state: city[1], provider: o.provider || pick(PROVIDERS).id, protocol: o.protocol, dose: o.dose || pick(DOSES[o.protocol]),
      start: at(o.startDay || 0), pharmacy: o.pharmacy || pick(PHARMACIES), av,
      ehrId: o.ehrId || ('elation-' + Math.floor(1e6 + rnd() * 8e6)), labs: [], doseChanges: [], kits: [], messages: [], notes: [], tags: o.tags || [],
      refill: { lastFill: null, nextDue: null, requested: false }, cadence: 90,
    };
  }

  function genHistory(p, startDay, opts = {}) {
    const g = PROTOCOLS[p.protocol].group;
    const ctx = {
      tMean: g === 'f' ? between(32, 62) : (p.protocol === 'enclo' ? between(500, 720) : between(560, 930)),
      e2Mean: between(70, 150), shbg0: between(22, 46), hct0: g === 'f' ? between(37, 41.5) : between(41.5, 46), arom: between(.026, .048),
    };
    ctx.hctNow = ctx.hct0;
    const hctDrift = g === 'f' ? 0 : (opts.hctDrift != null ? opts.hctDrift : between(.6, 2.2));
    p.labs.push(makeDraw(p, startDay - between(5, 12) | 0, 'baseline', ctx, { source: startDay - 8 >= GO_LIVE ? (rnd() < .5 ? 'Matrix kit' : 'Quest Diagnostics') : pick(['Quest Diagnostics', 'Labcorp']) }));
    const lastDay = opts.lastBefore != null ? opts.lastBefore : -1;
    const schedule = [];
    for (const off of [42, 84]) if (startDay + off <= lastDay) schedule.push(off);
    const span = lastDay - (startDay + 84);
    if (span > 60) { const n = Math.max(1, Math.round(span / 90)); for (let k = 1; k <= n; k++) schedule.push(84 + Math.round(span * k / n)); }
    else if (schedule.length && lastDay - (startDay + schedule[schedule.length - 1]) > 30) schedule.push(lastDay - startDay);
    let first = true;
    for (const off of schedule) {
      const day = startDay + off;
      ctx.hctNow = Math.min(ctx.hct0 + hctDrift * (first ? .7 : 1) + (ctx.hctNow - ctx.hct0) * .5 + between(-.4, .7), 53.4);
      const draw = makeDraw(p, day, 'treatment', ctx);
      p.labs.push(draw);
      // a low T trough gets a dose change (clinician decision, recorded in the chart)
      if (g === 'm' && p.protocol !== 'enclo' && draw.values.tt < 470 && !p.doseChanges.length) {
        const ds = DOSES[p.protocol]; const i = Math.max(0, ds.indexOf(p.dose));
        if (i < ds.length - 1) { p.doseChanges.push({ date: at(day + 2, 11), from: ds[i], to: ds[i + 1], by: p.provider, reason: `Trough Total T ${draw.values.tt} ng/dL below target` }); p.dose = ds[i + 1]; ctx.doseFactor = 1.22; }
      }
      first = false;
    }
  }

  function finalize(p) {
    p.labs.sort((a, b) => a.date.localeCompare(b.date));
    // kits for Matrix-kit draws
    for (const l of p.labs) if (l.kitId) {
      const c = pick(CARRIERS);
      p.kits.push({ id: l.kitId, status: 'resulted', carrier: c, tracking: trk(c), ordered: at(l.day - 6, 10), shipped: at(l.day - 5, 16), delivered: at(l.day - 2, 13), tested: l.date, labId: l.id, lot: 'TRT1-' + (2600 + Math.floor(rnd() * 90)) });
    }
    const last = p.labs[p.labs.length - 1];
    const lastDay = last ? last.day : -999;
    const recentChange = p.doseChanges.length && (new Date(p.doseChanges[p.doseChanges.length - 1].date) > new Date(last.date));
    p.cadence = recentChange ? 42 : 90;
    p.nextDue = at(lastDay + p.cadence, 9);
    // refills: 28-day supply for injectables, 30 for others
    const supply = p.protocol === 'enclo' || p.protocol === 'hrt-f' ? 30 : 28;
    const ref = p.refill.override || {};
    p.refill.supply = supply;
    p.refill.lastFill = ref.lastFill || at(-Math.floor(rnd() * supply), 14);
    const lf = new Date(p.refill.lastFill);
    p.refill.nextDue = ref.nextDue || new Date(lf.getTime() + supply * DAY).toISOString();
  }

  // ---------- hand-authored storylines ----------
  // 1. Marcus — hematocrit climbing; fresh Matrix kit result this morning crosses the hold threshold.
  (function () {
    const p = basePatient({ id: 'marcus', first: 'Marcus', last: 'Hale', age: 41, protocol: 'trt-im', dose: '160 mg/wk (80 mg 2×/wk)', startDay: -402, provider: 'okafor', pharmacy: 'Empower Pharmacy', ehrId: 'elation-4418207', tags: ['Hct watch'] });
    p.mrn = 'NL-40117'; p.phone = '(512) 555-0142'; p.email = 'marcus.hale@gmail.com'; p.city = 'Austin';
    const V = (tt, ft, e2, hct, shbg, lh, fsh) => ({ tt, ft, e2, hct, shbg, lh, fsh });
    const D = (day, src, vals, o = {}) => { const d = makeDraw(p, day, o.phase || 'treatment', {}, { source: src, values: vals, ...o }); p.labs.push(d); return d; };
    D(-409, 'Quest Diagnostics', V(248, 52, 19, 45.1, 31, 3.8, 4.4), { phase: 'baseline' });
    D(-360, 'Quest Diagnostics', V(512, 118, 27, 47.0, 26, .3, .4));
    D(-318, 'Labcorp', V(688, 161, 31, 48.2, 25, .2, .3));
    D(-226, 'Quest Diagnostics', V(731, 172, 34, 49.4, 24, .2, .2));
    D(-137, 'Matrix kit', V(812, 196, 38, 50.6, 23, .2, .2));
    D(-46, 'Matrix kit', V(864, 211, 41, 51.8, 22, .1, .2));
    const now = D(0, 'Matrix kit', V(902, 224, 44, 54.3, 21, .1, .2), { reviewed: false, ehr: { status: 'pending' } });
    now.date = at(0, 6, 48);
    p.doseChanges.push({ date: at(-316, 11), from: '140 mg/wk (70 mg 2×/wk)', to: '160 mg/wk (80 mg 2×/wk)', by: 'okafor', reason: 'Week-6 trough 512 ng/dL, symptoms persisting' });
    p.refill.override = { lastFill: at(-25, 14), nextDue: at(3, 9) };
    p.refill.requested = { at: at(-1, 17, 22), from: 'Empower Pharmacy', rx: 'Testosterone cypionate 200 mg/mL, 5 mL vial' };
    p.messages = [
      { from: 'patient', at: at(-3, 19, 4), text: 'Kit came today. Doing it Wednesday morning before my injection right?' },
      { from: 'clinic', at: at(-3, 19, 31), who: 'Jordan Blake, NP', text: 'Yes, Wednesday AM before you inject, that gives us your trough. The app will time the read for you.' },
      { from: 'patient', at: at(0, 6, 51), text: 'Done. App says results went to Dr. Okafor. Also been getting headaches the last week or so, not sure if related' },
    ];
    p.notes = [{ at: at(-46, 15), by: 'okafor', text: 'Hct 51.8, up from 50.6. Asymptomatic. Discussed hydration, sleep apnea screen. Recheck at 6 wk interval instead of 90d. Continue 160 mg/wk.' }];
    patients.push(p);
  })();

  // 2. Derek — enclomiphene, clean result to approve.
  (function () {
    const p = basePatient({ id: 'derek', first: 'Derek', last: 'Vance', age: 34, protocol: 'enclo', dose: '12.5 mg daily', startDay: -188, provider: 'reyes', tags: ['Fertility-preserving'] });
    genHistory(p, -188, { lastBefore: -60 });
    const ctx = { tMean: 640, shbg0: 34, hct0: 44.2, hctNow: 44.6, arom: .035 };
    const d = makeDraw(p, 0, 'treatment', ctx, { source: 'Matrix kit', reviewed: false, ehr: { status: 'pending' } }); d.date = at(0, 7, 15); p.labs.push(d);
    p.messages = [{ from: 'patient', at: at(0, 7, 20), text: 'Test done 👍' }];
    patients.push(p);
  })();

  // 3. Andre — TRT + hCG, estradiol above range.
  (function () {
    const p = basePatient({ id: 'andre', first: 'Andre', last: 'Whitfield', age: 52, protocol: 'trt-hcg', dose: 'Test cyp 160 mg/wk + hCG 500 IU 2×/wk', startDay: -290, provider: 'okafor' });
    genHistory(p, -290, { lastBefore: -80, hctDrift: 1.2 });
    const d = makeDraw(p, -1, 'treatment', {}, { source: 'Matrix kit', reviewed: false, ehr: { status: 'pending' }, values: { tt: 1046, ft: 248, e2: 63, hct: 48.9, shbg: 19, lh: .1, fsh: .3 } }); d.date = at(-1, 18, 2); p.labs.push(d);
    p.messages = [{ from: 'patient', at: at(-1, 18, 10), text: 'Feeling a bit puffy lately, water retention maybe' }];
    patients.push(p);
  })();

  // 4. Tom — labs overdue, refill on hold, kit already auto-shipped.
  (function () {
    const p = basePatient({ id: 'tom', first: 'Tom', last: 'Brennan', age: 47, protocol: 'trt-subq', dose: '120 mg/wk (40 mg 3×/wk)', startDay: -520, provider: 'blake' });
    genHistory(p, -520, { lastBefore: -118 });
    p.refill.override = { lastFill: at(-24, 14), nextDue: at(4, 9) };
    p.refill.requested = { at: at(-1, 11, 40), from: p.pharmacy, rx: 'Testosterone cypionate 200 mg/mL, 10 mL vial' };
    p.kits.push({ id: uid('KIT-'), status: 'transit', carrier: 'UPS', tracking: '1Z84F2E10392871045', ordered: at(-2, 9, 2), shipped: at(-1, 15, 30), eta: at(1, 18), auto: 'Refill hold → kit auto-sent' });
    p.messages = [{ from: 'clinic', at: at(-2, 9, 3), who: 'Matrix (automated)', text: 'Hi Tom, your refill is ready to go as soon as your labs are current. A kit is on its way: UPS, arriving Thursday.' }];
    patients.push(p);
  })();

  // 5. Laura — women's HRT, on track.
  (function () {
    const p = basePatient({ id: 'laura', first: 'Laura', last: 'Mendez', sex: 'F', age: 51, protocol: 'hrt-f', dose: 'E2 patch 0.05 mg 2×/wk + P4 100 mg qhs + T cream 0.5 mg/d', startDay: -340, provider: 'reyes' });
    genHistory(p, -340, { lastBefore: -20 });
    patients.push(p);
  })();

  // 6. Ryan — new patient, baseline from Quest via EHR, first kit delivered.
  (function () {
    const p = basePatient({ id: 'ryan', first: 'Ryan', last: 'Castillo', age: 33, protocol: 'trt-im', dose: '140 mg/wk (70 mg 2×/wk)', startDay: -9, provider: 'reyes', tags: ['New'] });
    const ctx = { hct0: 44.8 };
    const d = makeDraw(p, -16, 'baseline', ctx, { source: 'Quest Diagnostics' }); p.labs.push(d);
    d.importedFrom = 'EHR (Elation) · HL7 ORU from Quest';
    p.kits.push({ id: uid('KIT-'), status: 'delivered', carrier: 'USPS', tracking: '9400 1112 0254 7781 3390 21', ordered: at(-5, 10), shipped: at(-4, 16), delivered: at(-1, 14, 20), auto: 'Week-6 kit, scheduled on enrollment', scheduledFor: at(33, 8) });
    patients.push(p);
  })();

  // generic panel
  const mix = ['trt-im', 'trt-im', 'trt-im', 'trt-subq', 'trt-subq', 'trt-hcg', 'enclo', 'hrt-f', 'trt-im', 'trt-subq'];
  for (let i = 0; i < 52; i++) {
    const protocol = mix[i % mix.length];
    const p = basePatient({ protocol, sex: PROTOCOLS[protocol].group === 'f' ? 'F' : 'M' });
    const start = -r0(between(60, 720));
    let lastBefore = -1 - r0(between(0, 88));
    if (i % 13 === 4) lastBefore = -r0(between(96, 130)); // overdue
    if (i % 7 === 2) lastBefore = -r0(between(76, 86)); // due soon
    genHistory(p, start, { lastBefore });
    // a couple of fresh unreviewed results in the queue
    if (i === 3 || i === 11 || i === 19) {
      const l = p.labs[p.labs.length - 1];
      const ctx = { tMean: l.values.tt, shbg0: l.values.shbg / .8, hct0: l.values.hct, hctNow: Math.min(l.values.hct + .3, 51.5), arom: l.values.e2 / l.values.tt, doseFactor: 1 };
      const d = makeDraw(p, i === 3 ? 0 : -1, 'treatment', ctx, { source: 'Matrix kit', reviewed: false, ehr: { status: 'pending' } });
      if (i === 19) d.values.tt = 412, d.values.ft = 94;
      if (i === 11) { d.source = 'Labcorp'; d.specimen = 'Venous serum (venipuncture)'; delete d.kitId; delete d.readQuality; d.importedFrom = 'HL7 ORU via Elation'; d.timing = 'Trough · day 3 of 3.5'; }
      p.labs.push(d);
    }
    // active kits
    const sinceLast = -p.labs[p.labs.length - 1].day;
    const kitOk = sinceLast >= 72 && ![3, 11, 19].includes(i);
    if (kitOk && i % 6 === 1) { const c = pick(CARRIERS); p.kits.push({ id: uid('KIT-'), status: 'transit', carrier: c, tracking: trk(c), ordered: at(-3, 10), shipped: at(-2, 16), eta: at(r0(between(0, 2)), 18), auto: 'Scheduled 90-day kit' }); }
    else if (kitOk && i % 8 === 5) { const c = pick(CARRIERS); p.kits.push({ id: uid('KIT-'), status: 'ordered', carrier: c, tracking: '', ordered: at(0, 7, 30), auto: 'Scheduled 90-day kit' }); }
    else if (kitOk && i % 10 === 7) { const c = pick(CARRIERS); p.kits.push({ id: uid('KIT-'), status: 'delivered', carrier: c, tracking: trk(c), ordered: at(-7, 10), shipped: at(-6, 16), delivered: at(-3, 13), auto: 'Scheduled 90-day kit', reminder: 'Reminder sent today 8:00 AM' }); }
    if (i % 5 === 0) { p.refill.requested = { at: at(-r0(between(0, 2)), r0(between(9, 18)), 10), from: p.pharmacy, rx: PROTOCOLS[p.protocol].drug }; p.refill.override = { lastFill: at(-25, 14), nextDue: at(r0(between(1, 5)), 9) }; }
    patients.push(p);
  }
  // nothing in the future: anything generated for later today slides to before "now"
  const NOW = Date.now();
  patients.forEach(p => p.labs.forEach(l => { if (new Date(l.date) > NOW) l.date = new Date(NOW - (25 + rnd() * 140) * 60000).toISOString(); }));
  patients.forEach(p => p.messages.forEach(m => { if (new Date(m.at) > NOW) m.at = new Date(NOW - 10 * 60000).toISOString(); }));
  patients.forEach(finalize);
  { const m = patients.find(p => p.id === 'marcus'); m.cadence = 42; m.nextDue = at(42, 9); }
  // the clinic rule: a kit ships automatically 5 days before each patient is due
  patients.forEach(p => {
    if (p.kits.some(k => k.status !== 'resulted') || p.labs.some(l => !l.reviewed)) return;
    const due = daysUntil(p.nextDue); if (due > 5) return;
    const c = pick(CARRIERS);
    if (due < -3) p.kits.push({ id: uid('KIT-'), status: 'delivered', carrier: c, tracking: trk(c), ordered: at(due - 5, 10), shipped: at(due - 4, 16), delivered: at(due - 1, 13), auto: 'Scheduled 90-day kit', reminder: 'Reminders sent · 2nd nudge today' });
    else p.kits.push({ id: uid('KIT-'), status: 'transit', carrier: c, tracking: trk(c), ordered: at(Math.min(-1, due - 5), 10), shipped: at(Math.min(0, due - 4), 16), eta: at(Math.max(1, due - 1), 18), auto: 'Scheduled 90-day kit' });
  });

  // ---------- derived ----------
  function lastLab(p) { return p.labs[p.labs.length - 1]; }
  function lastReviewed(p) { for (let i = p.labs.length - 1; i >= 0; i--) if (p.labs[i].reviewed) return p.labs[i]; return null; }
  function activeKit(p) { return p.kits.find(k => ['ordered', 'transit', 'delivered'].includes(k.status)); }
  function daysUntil(iso) { const a = new Date(iso); a.setHours(0, 0, 0, 0); const b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((a - b) / DAY); }

  function gate(p) {
    // Refill gating: the clinic's rules, evaluated on every refill request.
    const l = lastLab(p);
    const g = PROTOCOLS[p.protocol].group;
    const age = l ? -daysUntil(l.date) : 999;
    const rules = [
      { id: 'current', label: `Labs within ${CLINIC.rules.labWindow} days`, ok: age <= CLINIC.rules.labWindow, detail: l ? `Last draw ${age === 0 ? 'today' : age + ' days ago'}` : 'No labs on file' },
      { id: 'reviewed', label: 'Latest result signed by a provider', ok: !!(l && l.reviewed), detail: l && !l.reviewed ? 'Awaiting review' : 'Signed' },
    ];
    if (g === 'm' && p.protocol !== 'enclo') rules.push({ id: 'hct', label: `Hematocrit below ${HOLD.hct}%`, ok: !(l && l.values.hct >= HOLD.hct), detail: l ? `Hct ${l.values.hct}%` : '' });
    const fails = rules.filter(r => !r.ok);
    let state = fails.length ? 'hold' : 'ok';
    if (fails.length === 1 && fails[0].id === 'reviewed') state = 'wait';
    return { state, rules, fails };
  }

  function status(p) {
    const l = lastLab(p);
    const unrev = p.labs.filter(x => !x.reviewed);
    const g = gate(p);
    const due = daysUntil(p.nextDue);
    const flags = l ? flagsFor(p, l.values) : [];
    const kit = activeKit(p);
    let key, label, tone;
    if (unrev.length && flags.length) { key = 'flagged'; label = 'Flagged result'; tone = 'red'; }
    else if (unrev.length) { key = 'review'; label = 'New result'; tone = 'lilac'; }
    else if (due < 0) { key = 'overdue'; label = `Labs overdue ${-due}d`; tone = 'red'; }
    else if (kit && kit.status !== 'resulted') { key = 'kit'; label = kit.status === 'delivered' ? 'Kit delivered' : kit.status === 'ordered' ? 'Kit ordered' : 'Kit in transit'; tone = 'blue'; }
    else if (due <= 14) { key = 'due'; label = `Due in ${due}d`; tone = 'yellow'; }
    else { key = 'ok'; label = 'On track'; tone = 'green'; }
    return { key, label, tone, flags, gate: g, due, unreviewed: unrev.length, kit };
  }

  const CLINIC = {
    name: "Northline Men's Health", short: 'Northline', location: 'Austin, TX', initials: 'N',
    plan: { name: 'Matrix Clinic', perPatient: 45, kitsIncluded: 4, extraKit: 40 },
    user: PROVIDERS[0],
    ehr: { vendor: 'Elation', connected: true },
    rules: { labWindow: 100, stableCadence: 90, changeCadence: 42, autoKitOnHold: true, autoApproveClean: false, reminderDays: [3, 1] },
  };

  window.MX = { TODAY, DAY, at, MARKERS, ORDER, RANGES, HOLD, PROTOCOLS, DOSES, PROVIDERS, PHARMACIES, CLINIC, GO_LIVE, patients,
    lastLab, lastReviewed, activeKit, daysUntil, gate, status, flagsFor, rnd, uid };
})();
