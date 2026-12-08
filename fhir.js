/* Matrix Clinic — EHR integration over HL7 FHIR R4.
   Talks to a real FHIR server (default: the public SMART Health IT R4 sandbox, which stands in for the clinic's EHR).
   Every call is real HTTP; nothing here is mocked. */
(function () {
  const SERVERS = {
    smart: { id: 'smart', name: 'SMART Health IT R4 sandbox', base: 'https://r4.smarthealthit.org', note: 'Standard SMART on FHIR test EHR · Synthea patients' },
    hapi:  { id: 'hapi',  name: 'HAPI FHIR public R4',         base: 'https://hapi.fhir.org/baseR4', note: 'Open reference server' },
  };
  const MRN_SYSTEM = 'https://matrixbio.tech/fhir/sid/clinic-mrn/northline';
  const MX_SYSTEM = 'https://matrixbio.tech/fhir/sid/patient';
  const PANEL_SYSTEM = 'https://matrixbio.tech/fhir/CodeSystem/panels';

  const state = {
    server: SERVERS[localStorage.getItem('mx.fhir.server') || 'smart'] || SERVERS.smart,
    log: [],
    listeners: [],
    status: 'unknown', meta: null,
  };
  const emit = () => state.listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } });

  function uuid() { return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); }); }

  async function request(method, path, body, label) {
    const url = path.startsWith('http') ? path : state.server.base + (path.startsWith('/') ? path : '/' + path);
    const entry = { t: new Date(), method, url, label: label || '', status: '…', ms: null };
    state.log.unshift(entry); if (state.log.length > 80) state.log.pop(); emit();
    const t0 = performance.now();
    try {
      const res = await fetch(url, { method, headers: { Accept: 'application/fhir+json', ...(body ? { 'Content-Type': 'application/fhir+json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
      entry.ms = Math.round(performance.now() - t0); entry.status = res.status; entry.ok = res.ok;
      const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch (e) { }
      emit();
      if (!res.ok) { const msg = json && json.issue ? json.issue.map(i => i.diagnostics).join('; ') : text.slice(0, 200); throw new Error(`${res.status} ${msg}`); }
      return json;
    } catch (e) {
      if (entry.status === '…') { entry.status = 'ERR'; entry.ok = false; entry.ms = Math.round(performance.now() - t0); emit(); }
      throw e;
    }
  }

  async function testConnection() {
    try {
      const m = await request('GET', '/metadata?_summary=true', null, 'CapabilityStatement');
      state.status = 'connected';
      state.meta = { fhirVersion: m.fhirVersion, software: (m.software && (m.software.name + (m.software.version ? ' ' + m.software.version : ''))) || (m.implementation && m.implementation.description) || 'FHIR server', formats: m.format };
    } catch (e) { state.status = 'error'; state.meta = { error: e.message }; }
    emit(); return state;
  }

  function setServer(id) { state.server = SERVERS[id]; localStorage.setItem('mx.fhir.server', id); state.status = 'unknown'; emit(); return testConnection(); }

  // ---------- outbound: signed result → EHR ----------
  function buildBundle(p, draw, note, signer) {
    const MX = window.MX;
    const g = MX.PROTOCOLS[p.protocol].group;
    const patUrl = p.fhirId ? `Patient/${p.fhirId}` : 'urn:uuid:' + uuid();
    const entries = [];
    if (!p.fhirId) {
      entries.push({
        fullUrl: patUrl,
        resource: {
          resourceType: 'Patient',
          identifier: [
            { use: 'usual', type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0203', code: 'MR', display: 'Medical record number' }] }, system: MRN_SYSTEM, value: p.mrn },
            { system: MX_SYSTEM, value: p.id },
          ],
          name: [{ use: 'official', family: p.last, given: [p.first] }],
          gender: p.sex === 'F' ? 'female' : 'male',
          birthDate: p.dob,
          telecom: [{ system: 'phone', value: p.phone, use: 'mobile' }, { system: 'email', value: p.email }],
          address: [{ city: p.city, state: p.state, country: 'US' }],
        },
        request: { method: 'POST', url: 'Patient', ifNoneExist: `identifier=${MRN_SYSTEM}|${p.mrn}` },
      });
    }
    const isMx = draw.source === 'Matrix kit';
    const issued = new Date().toISOString();
    const obsRefs = [];
    for (const k of MX.ORDER) {
      const v = draw.values[k]; if (v == null) continue;
      const m = MX.MARKERS[k];
      const [lo, hi] = MX.RANGES[g][k] || [];
      const interp = (hi != null && v > hi) ? ['H', 'High'] : (lo != null && v < lo) ? ['L', 'Low'] : (lo != null || hi != null) ? ['N', 'Normal'] : null;
      const url = 'urn:uuid:' + uuid(); obsRefs.push({ reference: url, display: m.name });
      const obs = {
        resourceType: 'Observation',
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'laboratory', display: 'Laboratory' }] }],
        code: { coding: [{ system: 'http://loinc.org', code: m.loinc, display: m.display }], text: m.name },
        subject: { reference: patUrl, display: `${p.first} ${p.last}` },
        effectiveDateTime: draw.date,
        issued,
        performer: [isMx ? { reference: patUrl, display: `${p.first} ${p.last} (self-collected, home use)` } : { display: draw.source }],
        valueQuantity: { value: v, unit: m.unit, system: 'http://unitsofmeasure.org', code: m.ucum },
        note: [{ text: draw.timing }],
      };
      if (interp) obs.interpretation = [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation', code: interp[0], display: interp[1] }] }];
      if (lo != null || hi != null) {
        const rr = { type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/referencerange-meaning', code: 'treatment', display: 'Treatment Range' }] }, text: 'Clinic treatment target (Northline protocol)' };
        if (lo != null) rr.low = { value: lo, unit: m.unit, system: 'http://unitsofmeasure.org', code: m.ucum };
        if (hi != null) rr.high = { value: hi, unit: m.unit, system: 'http://unitsofmeasure.org', code: m.ucum };
        obs.referenceRange = [rr];
      }
      if (isMx) {
        obs.method = { text: 'Multiplex competitive lateral flow immunoassay, smartphone optical read' };
        obs.device = { display: `Matrix TRT Monitoring Panel${draw.kitId ? ' · kit ' + draw.kitId : ''}` };
      }
      entries.push({ fullUrl: url, resource: obs, request: { method: 'POST', url: 'Observation' } });
    }
    entries.push({
      fullUrl: 'urn:uuid:' + uuid(),
      resource: {
        resourceType: 'DiagnosticReport',
        identifier: [{ system: 'https://matrixbio.tech/fhir/sid/report', value: draw.id }],
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0074', code: 'LAB', display: 'Laboratory' }] }],
        code: { coding: [{ system: PANEL_SYSTEM, code: 'TRT-MON-1', display: 'Matrix TRT Monitoring Panel' }], text: 'Hormone therapy monitoring panel' },
        subject: { reference: patUrl, display: `${p.first} ${p.last}` },
        effectiveDateTime: draw.date,
        issued,
        performer: [{ display: isMx ? `${window.MX.CLINIC.name} (home-use test, provider-reviewed)` : draw.source }],
        resultsInterpreter: [{ display: signer }],
        result: obsRefs,
        conclusion: note || undefined,
      },
      request: { method: 'POST', url: 'DiagnosticReport' },
    });
    return { resourceType: 'Bundle', type: 'transaction', meta: { tag: [{ system: 'https://matrixbio.tech/fhir/tag', code: 'matrix-clinic-demo' }] }, entry: entries };
  }

  function buildNoteBundle(p, draw, note, signer) {
    const patUrl = p.fhirId ? `Patient/${p.fhirId}` : 'urn:uuid:' + uuid();
    const entries = [];
    if (!p.fhirId) entries.push({ fullUrl: patUrl, resource: { resourceType: 'Patient', identifier: [{ use: 'usual', type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0203', code: 'MR' }] }, system: MRN_SYSTEM, value: p.mrn }], name: [{ family: p.last, given: [p.first] }], gender: p.sex === 'F' ? 'female' : 'male', birthDate: p.dob }, request: { method: 'POST', url: 'Patient', ifNoneExist: `identifier=${MRN_SYSTEM}|${p.mrn}` } });
    const text = `Lab review: ${draw.source} panel ${draw.date.slice(0, 10)}\n\n${note}\n\nSigned: ${signer}`;
    entries.push({ fullUrl: 'urn:uuid:' + uuid(), resource: {
      resourceType: 'DocumentReference', status: 'current', docStatus: 'final',
      type: { coding: [{ system: 'http://loinc.org', code: '11506-3', display: 'Progress note' }] },
      category: [{ coding: [{ system: 'http://hl7.org/fhir/us/core/CodeSystem/us-core-documentreference-category', code: 'clinical-note', display: 'Clinical Note' }] }],
      subject: { reference: patUrl }, date: new Date().toISOString(), author: [{ display: signer }],
      description: `Lab review · ${draw.source} ${draw.date.slice(0, 10)}`,
      content: [{ attachment: { contentType: 'text/plain', data: btoa(unescape(encodeURIComponent(text))), title: 'Lab review note' } }],
    }, request: { method: 'POST', url: 'DocumentReference' } });
    return { resourceType: 'Bundle', type: 'transaction', meta: { tag: [{ system: 'https://matrixbio.tech/fhir/tag', code: 'matrix-clinic-demo' }] }, entry: entries };
  }

  async function pushNote(p, draw, note, signer) {
    const bundle = buildNoteBundle(p, draw, note, signer);
    const res = await request('POST', '', bundle, `Signed note · ${p.first} ${p.last}`);
    const locs = (res.entry || []).map(e => e.response && e.response.location).filter(Boolean).map(l => l.split('/_history')[0]);
    const patientRef = p.fhirId ? `Patient/${p.fhirId}` : locs.find(l => l.startsWith('Patient/'));
    if (patientRef) p.fhirId = patientRef.split('/')[1];
    return { bundle, response: res, patientRef, reportRef: locs.find(l => l.startsWith('DocumentReference/')), obsRefs: [], base: state.server.base };
  }

  async function pushResult(p, draw, note, signer) {
    const bundle = buildBundle(p, draw, note, signer);
    const res = await request('POST', '', bundle, `Transaction · ${p.first} ${p.last}`);
    const locs = (res.entry || []).map(e => e.response && e.response.location).filter(Boolean).map(l => l.split('/_history')[0]);
    const patientRef = p.fhirId ? `Patient/${p.fhirId}` : locs.find(l => l.startsWith('Patient/'));
    const reportRef = locs.find(l => l.startsWith('DiagnosticReport/'));
    const obsRefs = locs.filter(l => l.startsWith('Observation/'));
    if (patientRef) p.fhirId = patientRef.split('/')[1];
    return { bundle, response: res, patientRef, reportRef, obsRefs, base: state.server.base };
  }

  // ---------- inbound: EHR → Matrix ----------
  async function searchPatients(q) {
    const params = new URLSearchParams({ _count: '14' });
    if (q) params.set('name', q); else { params.set('gender', 'male'); params.append('birthdate', 'ge1962'); params.append('birthdate', 'le1994'); }
    const b = await request('GET', '/Patient?' + params.toString(), null, 'Patient search');
    return (b.entry || []).map(e => e.resource).filter(r => r.name && r.name[0]).map(r => ({
      id: r.id, first: (r.name[0].given || ['?'])[0].replace(/\d+/g, ''), last: (r.name[0].family || '').replace(/\d+/g, ''),
      gender: r.gender, birthDate: r.birthDate, city: r.address && r.address[0] && r.address[0].city, state: r.address && r.address[0] && r.address[0].state,
      phone: r.telecom && (r.telecom.find(t => t.system === 'phone') || {}).value,
    }));
  }

  async function fetchLabs(fhirId) {
    const codes = ['2986-8', '4544-3', '20570-8', '2991-8', '2243-4', '13967-5', '10501-5', '15067-2'].map(c => 'http://loinc.org|' + c).join(',');
    const b = await request('GET', `/Observation?patient=${encodeURIComponent(fhirId)}&code=${encodeURIComponent(codes)}&_sort=-date&_count=40`, null, 'Prior labs');
    return (b.entry || []).map(e => e.resource).filter(o => o.valueQuantity).map(o => ({
      loinc: o.code.coding.find(c => c.system === 'http://loinc.org').code, value: o.valueQuantity.value, unit: o.valueQuantity.unit, date: o.effectiveDateTime || o.issued,
    }));
  }

  async function fetchMeds(fhirId) {
    const b = await request('GET', `/MedicationRequest?patient=${encodeURIComponent(fhirId)}&_count=10&_sort=-authoredon`, null, 'Medications');
    return (b.entry || []).map(e => e.resource).map(m => (m.medicationCodeableConcept && (m.medicationCodeableConcept.text || (m.medicationCodeableConcept.coding || [{}])[0].display)) || 'Medication').slice(0, 6);
  }

  window.MXF = { SERVERS, state, request, testConnection, setServer, buildBundle, buildNoteBundle, pushResult, pushNote, searchPatients, fetchLabs, fetchMeds, onChange: f => state.listeners.push(f) };
})();
