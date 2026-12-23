import * as S from './sky.js';
import * as T from './time.js';
import * as X from './text.js';
import * as G from './guidance.js';
import * as V from './views.js';
import * as P from './profile.js';
import { antardashas, mahadashas, LORDS, nakLord } from './chart.js';
import { wheel, north, bodygraph } from './draw.js';
import { WIDGETS, widgetHTML } from './widgets.js';
import { centreOf } from './design.js';

const app = document.getElementById('app'), { esc } = V;
const SECTIONS = [['today', 'Today'], ['week', 'Week'], ['month', 'Month'], ['periods', 'Mahadasha'], ['chart', 'Vedic chart'], ['numbers', 'Numerology'], ['design', 'Human design'], ['widgets', 'Widgets']];
const CITIES = [['Ahmedabad', 23.0225, 72.5714, 'Asia/Kolkata'], ['Amritsar', 31.634, 74.8723, 'Asia/Kolkata'], ['Auckland', -36.8509, 174.7645, 'Pacific/Auckland'], ['Bengaluru', 12.9716, 77.5946, 'Asia/Kolkata'], ['Brisbane', -27.4698, 153.0251, 'Australia/Brisbane'], ['Chandigarh', 30.7363, 76.7884, 'Asia/Kolkata'], ['Chennai', 13.0827, 80.2707, 'Asia/Kolkata'], ['Delhi', 28.6139, 77.209, 'Asia/Kolkata'], ['Dhaka', 23.8103, 90.4125, 'Asia/Dhaka'], ['Dubai', 25.2048, 55.2708, 'Asia/Dubai'], ['Hyderabad', 17.385, 78.4867, 'Asia/Kolkata'], ['Jaipur', 26.9124, 75.7873, 'Asia/Kolkata'], ['Karachi', 24.8607, 67.0011, 'Asia/Karachi'], ['Kolkata', 22.5726, 88.3639, 'Asia/Kolkata'], ['London', 51.5074, -0.1278, 'Europe/London'], ['Lucknow', 26.8467, 80.9462, 'Asia/Kolkata'], ['Melbourne', -37.8136, 144.9631, 'Australia/Melbourne'], ['Mumbai', 19.076, 72.8777, 'Asia/Kolkata'], ['New York', 40.7128, -74.006, 'America/New_York'], ['Perth', -31.9523, 115.8613, 'Australia/Perth'], ['Pune', 18.5204, 73.8567, 'Asia/Kolkata'], ['San Francisco', 37.7749, -122.4194, 'America/Los_Angeles'], ['Singapore', 1.3521, 103.8198, 'Asia/Singapore'], ['Sydney', -33.8688, 151.2093, 'Australia/Sydney'], ['Toronto', 43.6532, -79.3832, 'America/Toronto']];

function setup(p = {}) {
  const opt = sel => CITIES.map((c, i) => `<option value="${i}" ${c[0] === sel ? 'selected' : ''}>${c[0]}</option>`).join('');
  app.innerHTML = `<section class="band lilac setup"><form id="f"><h1>Your spiritual hub</h1><p>Enter birth details once. They stay in your own link and are not stored on this website.</p>
  <label for="n">Full name</label><input id="n" value="${esc(p.n)}" autocomplete="name">
  <label for="d">Birth date</label><input id="d" type="date" required min="1900-01-01" value="${esc(p.d)}"><label for="t">Exact birth time</label><input id="t" type="time" required value="${esc(p.t)}">
  <label for="b">Birth city</label><select id="b" required>${p.pl ? '' : '<option value="">Choose</option>'}${opt(p.pl)}<option value="x">Another place</option></select>
  <div id="x" hidden><label for="la">Latitude</label><input id="la" type="number" step="any" min="-66" max="66"><label for="lo">Longitude</label><input id="lo" type="number" step="any" min="-180" max="180"><label for="z">Time zone, such as Asia/Kolkata</label><input id="z"></div>
  <label for="c">Where you live now, for Rahu Kaal</label><select id="c"><option value="">Skip</option>${opt(p.c?.[0])}</select><p id="e" role="alert"></p><button>Open my hub</button></form></section>`;
  const q = id => document.getElementById(id);
  q('b').onchange = () => q('x').hidden = q('b').value !== 'x';
  q('f').onsubmit = ev => {
    ev.preventDefault();
    const b = CITIES[q('b').value] || ['', parseFloat(q('la').value), parseFloat(q('lo').value), q('z').value.trim()], c = q('c').value && CITIES[q('c').value];
    const next = P.decode(P.encode({ n: q('n').value.trim(), d: q('d').value, t: q('t').value, z: b[3], la: b[1], lo: b[2], pl: b[0], c: c ? c.slice(0, 3) : null }));
    if (!next) { q('e').textContent = 'Please check the place: latitude, longitude and time zone are all needed.'; return; }
    history.replaceState(null, '', P.link(next)); P.load(); start(next); scrollTo(0, 0);
  };
}

const band = (id, title, body, cls = '') => `<section class="band ${cls}" id="${id}"><div class="in"><h2>${title}</h2>${body}</div></section>`;

function today(m) {
  const d = m.today, now = S.GRAHAS.map(b => ({ body: b, lon: S.sidereal(b, m.now) })), n = V.numToday(m), sun = m.sky.now.Sun;
  const br = m.sky.bridged.slice(0, 3);
  return `<section class="band lilac hero" id="today"><div class="in"><div class="say"><p class="hi">${esc(m.p.n || 'Hello')}, ${T.fmt(m.now, m.zone, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${d.text.t}</h1>${V.pill(d.level)}<p class="lead">${d.text.s}</p>${V.doMind(d.text.do, d.text.mind)}<p><b>Running underneath</b> ${m.dasha.maha.lord}, ${m.dasha.antar.lord} and ${m.dasha.praty.lord} periods. ${X.DASHA[m.dasha.praty.lord]}</p></div><figure>${wheel(m.chart, now, d.tithi.angle)}<figcaption>Outer ring: planets now. Inner ring: your birth planets. Your rising sign, ${X.SIGNS[m.chart.asc.sign]}, starts at the left.</figcaption></figure></div></section>
  <section class="band"><div class="in three"><article><h3>Astrology today</h3>${V.astroFacts(m)}</article>
  <article><h3>Numerology today</h3><p><span class="bignum">${n.n}</span></p><p>${n.day}</p><p><b>Go easy on</b> ${n.mind}</p><p>You are in personal month ${d.num.month} of personal year ${d.num.year}. ${X.NUM[d.num.month].month}</p></article>
  <article><h3>Human design today</h3><p>The Sun is in gate ${sun.gate}, ${X.GATE[sun.gate].toLowerCase()}${m.hd.gates.has(sun.gate) ? ', which is one of your own gates' : ''}.</p>${br.length ? `<p>The sky completes ${br.length === 1 ? 'a channel' : 'channels'} for you for now:</p><ul>${br.map(b => `<li>Your gate ${b.yours} (${X.GATE[b.yours].toLowerCase()}) meets ${b.sky} (${X.GATE[b.sky].toLowerCase()})</li>`).join('')}</ul>` : ''}<p>${X.HD_TYPE[m.hd.type].day}</p><h3>A small practice</h3><p>${X.REMEDY[d.vara[0]]}</p></article></div></section>`;
}
const week = m => band('week', 'What to expect this week', `<div class="days">${m.week.days.map(d => `<article><h3>${T.fmt(d.at, m.zone, { weekday: 'short', day: 'numeric' })}</h3>${V.pill(d.level)}<p><b>${d.text.t}</b></p><p>${d.text.do}</p><p class="meta">Number ${d.num.day}: ${X.NUM[d.num.day].day}</p><p class="meta">Moon in ${X.SIGNS[d.sign]}, ${d.tara.n}</p></article>`).join('')}</div>${m.week.events.length ? `<ul class="ev">${m.week.events.map(e => V.evRow(m, e)).join('')}</ul>` : ''}`, 'tint');
function month(m) {
  const pad = (m.month.days[0].parts.wd + 6) % 7, mark = d => m.month.events.some(e => e.date >= d.start && e.date < d.end);
  return band('month', 'The month ahead', `<div class="two"><div><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(pad)}${m.month.days.map((d, i) => `<button data-day="${i}" class="${d.level}" aria-label="${T.wdm(d.at, m.zone)}, ${X.LEVEL[d.level]}">${d.parts.d}${mark(d) ? '<em></em>' : ''}</button>`).join('')}</div><p class="key"><i class="open"></i>Open <i class="steady"></i>Steady <i class="gentle"></i>Gentle. A dot marks an event. Tap a day.</p><div id="dayinfo" aria-live="polite"></div></div>
  <div><p class="lead"><b>Best days:</b> ${V.bestDays(m, m.month)}</p><h3>Heads up</h3><ul class="plain">${V.headsUp(m, m.month).map(x => `<li>${x}</li>`).join('')}</ul><h3>In the sky</h3><ul class="ev">${m.month.events.map(e => V.evRow(m, e)).join('')}</ul></div></div>
  <h3>The slow planets shaping this season</h3><div class="three">${m.slow.map(s => `<article class="card"><h3>${s.body} in ${X.SIGNS[s.sign]}${s.retro ? ', retrograde' : ''}</h3><p>${s.text}</p><p>Also touching your ${G.ord(s.house)} house: ${X.HOUSE[s.house]}.</p>${s.until ? `<p class="meta">Until ${V.until(m, s.until)}</p>` : ''}</article>`).join('')}</div>`);
}
const dayInfo = (m, i) => { const d = m.month.days[i], ev = m.month.events.filter(e => e.date >= d.start && e.date < d.end); return `<h3>${T.wdm(d.at, m.zone)}: ${d.text.t}</h3><p>${d.text.do} Go easy on ${d.text.mind[0].toLowerCase() + d.text.mind.slice(1)}</p><p>${d.tara.n}, ${d.tara.t}. Number ${d.num.day}: ${X.NUM[d.num.day].day}</p>${ev.map(e => `<p><b>${e.title}.</b> ${e.text}</p>`).join('')}`; };
function periods(m) {
  const all = mahadashas(m.chart), { maha, antar, praty } = m.dasha, born = m.chart.at, y0 = +born, y1 = +new Date(+born + 100 * 365.25 * S.DAY);
  const step = (l, d, x) => `<article class="card"><p class="meta">${l}</p><h3>${d.lord} <small>(${X.HINDI[d.lord]})</small></h3><p>${X.DASHA[d.lord]}</p><p>${G.dashaReading(m.chart, d.lord)}</p><p class="meta">${T.dm(d.start, m.zone)} ${T.fmt(d.start, m.zone, { year: 'numeric' })} to ${V.until(m, d.end)}</p></article>`;
  return band('periods', 'Your mahadasha', `<div class="life">${all.filter(a => +a.start < y1).map(a => { const s = Math.max(+a.start, y0), e = Math.min(+a.end, y1); return `<span class="${a === all.find(x => +x.start === +maha.start) ? 'on' : ''}" style="flex:${(e - s) / (y1 - y0)}" title="${a.lord}"><b>${a.lord}</b>${T.fmt(new Date(s), m.zone, { year: 'numeric' })}</span>`; }).join('')}</div>
  <div class="three">${step('Main chapter (mahadasha)', maha)}${step('Current theme (antardasha)', antar)}${step('Right now (pratyantar)', praty)}</div>
  <h3>Every theme inside your ${maha.lord} years</h3><ul class="ants">${antardashas(maha).map(a => `<li class="${a.end < m.now ? 'past' : a.start <= m.now ? 'on' : ''}"><b>${a.lord}</b><span>${T.my(a.start, m.zone)} to ${T.my(a.end, m.zone)}</span><p>${X.DASHA[a.lord]}</p></li>`).join('')}</ul>`, 'deep');
}
let view = 'birth', house = 10;
function chartBody(m) {
  const c = m.chart, P9 = Object.values(c.planets);
  const first = view === 'nav' ? c.asc.nav : c.asc.sign;
  const bodies = view === 'nav' ? P9.map(q => ({ name: q.name, sign: q.nav })) : view === 'now' ? S.GRAHAS.map(b => ({ name: b, sign: S.signOf(S.sidereal(b, m.now)), retro: !['Sun', 'Moon', 'Rahu', 'Ketu'].includes(b) && S.speed(b, m.now) < 0 })) : P9;
  const sign = (first + house - 1) % 12, inH = bodies.filter(b => b.sign === sign), lord = LORDS[sign];
  const read = view === 'birth' ? inH.map(b => `<p><b>${b.name}</b> ${X.NATAL[b.name]?.[house] || 'A slow, generational influence that colours this area quietly.'}</p>`).join('') : inH.map(b => `<p><b>${b.name}</b>, ${X.PLANET[b.name] || 'a slow, generational influence'}.</p>`).join('');
  return `<div class="tabs" role="group" aria-label="Chart">${[['birth', 'Birth chart (D1)'], ['nav', 'Navamsa (D9)'], ['now', 'Transits now']].map(([k, l]) => `<button data-view="${k}" aria-pressed="${view === k}">${l}</button>`).join('')}</div>
  <div class="two"><div>${north(first, bodies, house)}<p class="meta">Tap a house. The small number is the sign, 1 for Aries to 12 for Pisces.</p></div>
  <div class="card"><h3>${G.ord(house)} house: ${X.HOUSE[house]}</h3><p>${X.SIGNS[sign]} (${X.RASHI[sign]}), ${X.SIGN_STYLE[sign]}. Ruled by ${lord}${view === 'birth' ? `, which sits in your ${G.ord(c.planets[lord].house)} house` : ''}.</p>${read || '<p>No planets here. Look to its ruler for the story.</p>'}${view === 'nav' ? '<p class="meta">Navamsa shows inner strength and partnership. Read it alongside the birth chart.</p>' : ''}</div></div>`;
}
function vedic(m) {
  const c = m.chart, mo = c.planets.Moon, a = c.asc;
  return band('chart', 'Your Vedic birth chart', `<div class="three trio"><p><b>${X.SIGNS[a.sign]} rising</b>${X.LAGNA[a.sign]}</p><p><b>Moon in ${X.SIGNS[mo.sign]}</b>${X.NATAL.Moon[mo.house]}</p><p><b>${X.NAKS[mo.nak]} birth star</b>Pada ${mo.pada}, ruled by ${nakLord(mo.nak)}. Its gift is ${X.NAK_GIFT[mo.nak]}.</p></div><div id="chartbody">${chartBody(m)}</div>
  <h3>Every planet</h3><ul class="planets">${S.GRAHAS.map(b => { const q = c.planets[b]; return `<li><b>${b}</b><span>${X.SIGNS[q.sign]} ${Math.floor(q.deg)}°${String(Math.floor(q.deg % 1 * 60)).padStart(2, '0')}′, ${G.ord(q.house)} house, ${X.NAKS[q.nak]} ${q.pada}${q.dignity ? `, <mark>${q.dignity}</mark>` : ''}${q.retro ? ', retrograde' : ''}</span><p>${X.NATAL[b][q.house]}${q.retro ? ' ' + X.RETRO_NOTE : ''}</p></li>`; }).join('')}</ul>`);
}
function numbers(m) {
  const c = m.core, y = m.today.num, yr = m.today.parts.y, core = [[c.mulank, 'Birth number (Mulank)', 'how you come across'], [c.life, 'Life path (Bhagyank)', 'where life leads you']]; if (c.name) core.push([c.name, `Name number (${esc(m.p.n)}, ${c.nameSum})`, 'how your name lands']);
  const age = m.pin = c.pinnacles.find(q => !q.to || yr < q.to);
  return band('numbers', 'Your numerology', `<div class="three">${core.map(([n, t, s]) => `<article><p class="bignum">${n}</p><h3>${t}</h3><p class="meta">${s}. ${X.RULER[n] ? `Ruled by ${X.RULER[n]}.` : ''}</p><p>${X.NUM[n].core}</p></article>`).join('')}</div>
  <div class="two"><div><h3>Personal year ${y.year}, in ${yr}</h3><p>${X.NUM[y.year].year}</p><h3>Next, personal year ${y.year % 9 + 1}, in ${yr + 1}</h3><p>${X.NUM[y.year % 9 + 1].year}</p><h3>The long chapters (pinnacles)</h3><ul class="plain">${c.pinnacles.map(q => `<li class="${q === age ? 'on' : ''}"><b>${q.to ? `${q.from} to ${q.to}` : `From ${q.from}`}: ${q.n}</b> ${X.NUM[q.n].core}</li>`).join('')}</ul></div>
  <div><h3>Lo Shu grid</h3><div class="loshu">${[4, 9, 2, 3, 5, 7, 8, 1, 6].map(n => `<div class="${c.grid[n] ? 'has' : ''}"><b>${c.grid[n] ? String(n).repeat(c.grid[n]) : n}</b><small>${X.GRID[n]}</small></div>`).join('')}</div><p class="meta">Filled squares are digits in your birth date, birth number and life path. Pale ones are qualities you build with practice.</p></div></div>`, 'tint');
}
function design(m) {
  const h = m.hd, t = X.HD_TYPE[h.type], [a, b] = h.profile.split('/').map(Number), chans = h.channels.map(c => c.join());
  const facts = [['Strategy', t.st], ['Authority', h.authority], ['Profile', h.profile], ['Definition', h.definition], ['Cross', h.cross], ['On track', t.sig], ['Off track', t.not], ['Digestion', h.digestion], ['Strongest sense', h.sense], ['Environment', h.environment], ['Motivation', h.motivation], ['Perspective', h.perspective]];
  return band('design', 'Your human design', `<div class="two hd"><div>${bodygraph(h)}<p class="key"><i class="per"></i>Conscious <i class="des"></i>Unconscious <i class="both"></i>Both</p></div><div><h3 class="xl">${h.type}</h3><p class="lead">${t.t}</p><h3>How you decide</h3><p>${X.HD_AUTH[h.authority]}</p><h3>${h.profile} profile</h3><p>The ${X.HD_LINE[a][0]} ${X.HD_LINE[a][1]}. The ${X.HD_LINE[b][0]} ${X.HD_LINE[b][1]}.</p><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>
  <div class="two"><div><h3>Your centres</h3><ul class="plain">${Object.entries(X.HD_CENTRE).map(([k, v]) => `<li><b>${k}, ${h.defined.has(k) ? 'defined' : 'open'}</b> ${v[h.defined.has(k) ? 0 : 1].replace(/^./, x => x.toUpperCase())}.</li>`).join('')}</ul></div>
  <div><h3>Your channels</h3><ul class="plain">${h.channels.map((c, i) => `<li><b>${c.join(' and ')}, ${X.CHANNEL[chans[i]]}</b> ${X.GATE[c[0]]} meets ${X.GATE[c[1]].toLowerCase()}, linking ${centreOf(c[0])} and ${centreOf(c[1])}.</li>`).join('')}</ul><h3>Your gates</h3><p class="gates">${[...h.gates].sort((x, y) => x - y).map(g => `<span><b>${g}</b> ${X.GATE[g]}</span>`).join('')}</p></div></div>`);
}
const widgets = m => band('widgets', 'Widgets for Notion', `<p>In Notion type /embed, paste a link and choose Embed. Your birth details are inside these links, so share them only with people you trust.</p><div class="wg">${WIDGETS.map(([id, t]) => `<div><div class="widget"><div class="wmain">${widgetHTML(id, m)}</div></div><button data-copy="${id}">Copy link: ${t}</button></div>`).join('')}</div><p><button data-copy="">Copy link to this hub</button> <button data-edit>Change birth details</button></p><p class="meta">Astrology, numerology and human design are for reflection. They do not replace medical, legal or financial advice. Vedic chart: Lahiri ayanamsa, whole sign houses, mean node.</p>`, 'tint');

function start(p) {
  const m = V.model(p);
  app.innerHTML = `<nav class="nav" aria-label="Sections">${SECTIONS.map(([id, t]) => `<button data-go="${id}">${t}</button>`).join('')}</nav>` + today(m) + week(m) + month(m) + periods(m) + vedic(m) + numbers(m) + design(m) + widgets(m);
  const redraw = () => document.getElementById('chartbody').innerHTML = chartBody(m);
  app.onclick = async e => {
    const el = e.target.closest('[data-go],[data-day],[data-view],[data-house],[data-copy],[data-edit]'); if (!el) return; const d = el.dataset;
    if (d.go) document.getElementById(d.go).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (d.day) { document.getElementById('dayinfo').innerHTML = dayInfo(m, +d.day); app.querySelectorAll('[data-day]').forEach(b => b.setAttribute('aria-pressed', b === el)); }
    if (d.view) { view = d.view; redraw(); app.querySelector(`[data-view=${view}]`).focus(); }
    if (d.house) { house = +d.house; redraw(); app.querySelector(`[data-house="${house}"]`).focus(); }
    if ('edit' in d) setup(p);
    if ('copy' in d) { const url = P.link(p, d.copy ? `widgets/${d.copy}.html` : ''), old = el.textContent; try { await navigator.clipboard.writeText(url); el.textContent = 'Copied'; } catch { prompt('Copy this link', url); } setTimeout(() => el.textContent = old, 1500); }
  };
  app.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.house) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
  document.getElementById('dayinfo').innerHTML = dayInfo(m, 0);
  const key = +m.today.start; clearInterval(start.t);
  start.t = setInterval(() => { if (+T.dayStart(new Date(), m.zone) !== key) start(p); }, 60000);
}
P.theme();
const p = P.load();
p ? start(p) : setup();
addEventListener('hashchange', () => { const q = P.load(); if (q) start(q); });
