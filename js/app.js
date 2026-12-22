// Zone Aviation demo: all page behaviour. No framework, no eval, no innerHTML: every node is built with
// the DOM API, and remote (weather) data only ever reaches the page through textContent. The CSP
// (require-trusted-types-for 'script'; trusted-types 'none') makes the browser refuse any HTML-string sink.
'use strict';
(() => {
  const D = window.ZA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TZ = 'America/New_York';
  document.documentElement.classList.add('js');

  // h('a', {href:'#x', class:'btn', text:'Go'}, child, ...) — strings become text nodes, never markup.
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (/^on/i.test(k)) throw new Error('inline handlers are not allowed');
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
    return el;
  }
  const ext = (href, text, cls) => h('a', {href, class: cls, target: '_blank', rel: 'noopener noreferrer', text});
  const money = n => '$' + n.toLocaleString('en-US', {minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2});
  const money2 = n => '$' + n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const fmtTime = d => d.toLocaleTimeString('en-US', {timeZone: TZ, hour: 'numeric', minute: '2-digit'});
  const nyYear = () => Number(new Date().toLocaleString('en-US', {timeZone: TZ, year: 'numeric'}));

  /* ---------------- airports ---------------- */
  function airportCard(a, full) {
    const q = encodeURIComponent(a.name + ' ' + a.addr);
    return h('div', {class: 'airport'},
      h('div', {class: 'top'},
        h('div', null, h('div', {class: 'code', text: a.code}), h('div', {class: 'eyebrow mt8', text: a.city + (a.hq ? ' · Headquarters' : '')})),
        h('img', {class: 'mark', src: a.mark, alt: ''})),
      h('div', {class: 'body'},
        h('h3', {text: a.name}), h('div', {class: 'rw', text: a.rw}),
        full && h('p', {text: a.text}), h('p', {text: a.addr}),
        h('div', {class: 'phone'}, h('a', {href: 'tel:' + a.tel, text: a.phone})),
        ext('https://www.google.com/maps/search/?api=1&query=' + q, 'Directions →')));
  }
  [['homeAirports', false], ['aboutAirports', true], ['contactAirports', false]].forEach(([id, full]) =>
    $('#' + id).replaceChildren(...D.AIRPORTS.map(a => airportCard(a, full))));

  /* ---------------- sunrise / sunset (computed locally, no network) ----------------
     Standard NOAA-style solar position (as in the BSD-licensed SunCalc). -0.833° = sunrise/sunset,
     -6° = civil twilight, which is where "night" starts for logging and currency (14 CFR 1.1). */
  const Sun = (() => {
    const rad = Math.PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, e = rad * 23.4397, J0 = 0.0009;
    const toDays = d => d.valueOf() / dayMs - 0.5 + J1970 - J2000;
    const fromJulian = j => new Date((j + 0.5 - J1970) * dayMs);
    const M_ = d => rad * (357.5291 + 0.98560028 * d);
    const L_ = M => M + rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + rad * 102.9372 + Math.PI;
    const dec = L => Math.asin(Math.sin(e) * Math.sin(L));
    const transit = (ds, M, L) => J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    return function times(date, lat, lon) {
      const lw = rad * -lon, phi = rad * lat, d = toDays(date);
      const n = Math.round(d - J0 - lw / (2 * Math.PI));
      const ds = J0 + lw / (2 * Math.PI) + n;
      const M = M_(ds), L = L_(M), dc = dec(L), noon = transit(ds, M, L);
      const at = deg => {
        const w = Math.acos((Math.sin(deg * rad) - Math.sin(phi) * Math.sin(dc)) / (Math.cos(phi) * Math.cos(dc)));
        const set = transit(J0 + (w + lw) / (2 * Math.PI) + n, M, L);
        return [fromJulian(noon - (set - noon)), fromJulian(set)];
      };
      const [sunrise, sunset] = at(-0.833), [dawn, dusk] = at(-6);
      return {sunrise, sunset, dawn, dusk};
    };
  })();
  function todayNoonNY() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric'})
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, 17, 0));
  }
  const sunFor = a => Sun(todayNoonNY(), a.lat, a.lon);

  /* ---------------- live weather: NOAA api.weather.gov ---------------- */
  const WX = 'https://api.weather.gov';
  const wxState = {}; // code -> {cat, sunset}
  async function getJSON(url, ms = 10000) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try {
      const r = await fetch(url, {signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer', headers: {Accept: 'application/geo+json'}});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (err) {
      throw new Error(err.name === 'AbortError' ? 'timed out' : (err.message || 'network error'));
    } finally { clearTimeout(t); }
  }
  const num = q => (q && typeof q.value === 'number' && Number.isFinite(q.value)) ? q.value : null;
  const SKY = new Set(['SKC', 'CLR', 'FEW', 'SCT', 'BKN', 'OVC', 'VV']);

  // FAA flight categories: LIFR ceiling < 500 ft or vis < 1 sm; IFR < 1,000 / < 3; MVFR 1,000–3,000 / 3–5; VFR above.
  function flightCat(ceilFt, visSm, layersKnown) {
    if (visSm == null || !layersKnown) return null;
    const c = ceilFt == null ? Infinity : ceilFt;
    if (c < 500 || visSm < 1) return 'LIFR';
    if (c < 1000 || visSm < 3) return 'IFR';
    if (c <= 3000 || visSm <= 5) return 'MVFR';
    return 'VFR';
  }
  function parseObs(p) {
    if (!p || typeof p !== 'object') throw new Error('unexpected response');
    const ts = Date.parse(p.timestamp);
    if (!Number.isFinite(ts)) throw new Error('no observation time');
    const layers = Array.isArray(p.cloudLayers) ? p.cloudLayers : null;
    let ceil = null; const sky = [];
    for (const L of layers || []) {
      const amt = SKY.has(L && L.amount) ? L.amount : null, base = num(L && L.base);
      if (!amt) continue;
      const ft = base == null ? null : Math.round(base * 3.28084 / 100) * 100;
      sky.push(ft == null ? amt : amt + ' ' + ft.toLocaleString('en-US'));
      if ((amt === 'BKN' || amt === 'OVC' || amt === 'VV') && ft != null && (ceil == null || ft < ceil)) ceil = ft;
    }
    const visM = num(p.visibility), visSm = visM == null ? null : visM / 1609.344;
    const wd = num(p.windDirection), ws = num(p.windSpeed), wg = num(p.windGust);
    const t = num(p.temperature), dp = num(p.dewpoint);
    const raw = typeof p.rawMessage === 'string' && /^[A-Z0-9 /+\-$=]{10,300}$/.test(p.rawMessage.trim()) ? p.rawMessage.trim() : '';
    const ageMin = (Date.now() - ts) / 6e4;
    const stale = ageMin > 150;
    return {ts, ageMin, stale, raw, ceil, visSm, layersKnown: !!layers, sky,
      cat: stale ? null : flightCat(ceil, visSm, !!layers),
      wind: ws == null ? null : (Math.round(ws / 1.852) === 0 ? 'Calm' :
        (wd == null ? 'Variable' : String(Math.round(wd)).padStart(3, '0') + '°') + ' at ' + Math.round(ws / 1.852) + ' kt' +
        (wg != null ? ', gusting ' + Math.round(wg / 1.852) + ' kt' : '')),
      vis: visSm == null ? null : visSm >= 9.95 ? '10+ sm' : (visSm < 3 ? Math.round(visSm * 4) / 4 : Math.round(visSm)) + ' sm',
      temp: t == null ? null : `${Math.round(t)}°C (${Math.round(t * 9 / 5 + 32)}°F)`,
      dew: dp == null ? null : `${Math.round(dp)}°C`};
  }
  const ago = m => m < 1 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : (m / 60).toFixed(1) + ' h ago';
  const awcLink = code => 'https://aviationweather.gov/data/metar/?ids=' + code + '&taf=1';
  function catPill(cat) {
    return h('span', {class: 'cat', 'data-cat': cat || 'unknown', text: cat || 'Unknown'});
  }
  function sunRow(a) {
    const s = sunFor(a);
    wxState[a.code] = Object.assign(wxState[a.code] || {}, {sunset: s.sunset});
    return h('div', {class: 'sun'},
      h('span', null, 'Sunrise ', h('b', {text: fmtTime(s.sunrise)})),
      h('span', null, 'Sunset ', h('b', {text: fmtTime(s.sunset)})),
      h('span', null, 'Night (end of civil twilight) ', h('b', {text: fmtTime(s.dusk)})));
  }
  function wxCard(a, obs, err) {
    const head = h('div', {class: 'wx-head'},
      h('div', null, h('div', {class: 'wx-code', text: a.code}), h('div', {class: 'fine', text: a.name})),
      obs ? catPill(obs.cat) : null);
    const kids = [head];
    if (err) {
      kids.push(h('p', {class: 'err'}, `Couldn't load live weather for ${a.code} (${err}). `, ext(awcLink(a.code), `Check ${a.code} on aviationweather.gov →`)));
    } else {
      const row = (k, v) => h('div', null, h('dt', {text: k}), h('dd', {text: v == null ? 'Not reported' : v}));
      kids.push(h('dl', null,
        row('Wind', obs.wind), row('Visibility', obs.vis),
        row('Ceiling', !obs.layersKnown ? null : obs.ceil == null ? 'None' : obs.ceil.toLocaleString('en-US') + ' ft'),
        row('Sky', !obs.layersKnown ? null : obs.sky.length ? obs.sky.join(', ') : 'Clear'),
        row('Temp', obs.temp), row('Dewpoint', obs.dew)));
      if (obs.raw) kids.push(h('p', {class: 'raw', text: obs.raw}));
      kids.push(h('p', {class: 'fine'}, `Observed ${fmtTime(new Date(obs.ts))} (${ago(obs.ageMin)}). `,
        obs.stale ? h('strong', {text: 'This report is old, so no flight category is shown. '}) : null,
        obs.cat == null && !obs.stale ? h('strong', {text: 'Ceiling or visibility not reported, so no flight category. '}) : null,
        ext(awcLink(a.code), 'Full METAR →')));
    }
    kids.push(sunRow(a));
    return h('article', {class: 'wx', 'aria-label': a.code + ' weather'}, ...kids);
  }
  function setHeaderPill(code, cat) {
    const el = $(`[data-cat-for="${code}"]`);
    if (!el) return;
    el.hidden = !cat;
    if (cat) { el.dataset.cat = cat; el.textContent = cat; el.setAttribute('aria-label', `${code} flight category ${cat}`); }
  }
  let wxBusy = false, wxLast = 0;
  async function loadWeather() {
    if (wxBusy) return;
    wxBusy = true; $('#wxRefresh').disabled = true;
    const grid = $('#wxGrid');
    const results = await Promise.all(D.AIRPORTS.map(async a => {
      try { return {a, obs: parseObs((await getJSON(`${WX}/stations/${a.code}/observations/latest`)).properties)}; }
      catch (e) { return {a, err: String(e.message || e).slice(0, 80)}; }
    }));
    grid.replaceChildren(...results.map(r => wxCard(r.a, r.obs, r.err)));
    results.forEach(r => { setHeaderPill(r.a.code, r.obs && r.obs.cat); wxState[r.a.code] = Object.assign(wxState[r.a.code] || {}, {cat: r.obs ? r.obs.cat : null}); });
    const failed = results.filter(r => r.err).length;
    $('#wxUpdated').textContent = failed === results.length ? 'Live weather is unavailable right now. '
      : `Updated ${fmtTime(new Date())}${failed ? ` (${failed} station unavailable)` : ''}. `;
    wxLast = Date.now(); wxBusy = false; $('#wxRefresh').disabled = false;
    loadTaf();
  }
  async function loadTaf() {
    const box = $('#tafBox'), pre = $('#tafText');
    try {
      const list = await getJSON(`${WX}/products/types/TAF/locations/CLE`);
      const id = list && Array.isArray(list['@graph']) && list['@graph'][0] && list['@graph'][0].id;
      if (!/^[0-9a-f-]{36}$/i.test(String(id))) throw new Error('no TAF listed');
      const prod = await getJSON(`${WX}/products/${id}`);
      const text = String(prod && prod.productText || '');
      const i = text.search(/^\s*(TAF\s*\n\s*)?KCLE\s+\d{6}Z/m);
      if (i < 0) throw new Error('unexpected TAF format');
      const taf = text.slice(i).replace(/[^A-Z0-9 /+\-=\n]/g, '').replace(/^TAF\s*\n/, '').trim().slice(0, 1500);
      pre.textContent = 'TAF ' + taf;
    } catch (e) {
      pre.replaceChildren(`Couldn't load the KCLE forecast (${String(e.message || e).slice(0, 60)}). `,
        ext('https://aviationweather.gov/data/taf/?ids=KCLE', 'See it on aviationweather.gov →'));
    }
    box.hidden = false;
  }
  $('#wxRefresh').addEventListener('click', loadWeather);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - wxLast > 10 * 6e4) loadWeather(); });
  setInterval(() => { if (!document.hidden) loadWeather(); }, 10 * 6e4);
  loadWeather();

  /* ---------------- hero: stats count-up + route animation ---------------- */
  const statVal = {years: nyYear() - D.SINCE, fleet: D.FLEET.length, airports: D.AIRPORTS.length, sims: D.SIMULATORS};
  $$('[data-count]').forEach(el => { el.textContent = statVal[el.dataset.count]; });
  function countUp(el) {
    const end = statVal[el.dataset.count], t0 = performance.now(), dur = 1100;
    const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  }
  const [A0, A1] = D.AIRPORTS;
  const nm = (() => { // great-circle distance between the two airports, nautical miles
    const r = Math.PI / 180, dLat = (A1.lat - A0.lat) * r, dLon = (A1.lon - A0.lon) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(A0.lat * r) * Math.cos(A1.lat * r) * Math.sin(dLon / 2) ** 2;
    return Math.round(2 * 3440.065 * Math.asin(Math.sqrt(x)));
  })();
  $('#routeNm').textContent = `${A0.code} to ${A1.code} · ${nm} nm apart`;
  const route = $('#routePath'), plane = $('#routePlane');
  { // static resting spot (reduced motion / before the first frame): just past mid-route, nose along the path
    const len = route.getTotalLength(), p = route.getPointAtLength(len * .58), q = route.getPointAtLength(len * .58 + 1);
    plane.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).toFixed(1)})`);
  }
  let heroVisible = true, flying = false;
  function fly() {
    if (flying || !motionOK()) return;
    flying = true;
    const len = route.getTotalLength(), dur = 7000, pause = 1200;
    let t0 = null, dir = 1;
    const frame = t => {
      if (!heroVisible || document.hidden || !motionOK()) { flying = false; return; }
      if (t0 == null) t0 = t;
      let k = (t - t0) / dur;
      if (k >= 1 + pause / dur) { t0 = t; dir = -dir; k = 0; }
      const e = Math.min(1, k), ease = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      const s = dir > 0 ? ease : 1 - ease, l = s * len;
      const p = route.getPointAtLength(l), q = route.getPointAtLength(Math.min(len, Math.max(0, l + dir)));
      const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      plane.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; if (heroVisible) fly(); }).observe($('.hero'));
    if (motionOK()) {
      const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { countUp(en.target); io.unobserve(en.target); } }), {threshold: .6});
      $$('[data-count]').forEach(el => io.observe(el));
    }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fly(); });

  /* ---------------- fleet: filter, sort, compare ---------------- */
  const FLEET = D.FLEET.map(([tail, type, year, base, eq, gph, nm_, m, img, fee, credit]) => ({tail, type, year, base, eq, gph, nm: nm_, m, img, fee, credit,
    breakEven: Math.ceil(fee / (nm_ - m))}));
  const fleetState = {f: 'all', sort: 'list', picked: new Set()};
  let fleetVT = null;
  const fleetEl = $('#fleet');
  function planeCard(p) {
    const picked = fleetState.picked.has(p.tail);
    const cb = h('input', {type: 'checkbox', value: p.tail, 'aria-label': `Compare ${p.type} ${p.tail}`});
    cb.checked = picked;
    cb.disabled = !picked && fleetState.picked.size >= 3;
    const art = h('article', {class: 'plane' + (picked ? ' picked' : ''), 'data-tail': p.tail},
      h('div', {class: 'pic'}, p.img ? h('img', {src: `img/${p.img}.jpg`, alt: `${p.type} ${p.tail}`, loading: 'lazy', width: 1400, height: 933})
        : h('div', {class: 'nopic'}, h('img', {src: 'img/za-full-white-t.png', alt: 'Zone Aviation'}), h('span', {text: 'Photo coming'})),
        p.credit ? h('span', {class: 'credit', text: p.credit}) : null),
      h('div', {class: 'meta'},
        h('div', {class: 'tail', text: `${p.tail} · ${p.base.replace(' ', ' + ')}`}), h('h3', {text: p.type}),
        h('dl', {class: 'spec'}, h('dt', {text: 'Year'}), h('dd', {text: p.year}), h('dt', {text: 'Avionics'}), h('dd', {text: p.eq}), h('dt', {text: 'Burn'}), h('dd', {text: p.gph + ' GPH'})),
        h('div', {class: 'rates'},
          h('div', null, h('span', {text: 'Non-member'}), h('strong', {text: money2(p.nm)}), h('small', {text: 'per hour'})),
          h('div', null, h('span', {text: 'Member'}), h('strong', {text: money2(p.m)}), h('small', {text: 'per hour'}))),
        h('div', {class: 'actions'},
          h('label', {class: 'cmp'}, cb, 'Compare'),
          h('a', {class: 'linkbtn', href: '#rent-own', 'data-jump': 'calc', 'data-calc': p.tail, text: 'Cost calculator'}))));
    art.style.viewTransitionName = 'p-' + p.tail; // CSSOM, allowed by the CSP (no style="" attribute)
    return art;
  }
  function renderFleet(animate) {
    const order = {list: null, rate: (a, b) => a.m - b.m, burn: (a, b) => a.gph - b.gph, year: (a, b) => b.year - a.year}[fleetState.sort];
    const list = FLEET.filter(p => fleetState.f === 'all' || p.base.split(' ').includes(fleetState.f));
    if (order) list.sort(order);
    const run = () => {
      fleetEl.replaceChildren(...list.map(planeCard));
      $('#fleetCount').textContent = `Showing ${list.length} of ${FLEET.length} aircraft`;
    };
    if (animate && document.startViewTransition && motionOK()) {
      if (fleetVT) fleetVT.skipTransition();
      const vt = fleetVT = document.startViewTransition(run);
      [vt.ready, vt.finished, vt.updateCallbackDone].forEach(pr => pr.catch(() => { /* skipped by a newer transition: fine */ }));
      vt.finished.catch(() => {}).finally(() => { if (fleetVT === vt) fleetVT = null; });
    } else run();
    updateCmpBar();
  }
  $$('.chip').forEach(c => c.addEventListener('click', () => {
    $$('.chip').forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    fleetState.f = c.dataset.f; renderFleet(true);
  }));
  $('#fleetSort').addEventListener('change', e => { fleetState.sort = e.target.value; renderFleet(true); });
  fleetEl.addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    const t = e.target.value;
    if (e.target.checked && fleetState.picked.size < 3) fleetState.picked.add(t); else fleetState.picked.delete(t);
    $$('.plane', fleetEl).forEach(card => {
      const on = fleetState.picked.has(card.dataset.tail), box = $('input[type=checkbox]', card);
      card.classList.toggle('picked', on); box.checked = on; box.disabled = !on && fleetState.picked.size >= 3;
    });
    updateCmpBar();
  });
  function updateCmpBar() {
    const n = fleetState.picked.size;
    $('#cmpBar').hidden = n === 0;
    $('#cmpLabel').textContent = n === 1 ? '1 aircraft selected. Pick one or two more.' : `${n} aircraft selected${n >= 3 ? ' (max 3)' : ''}`;
    $('#cmpOpen').disabled = n < 2;
  }
  $('#cmpClear').addEventListener('click', () => { fleetState.picked.clear(); renderFleet(false); });
  $('#cmpOpen').addEventListener('click', () => {
    const ps = FLEET.filter(p => fleetState.picked.has(p.tail));
    const best = (f, low = true) => { const v = ps.map(f); return low ? Math.min(...v) : Math.max(...v); };
    const rows = [
      ['Based at', p => p.base.replace(' ', ' + ')], ['Year', p => p.year], ['Avionics', p => p.eq], ['Fuel burn', p => p.gph + ' GPH'],
      ['Non-member', p => money2(p.nm) + '/hr', p => p.nm], ['Member', p => money2(p.m) + '/hr', p => p.m],
      ['Annual membership', p => money(p.fee), p => p.fee], ['Membership pays off at', p => p.breakEven + ' hrs/yr', p => p.breakEven]];
    $('#cmpTable').replaceChildren(
      h('thead', null, h('tr', null, h('td'), ...ps.map(p => h('th', {scope: 'col'}, p.type, h('br'), h('span', {class: 'tail', text: p.tail}))))),
      h('tbody', null, ...rows.map(([k, f, n]) => h('tr', null, h('th', {scope: 'row', text: k}),
        ...ps.map(p => { const td = h('td', {text: f(p)}); if (n && ps.length > 1 && n(p) === best(n) && new Set(ps.map(n)).size > 1) { td.append(' ', h('strong', {class: 'low', text: '· lowest'})); } return td; })))));
    openDialog($('#cmpDialog'), $('#cmpOpen'));
  });

  /* ---------------- rental & membership calculator ---------------- */
  const cA = $('#cAircraft'), cH = $('#cHours'), cDu = $('#cDual'), cI = $('#cInstr');
  cA.replaceChildren(...FLEET.map(p => h('option', {value: p.tail, text: `${p.type} ${p.tail} · ${money2(p.nm)} / ${money2(p.m)}`})));
  cI.replaceChildren(...D.INSTRUCTION.map(([label, rate], i) => h('option', {value: i, text: `${label} · $${rate}/hr`})));
  function calc() {
    const p = FLEET.find(x => x.tail === cA.value) || FLEET[0];
    const hrs = Math.max(1, Math.min(150, Math.round(+cH.value || 0)));
    cDu.max = hrs; if (+cDu.value > hrs) cDu.value = hrs;
    const dual = Math.max(0, Math.round(+cDu.value || 0)), rate = D.INSTRUCTION[+cI.value][1];
    $('#cHoursOut').textContent = hrs; $('#cDualOut').textContent = dual;
    const instr = dual * rate, non = hrs * p.nm + instr, mem = hrs * p.m + instr + p.fee;
    const max = Math.max(non, mem);
    const set = (id, v) => { const el = $(id); el.textContent = money(Math.round(v * 100) / 100); el.style.width = (v / max * 100).toFixed(1) + '%'; };
    set('#fillNon', non); set('#fillMem', mem);
    $('#barNon').classList.toggle('best', non < mem); $('#barMem').classList.toggle('best', mem < non);
    const diff = Math.abs(non - mem);
    $('#cVerdict').textContent = mem < non
      ? `Membership saves ${money(Math.round(diff * 100) / 100)} at ${hrs} hours. In the ${p.type} it pays for itself from ${p.breakEven} hours a year.`
      : mem === non ? `Break-even: at ${hrs} hours a year it costs the same either way.`
      : `At ${hrs} hours, non-member is ${money(Math.round(diff * 100) / 100)} cheaper. Membership pays for itself from ${p.breakEven} hours a year in the ${p.type}.`;
    const r = (k, v) => h('tr', null, h('td', {text: k}), h('td', {class: 'num', text: v}));
    $('#cBreak').replaceChildren(
      r(`Aircraft, non-member: ${hrs} hrs × ${money2(p.nm)}`, money(Math.round(hrs * p.nm * 100) / 100)),
      r(`Aircraft, member: ${hrs} hrs × ${money2(p.m)}`, money(Math.round(hrs * p.m * 100) / 100)),
      r(`Instruction: ${dual} hrs × $${rate}`, money(instr)),
      r('Annual membership (member column only)', money(p.fee)));
  }
  [cA, cH, cDu, cI].forEach(el => el.addEventListener('input', calc));
  calc();

  /* ---------------- path to private pilot (tabs) ---------------- */
  (function buildPath() {
    const root = $('#pathWidget'), steps = D.PATH;
    const fill = h('span', {class: 'fill'});
    const tabs = steps.map((s, i) => h('button', {type: 'button', role: 'tab', id: 'pt-' + i, 'aria-controls': 'pp-' + i, 'aria-selected': 'false', tabindex: '-1'},
      h('span', {class: 'dot', text: i + 1}), h('span', {text: s.tab})));
    const panels = steps.map((s, i) => {
      const next = steps[i + 1];
      return h('div', {role: 'tabpanel', id: 'pp-' + i, 'aria-labelledby': 'pt-' + i, tabindex: '0', hidden: true},
        h('div', {class: 'eyebrow', text: `Step ${i + 1} of ${steps.length}`}), h('h3', {text: s.title}), h('p', {text: s.body}),
        h('ul', null, ...s.facts.map(f => h('li', {text: f}))), h('p', {class: 'src', text: 'Source: ' + s.src}),
        next ? h('button', {type: 'button', class: 'btn ghost self-start', 'data-goto': i + 1, text: `Next: ${next.title} →`})
          : h('a', {class: 'btn self-start', href: '#contact', 'data-topic': 'Discovery flight', 'data-plan': true, text: 'Start with a discovery flight'}));
    });
    const list = h('div', {role: 'tablist', 'aria-label': 'Steps to a Private Pilot certificate'}, h('span', {class: 'track', 'aria-hidden': 'true'}, fill), ...tabs);
    root.replaceChildren(list, ...panels);
    function select(i, focus) {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; t.dataset.done = String(j < i); panels[j].hidden = i !== j; });
      fill.style.width = (i / (steps.length - 1) * 100) + '%';
      if (focus) tabs[i].focus();
    }
    tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
    list.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const k = {ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1}[e.key];
      if (k == null) return;
      e.preventDefault(); select((k + tabs.length) % tabs.length, true);
    });
    root.addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) select(+b.dataset.goto, true); });
    select(0);
  })();

  /* ---------------- FAQ + estimates ---------------- */
  $('#faq').replaceChildren(...D.FAQ.map(([q, a]) => h('details', {name: 'faq'}, h('summary', {text: q}), h('p', {text: a}))));

  /* ---------------- licenses & costs calculator (Triston's 12/14 breakdown) ---------------- */
  (function licenseCalc() {
    const tabs = $('#licTabs'), fields = $('#tcFields'), result = $('#tcResult'), faaBox = $('#tcFaa');
    if (!tabs) return;
    const singles = FLEET.filter(p => p.tail !== 'N969MG');
    const range = (lo, hi) => lo === hi ? money(lo) : `${money(lo)} – ${money(hi)}`;
    const rnd = n => Math.round(n * 100) / 100;
    const phones = () => D.AIRPORTS.map(a => h('a', {class: 'btn ghost', href: 'tel:' + a.tel, text: `${a.code} ${a.phone}`}));
    let cur = null;

    function faa(L) {
      const f = L.faa;
      faaBox.replaceChildren(
        h('summary', null, 'What the FAA requires ', h('span', {text: f.min})),
        h('div', {class: 'inner'},
          f.rows.length ? h('div', {class: 'tbl', tabindex: '0', role: 'region', 'aria-label': L.t + ' FAA requirements'}, h('table', null,
            h('thead', null, h('tr', null, h('th', {text: 'Requirement'}), h('th', {text: 'FAA minimum'}))),
            h('tbody', null, ...f.rows.map(([k, v]) => h('tr', null, h('td', {text: k}), h('td', {text: v})))))) : null,
          ...f.lists.map(([title, items]) => h('div', {class: 'stack gap6'}, h('h3', {class: 'tc-h', text: title}), h('ul', {class: 'tc-list'}, ...items.map(i => h('li', {text: i}))))),
          f.note ? h('p', {class: 'fine', text: f.note}) : null,
          h('p', {class: 'fine', text: 'Source: ' + f.reg + '.'})));
    }

    function build(L) {
      cur = L;
      $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lic === L.id)));
      faa(L);
      if (L.quote) {
        fields.replaceChildren(h('legend', {class: 'sr-only', text: L.t}), h('p', {text: L.why}));
        result.replaceChildren(h('p', {class: 'tc-total', text: 'Custom quote'}), h('p', {text: 'Call either airport:'}), h('div', {class: 'row gap12'}, ...phones()));
        return;
      }
      const kids = [h('legend', {class: 'sr-only', text: L.t + ': your training'})];
      if (L.aircraft === 'single') {
        const sel = h('select', {id: 'tcAircraft'}, ...singles.map(p => h('option', {value: p.tail, text: `${p.type} ${p.tail} · ${money2(p.m)}/hr member`})));
        kids.push(h('label', {for: 'tcAircraft'}, 'Aircraft', sel));
      } else {
        const p = FLEET.find(x => x.tail === L.aircraft);
        kids.push(h('p', {class: 'fine', text: `Trains in the ${p.type} ${p.tail} at ${money2(p.m)}/hr member rate.`}));
      }
      L.hours.forEach((hr, i) => {
        const id = 'tcH' + i;
        kids.push(h('label', {for: id}, hr.label,
          h('span', {class: 'rangebox'}, h('input', {type: 'range', id, min: hr.min, max: hr.max, step: 1, value: hr.def}), h('output', {class: 'big', id: id + 'Out', for: id, text: hr.def})),
          h('small', {class: 'tc-hint', text: hr.hint})));
      });
      const opts = L.items.map((it, i) => [it, i]).filter(([it]) => it[3]);
      if (opts.length) kids.push(h('fieldset', {class: 'tc-own'}, h('legend', {class: 'tc-h', text: 'Already have any of these? Untick them.'}),
        ...opts.map(([it, i]) => h('label', {class: 'tc-check'}, h('input', {type: 'checkbox', id: 'tcI' + i, checked: true}), `${it[0]} · ${range(it[1], it[2])}`))));
      fields.replaceChildren(...kids);
      result.replaceChildren(
        h('p', {class: 'eyebrow', text: 'Estimated total, before tax'}),
        h('p', {class: 'tc-total', id: 'tcTotal', role: 'status'}),
        h('div', {class: 'tbl', tabindex: '0', role: 'region', 'aria-label': L.t + ' cost breakdown'}, h('table', null, h('tbody', {id: 'tcBreak'}))),
        h('p', {class: 'fine', text: 'Estimate only. Actual time and cost vary with proficiency and how often you fly. Aircraft at the member rate, with instruction billed on top. Prices are before tax and fuel surcharges are subject to change.'}),
        h('a', {class: 'btn self-start', href: '#contact', 'data-topic': 'Flight training', text: 'Talk to us about your training'}));
      update();
    }

    function update() {
      const L = cur; if (!L || L.quote) return;
      const p = L.aircraft === 'single' ? (FLEET.find(x => x.tail === ($('#tcAircraft') || {}).value) || singles[0]) : FLEET.find(x => x.tail === L.aircraft);
      const rows = []; let lo = 0, hi = 0;
      L.hours.forEach((hr, i) => {
        const inp = $('#tcH' + i), n = Math.max(hr.min, Math.min(hr.max, Math.round(+inp.value || 0)));
        $('#tcH' + i + 'Out').textContent = n;
        const rate = hr.rate === 'aircraft' ? p.m : hr.rate, amt = rnd(n * rate);
        rows.push([`${hr.label}: ${n} hrs × ${Number.isInteger(rate) ? money(rate) : money2(rate)}`, money(amt)]); lo += amt; hi += amt;
      });
      L.items.forEach((it, i) => {
        if (it[3] && !$('#tcI' + i).checked) return;
        const a = it[1] === 'fee' ? p.fee : it[1], b = it[2] === 'fee' ? p.fee : it[2];
        rows.push([it[1] === 'fee' ? `${it[0]} (${p.type})` : it[0], range(a, b)]); lo += a; hi += b;
      });
      lo = rnd(lo); hi = rnd(hi);
      $('#tcTotal').textContent = range(lo, hi) + ' + tax';
      const r = (k, v, cls) => h('tr', cls ? {class: cls} : null, h('td', {text: k}), h('td', {class: 'num', text: v}));
      $('#tcBreak').replaceChildren(...rows.map(([k, v]) => r(k, v)), r('Estimated total', range(lo, hi), 'total'));
    }

    tabs.replaceChildren(...D.LICENSES.map(L => h('button', {type: 'button', class: 'chip', 'aria-pressed': 'false', 'data-lic': L.id, text: L.t})));
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-lic]'); if (b) build(D.LICENSES.find(L => L.id === b.dataset.lic)); });
    fields.addEventListener('input', update);
    fields.addEventListener('change', update);
    build(D.LICENSES[0]);
  })();

  /* ---------------- dialogs ---------------- */
  let returnFocus = null;
  function openDialog(dlg, from) {
    returnFocus = from || document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  $$('dialog').forEach(dlg => {
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
    dlg.addEventListener('close', () => { if (returnFocus && document.contains(returnFocus)) returnFocus.focus(); returnFocus = null; });
  });

  /* ---------------- discovery flight planner (ends in the existing contact form / phone / email) ---------------- */
  const pl = $('#planner'), plForm = $('#plForm'), plSteps = $$('fieldset[data-step]', plForm);
  const STEP_NAMES = ['Where do you want to fly?', "Who's flying?", 'When suits you?', 'Ready to send'];
  let plStep = 0;
  function plAirportOptions() {
    const opts = D.AIRPORTS.map(a => {
      const s = wxState[a.code] || {};
      return h('label', {class: 'opt'}, h('input', {type: 'radio', name: 'apt', value: a.code}),
        h('span', null, h('b', {text: `${a.code} · ${a.city}`}), h('small', {text: `${a.name}. ${a.phone}.`}),
          h('small', {text: `Sunset today ${fmtTime(sunFor(a).sunset)}.`}),
          s.cat ? h('span', null, catPill(s.cat), h('span', {class: 'sr-only', text: ' flight category right now'})) : null));
    });
    opts.push(h('label', {class: 'opt'}, h('input', {type: 'radio', name: 'apt', value: 'Either'}),
      h('span', null, h('b', {text: 'Either airport'}), h('small', {text: 'Whichever has the first opening.'}))));
    $('#plAirports').replaceChildren(...opts);
  }
  function plData() {
    const f = new FormData(plForm);
    return {apt: f.get('apt'), who: f.get('who') || 'me', pax: f.get('pax') === 'yes', days: f.getAll('days'), time: f.get('time') || 'Any time'};
  }
  function plShow(i) {
    plStep = i;
    plSteps.forEach((fs, j) => { fs.hidden = j !== i; });
    $$('.steps-ind li', pl).forEach((li, j) => li.classList.toggle('on', j <= i));
    $('#plBack').hidden = i === 0;
    $('#plNext').textContent = i === plSteps.length - 1 ? 'Continue to the request form' : 'Next';
    $('#plErr').textContent = '';
    $('#plStepLabel').textContent = `Step ${i + 1} of ${plSteps.length}: ${STEP_NAMES[i]}`;
    if (i === 2) {
      const d = plData(), a = D.AIRPORTS.find(x => x.code === d.apt);
      $('#plSunNote').textContent = a ? `Today the sun sets at ${fmtTime(sunFor(a).sunset)} at ${a.code}.` : `Today the sun sets at ${fmtTime(sunFor(A0).sunset)} (KLPR) and ${fmtTime(sunFor(A1).sunset)} (KBKL).`;
    }
    if (i === 3) plSummary();
    const first = $('input, select', plSteps[i]);
    if (first) first.focus();
  }
  function aptLabel(code) { const a = D.AIRPORTS.find(x => x.code === code); return a ? `${a.code} · ${a.city}` : 'Either'; }
  function plMessage(d) {
    return [`Discovery flight request${d.who === 'gift' ? ' (gift certificate)' : ''}`,
      `Airport: ${aptLabel(d.apt)}`, `Passenger along: ${d.pax ? 'Yes' : 'No'}`,
      `Days: ${d.days.length ? d.days.join(' or ') : 'Any'}`, `Time: ${d.time}`].join('\n');
  }
  function plSummary() {
    const d = plData();
    const row = (k, v) => [h('dt', {text: k}), h('dd', {text: v})];
    $('#plSummary').replaceChildren(...row('Airport', aptLabel(d.apt)), ...row('For', d.who === 'gift' ? 'A gift certificate' : 'Me'),
      ...row('Passenger', d.pax ? 'Yes (weights needed)' : 'No'), ...row('Days', d.days.length ? d.days.join(', ') : 'Any'), ...row('Time', d.time));
    const apts = D.AIRPORTS.filter(a => d.apt === 'Either' || a.code === d.apt);
    const mail = `mailto:${D.EMAIL}?subject=${encodeURIComponent('Discovery flight request')}&body=${encodeURIComponent(plMessage(d) + '\n\nName:\nPhone:\n')}`;
    $('#plContact').replaceChildren(...apts.map(a => h('a', {class: 'btn ghost', href: 'tel:' + a.tel, text: `Call ${a.code} ${a.phone}`})),
      h('a', {class: 'btn ghost', href: mail, text: 'Email ' + D.EMAIL}));
  }
  $('#plNext').addEventListener('click', () => {
    if (plStep === 0 && !plData().apt) { $('#plErr').textContent = 'Pick an airport, or "Either airport".'; $('input[name=apt]', pl).focus(); return; }
    if (plStep < plSteps.length - 1) return plShow(plStep + 1);
    const d = plData();
    $('#f-topic').value = d.who === 'gift' ? 'Gift certificate' : 'Discovery flight';
    $('#f-airport').value = d.apt === 'KLPR' ? 'KLPR · Elyria' : d.apt === 'KBKL' ? 'KBKL · Cleveland' : 'Either';
    $('#f-msg').value = plMessage(d);
    returnFocus = null; pl.close();
    focusAfterRoute = 'f-name';
    if (location.hash === '#contact') show(); else location.hash = '#contact';
  });
  $('#plBack').addEventListener('click', () => plShow(Math.max(0, plStep - 1)));
  plForm.addEventListener('submit', e => e.preventDefault());

  /* ---------------- routing ---------------- */
  const VIEWS = ['home', 'learn-to-fly', 'rent-own', 'about', 'contact'];
  const TITLES = {home: 'Zone Aviation', 'learn-to-fly': 'Learn to Fly', 'rent-own': 'Rent & Own', about: 'About', contact: 'Contact'};
  let pendingJump = null, focusAfterRoute = null, firstRoute = true;
  const nav = $('#mainNav'), menuBtn = $('#menuBtn');
  function show() {
    const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
    VIEWS.forEach(n => { $('#v-' + n).hidden = n !== v; });
    $$('nav.main a:not(.btn)').forEach(a => { if (a.getAttribute('href') === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
    document.title = v === 'home' ? 'Zone Aviation Website' : `${TITLES[v]} · Zone Aviation Website`;
    const t = pendingJump && document.getElementById(pendingJump); pendingJump = null;
    const behavior = 'instant';
    if (t) t.scrollIntoView({block: 'start', behavior}); else window.scrollTo({top: 0, behavior});
    if (focusAfterRoute) { const f = document.getElementById(focusAfterRoute); focusAfterRoute = null; if (f) f.focus({preventScroll: !!t}); if (f && !t) f.scrollIntoView({block: 'center', behavior}); }
    else if (!firstRoute) { const h1 = $('#v-' + v + ' h1'); if (h1) h1.focus({preventScroll: true}); }
    firstRoute = false;
  }
  menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); } });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (a.hasAttribute('data-plan') && typeof pl.showModal === 'function') {
      e.preventDefault();
      plForm.reset(); plAirportOptions(); openDialog(pl, a); plShow(0);
      return;
    }
    if (a.dataset.topic) $('#f-topic').value = a.dataset.topic;
    if (a.dataset.calc) { cA.value = a.dataset.calc; calc(); focusAfterRoute = 'cAircraft'; }
    if (a.dataset.jump) pendingJump = a.dataset.jump;
    if (a.getAttribute('href') === location.hash) { e.preventDefault(); show(); }
  });
  window.addEventListener('hashchange', show);
  show();

  /* ---------------- contact form (preview: does not send) ---------------- */
  $('#req').addEventListener('submit', e => {
    e.preventDefault(); const s = $('#sent');
    const name = $('#f-name').value.trim(), phone = $('#f-phone').value.trim();
    s.hidden = false;
    if (!name || !phone) { s.textContent = 'Add your name and a phone number so we can call you back.'; (name ? $('#f-phone') : $('#f-name')).focus(); return; }
    s.textContent = `Preview only: on the live site this request (${$('#f-topic').value}) goes to ${D.EMAIL} and Zone calls ${name} back at ${phone}.`;
  });
  $('#sent').setAttribute('role', 'status');

  /* ---------------- gear: front / sleeve view toggle ---------------- */
  $$('.gear-card').forEach(card => {
    const btns = $$('.gear-toggle button', card), imgs = $$('.gear-views img', card);
    btns.forEach((b, i) => b.addEventListener('click', () => {
      btns.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
      imgs.forEach((im, j) => { im.hidden = i !== j; });
    }));
  });

  /* ---------------- scroll reveal ---------------- */
  if (motionOK() && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), {threshold: .12, rootMargin: '0px 0px -40px 0px'});
    $$('main section:not(.hero) :is(.card, .airport, .tbl, details.est, .alum, .calc, .wx-grid, .path, .gear-card, .gear-strip figure)').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  renderFleet(false);

  /* ---------------- review notes toggle ---------------- */
  const rt = $('#reviewToggle');
  function setReview(on) { document.body.classList.toggle('review', on); rt.setAttribute('aria-pressed', String(on)); rt.textContent = 'Review notes: ' + (on ? 'on' : 'off'); try { localStorage.setItem('za-review', on ? '1' : '0'); } catch (_) { /* storage blocked */ } }
  let initial = true; try { initial = localStorage.getItem('za-review') !== '0'; } catch (_) { /* storage blocked */ }
  setReview(initial); rt.addEventListener('click', () => setReview(!document.body.classList.contains('review')));
})();
