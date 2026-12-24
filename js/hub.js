import * as S from './sky.js';
import * as T from './time.js';
import * as X from './text.js';
import * as G from './guidance.js';
import * as V from './views.js';
import * as P from './profile.js';
import { antardashas, mahadashas, LORDS } from './chart.js';
import { wheel, north, bodygraph } from './draw.js';
import { WIDGETS, widgetHTML } from './widgets.js';
import { cycles } from './numerology.js';
import { gateAt } from './design.js';
import * as store from './store.js';
import { askHTML, mountAsk } from './ask.js';

const app = document.getElementById('app'), { esc } = V;
const SECTIONS = [['today', 'Today'], ['week', 'Week'], ['month', 'Month'], ['moon', 'Moon'], ['ask', 'Ask Claude'], ['periods', 'Mahadasha'], ['chart', 'Vedic chart'], ['numbers', 'Numerology'], ['design', 'Human design'], ['widgets', 'Widgets']];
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
const { what, ME, low } = V;

function today(m) {
  const d = m.today, now = S.GRAHAS.map(b => ({ body: b, lon: S.sidereal(b, m.now) })), n = d.num, t = X.NUM[n.day], sun = m.sky.now.Sun, next = m.moons[0], on = V.designNow(m);
  return `<section class="band lilac hero" id="today"><div class="in"><div class="say"><p class="hi">${esc(m.p.n || 'Hello')}, ${T.fmt(m.now, m.zone, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${d.text.t}</h1><div class="lv">${V.pill(d.level)}${what('level')}</div><p>${X.LEVEL_MEANS[d.level]}</p><p class="lead">${d.text.s}</p><p><b>For example:</b> ${d.text.eg}</p>${next.date < d.end ? `<p><span class="hl">${next.kind === 'new' ? 'New' : 'Full'} Moon today, at ${T.time(next.date, m.zone)}</span> ${next.level}. <button class="linky" data-go="moon">See what it means</button></p>` : ''}<p><button data-go="ask">Ask Claude about today</button></p></div><figure>${wheel(m.chart, now, d.tithi.angle)}<figcaption>Outer ring: planets now. Inner ring: your birth planets. Middle: tonight's Moon.</figcaption></figure></div></section>
  <section class="band" id="menu"><div class="in"><h2>Today, by area</h2><p>The tick boxes are optional. Pick one, or none.</p>${V.areas(i => V.dayArea(m, i))}</div></section>
  <section class="band tint"><div class="in"><h2>You are in your ${V.rightNow(m).map(r => r.lord).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${what('dasha')}</h2><div class="three">${V.rightNow(m).map(r => `<article class="card"><p class="meta">${r.size}, until ${r.until}</p><h3>${r.lord}: ${r.stands}</h3><p>${V.rich(r.note)}</p><p><b>What helps:</b> ${r.tip}</p></article>`).join('')}</div></div></section>
  <section class="band"><div class="in three"><article><h3>Astrology today</h3>${V.astroFacts(m)}</article>
  <article><h3>Numerology today</h3><p><span class="bignum">${n.day}</span></p><p><span class="hl">${t.day}</span></p><p>${n.day} is called ${t.n.toLowerCase()}: ${low(t.is)}</p><p><b>Better to skip:</b> ${t.mind}.</p>${V.numTrio(n)}<p><b>This month is ${V.a(n.month)}.</b> ${X.NUM[n.month].month}</p>${V.numSums(m)}</article>
  <article><h3>Human design today</h3><p>${X.HD_TYPE[m.hd.type].day}</p>${on ? `<p><b>The sky is adding something to you:</b></p><ul class="plain">${on}</ul>` : ''}<p>The Sun is in gate ${sun.gate}, <b>${low(X.GATE[sun.gate])}</b>. That is the theme for everyone for about six days.${m.hd.gates.has(sun.gate) ? ' It is one of your own gates, so it should feel familiar.' : ''}</p></article></div></section>`;
}
const week = m => band('week', 'What to expect this week', `<div class="days">${m.week.days.map((d, i) => { const e = m.moons.find(x => x.date >= d.start && x.date < d.end), g = gateAt(S.tropical('Sun', d.at)).gate, again = i && m.week.days[i - 1].house === d.house; return `<article><h3>${T.fmt(d.at, m.zone, { weekday: 'short', day: 'numeric' })}</h3>${V.pill(d.level)}<p class="dn"><b class="bignum">${d.num.day}</b>${low(X.NUM[d.num.day].n.replace('The ', ''))} day</p><p class="meta">Sky</p><p>Moon in ${X.SIGNS[d.sign]}${V.dayEvents(m, d).map(x => `<br><span class="hl">${x.title}</span>`).join('')}${e ? `<br>${e.level}` : ''}</p><p class="meta">Human design</p><p>Gate ${g}, ${low(X.GATE[g])}</p><p class="meta">What it means</p><p><b>${d.text.t}.</b> ${again ? X.NUM_EG[d.num.day] : d.text.eg}</p></article>`; }).join('')}</div>`, 'tint');
function month(m) {
  return band('month', 'The month ahead', `<div class="two"><div>${V.calendar(m)}${V.levelKey}<p class="meta">How much effort a day takes. <b>Push:</b> start, launch, ask. <b>Regular:</b> normal routine. <b>Rest:</b> do what you must. A dot means something changes in the sky. ${what('level')}</p><div class="dayinfo" aria-live="polite"></div></div>
  <div><p class="lead"><span class="hl">Your push days</span> ${V.bestDays(m, m.month)}</p><p>Good for a launch, a post you care about or a talk you have been putting off.</p><h3>Heads up</h3><ul class="plain">${V.headsUp(m, m.month).map(x => `<li><span class="hl">${x.title}</span><p>${x.why}</p>${x.good ? `<p><b>Good for:</b> ${x.good}.<br><b>Skip:</b> ${x.skip}.</p>` : ''}</li>`).join('')}</ul></div></div>
  <h3>This month, by area</h3>${V.areas(i => { const ev = m.month.events.filter(e => e.area === i); const sl = m.slow.filter(s => X.areaOf(s.house) === i).map(s => `<p><b class="meta">Until ${T.my(s.until || m.now, m.zone)}</b><br><b>${s.body} is here.</b> ${X.PULL[s.body]}</p>`).join(''); return ev.length || sl ? sl + ev.map(e => `<p><b class="meta">${T.wdm(e.date, m.zone)}</b><br><span class="hl">${e.title}</span><br>${e.short || e.text}</p>`).join('') : '<p>Nothing new in the sky here. Carry on as you are.</p>'; })}
  <h3>The bigger season</h3><p class="meta">Slow planets stay for a long time, so these themes last longer than a month.</p><div class="three">${m.slow.map(s => `<article class="card"><p>${V.tag(X.areaOf(s.house))}</p><h3>${s.body}: ${X.PLANET[s.body]}</h3><p>${V.rich(ME.slow?.[s.body] || s.text)}</p><p><b>Where:</b> ${low(X.DOES[s.body])} ${X.HOUSE[s.house]}.</p><p><b>For example:</b> ${X.HOUSE_EG[s.house]}.</p>${s.until ? `<p class="meta">In ${X.SIGNS[s.sign]} until ${V.until(m, s.until)}${s.retro ? '. Retrograde now, which means slower and good for going back over things' : ''}.</p>` : ''}</article>`).join('')}</div>`);
}

const when = (m, e) => `${T.wdm(e.date, m.zone)}, ${T.time(e.date, m.zone)}`;
const feel = e => { const v = store.get(V.moonKey(e))?.feel; return `<div class="feel" data-moon="${V.moonKey(e)}"><span>How did it feel? Optional.</span>${X.FEEL.map((f, i) => `<button data-feel="${i}" aria-pressed="${v === i}">${f}</button>`).join('')}</div>`; };
function moonBand(m) {
  const i = G.phaseIndex(m.today.tithi.angle), lit = Math.round((1 - Math.cos(m.today.tithi.angle * Math.PI / 180)) * 50), [a, b, ...rest] = m.moons;
  const card = e => `<article class="card"><div class="mh">${V.moonIcon(e.kind === 'new' ? 0 : 180)}<div><p class="meta">${V.daysTo(m, e.date)}, ${when(m, e)}</p><h3>${V.moonName(e)}</h3></div></div><p><span class="pill ${e.level.startsWith('Strong') ? 'open' : 'steady'}">${e.level}</span></p>${V.moonRead(m, e)}${e.date < m.today.end ? feel(e) : ''}</article>`;
  const row = (e, past) => `<li><details><summary>${V.moonIcon(e.kind === 'new' ? 0 : 180, 26)}<span>${T.dm(e.date, m.zone)} ${T.fmt(e.date, m.zone, { year: 'numeric' })}</span><b>${V.moonName(e)}</b><em>${e.level}</em></summary><div>${V.moonRead(m, e)}</div></details>${past ? feel(e) : ''}</li>`;
  return band('moon', `New and full Moons ${what('moons')}`, `<div class="mh now">${V.moonIcon(m.today.tithi.angle, 88)}<div><h3>Today: ${X.PHASES[i]}, ${lit}% lit</h3><p>${X.PHASE_SAY[i]}</p></div></div>
  <div class="two">${card(a)}${card(b)}</div><div class="two"><div><h3>The next twelve months</h3><p class="meta">Tap one to see what it means for you.</p><ul class="moons">${rest.slice(0, 7).map(e => row(e)).join('')}</ul><details class="more"><summary>Show the rest of the year</summary><ul class="moons">${rest.slice(7).map(e => row(e)).join('')}</ul></details></div>
  <div><h3>The last two</h3><p class="meta">Tap how they felt. After a few months Claude can tell you which kind of Moon affects you.</p><ul class="moons">${m.pastMoons.map(e => row(e, true)).join('')}</ul></div></div>`, 'deep');
}
const ask = () => band('ask', 'Ask Claude', askHTML(), 'lilac');

let maha = null; // start time of the mahadasha being read
const span = (m, a, b) => `${T.my(a, m.zone)} to ${T.my(b, m.zone)}`;
const lords = (l, extra = '') => `<ul class="plain">${X.AREAS.map((a, i) => `<li><b>${a}:</b> ${X.DASHA_AREA[l][i]}</li>`).join('')}</ul>${extra}`;
function periodBody(m) {
  const all = mahadashas(m.chart), y0 = +m.chart.at, y1 = y0 + 100 * 365.25 * S.DAY, cur = m.dasha.maha, sel = all.find(a => +a.start === (maha ?? +cur.start)), age = d => Math.floor((d - y0) / (365.25 * S.DAY)), from = new Date(Math.max(+sel.start, y0));
  const parts = antardashas(sel).filter(a => a.end > m.chart.at), state = a => a.end < m.now ? 'past' : a.start <= m.now ? 'on' : '';
  return `<div class="life">${all.filter(a => +a.start < y1).map(a => { const s = Math.max(+a.start, y0), e = Math.min(+a.end, y1); return `<button data-maha="${+a.start}" aria-pressed="${a === sel}" class="${+a.start === +cur.start ? 'on' : ''}" style="flex:${(e - s) / (y1 - y0)}"><b>${a.lord}</b>${T.fmt(new Date(s), m.zone, { year: 'numeric' })}</button>`; }).join('')}</div><p class="meta">Tap any chapter to read it. Gold is where you are now.</p>
  <h3 class="xl">${sel.lord}, ${span(m, from, sel.end)}</h3><p class="meta">Age ${age(from)} to ${age(sel.end)}</p><p class="lead">${sel.lord} stands for ${X.PLANET[sel.lord]}.</p>${ME.dasha?.[sel.lord] ? `<p>${V.rich(ME.dasha[sel.lord])}</p>` : ''}<p>${G.dashaReading(m.chart, sel.lord)}</p>
  ${V.areas(i => `<p>${X.DASHA_AREA[sel.lord][i]}</p>`)}
  <h3>The parts of this chapter</h3><p class="meta">Tap one to see it by area.</p><ul class="ants">${parts.map(a => `<li class="${state(a)}"><details><summary><b>${a.lord}</b><span>${span(m, a.start, a.end)}</span></summary>${lords(a.lord, `<p class="meta">Shorter themes inside it: ${antardashas(a).map(q => `${q.lord} from ${T.my(q.start, m.zone)}`).join(', ')}.</p>`)}</details><p>${V.rich(ME.dasha?.[`${sel.lord}/${a.lord}`] || X.DASHA[a.lord])}</p></li>`).join('')}</ul>`;
}
const periods = m => band('periods', `Your mahadasha ${what('dasha')}`, `<div id="periodbody">${periodBody(m)}</div>${ME.year ? `<h3>${ME.year.title}</h3><p>${ME.year.note}</p>${V.areas(i => ME.year.areas[i].map(([h, t]) => `<p><span class="hl">${h}</span><br>${t}</p>`).join(''))}` : ''}`, 'tint');
let view = 'birth', house = 10;
function chartBody(m) {
  const c = m.chart, P9 = S.GRAHAS.map(b => c.planets[b]), all = Object.values(c.planets);
  const first = view === 'nav' ? c.asc.nav : c.asc.sign;
  const nowAt = b => S.signOf(S.sidereal(b, m.now));
  const bodies = view === 'nav' ? P9.map(q => ({ name: q.name, sign: q.nav })) : view === 'now' ? S.GRAHAS.map(b => ({ name: b, sign: nowAt(b), retro: !['Sun', 'Moon', 'Rahu', 'Ketu'].includes(b) && S.speed(b, m.now) < 0 })) : all;
  const sign = (first + house - 1) % 12, inH = bodies.filter(b => b.sign === sign), lord = LORDS[sign];
  const say = { birth: b => ME.natal?.[b.name] || X.NATAL[b.name]?.[house] || 'A slow planet shared by everyone born around your time.', nav: b => ME.nav?.[b.name] || `Your ${X.PLANET[b.name]}. ${X.NAV_HOUSE[house]}`, now: b => `${X.DOES[b.name] || X.NOW_EXTRA[b.name]} ${X.HOUSE[house]}.` }[view];
  const list = view === 'nav' ? P9.map(q => [q.name, ME.nav?.[q.name] || `Your ${X.PLANET[q.name]}. ${X.NAV_HOUSE[S.houseFrom(q.nav, first)]}`]) : view === 'now' ? S.GRAHAS.map(b => { const h = S.houseFrom(nowAt(b), first); return [b, `${X.DOES[b] || X.NOW_EXTRA[b]} ${X.HOUSE[h]}.`]; }) : P9.map(q => [q.name, `${ME.natal?.[q.name] || X.NATAL[q.name][q.house]}`, `${X.SIGNS[q.sign]} ${Math.floor(q.deg)}°${String(Math.floor(q.deg % 1 * 60)).padStart(2, '0')}′, ${G.ord(q.house)} house, ${X.NAKS[q.nak]} ${q.pada}${q.dignity ? `, <mark>${q.dignity}</mark>` : ''}${q.retro ? ', retrograde' : ''}`]);
  return `<div class="tabs" role="group" aria-label="Chart">${[['birth', 'Birth chart (D1)'], ['nav', 'Inner chart (Navamsa, D9)'], ['now', 'The sky today']].map(([k, l]) => `<button data-view="${k}" aria-pressed="${view === k}">${l}</button>`).join('')}</div>
  <p class="lead">${X.WHAT[{ birth: 'd1', nav: 'nav', now: 'now' }[view]]}</p>
  <div class="two"><div>${north(first, bodies, house)}<p class="meta">Tap a box to read it. The small number is the zodiac sign, 1 for Aries to 12 for Pisces.</p></div>
  <div class="card"><h3>Box ${house}: ${X.HOUSE[house]}</h3><p>For example: ${X.HOUSE_EG[house]}.</p>${inH.map(b => `<p><b>${b.name}.</b> ${say(b)}</p>`).join('') || `<p>No planet here, which is normal. It means this area ${view === 'now' ? 'is quiet right now' : 'runs in the background'}.${view === 'birth' ? ` Its planet, ${lord}, sits in the area of ${X.HOUSE[c.planets[lord].house]}, so look there too.` : ''}</p>`}</div></div>
  <h3>${{ birth: 'Every planet in your birth chart', nav: 'What you are like inside, planet by planet', now: 'Where each planet is touching your life today' }[view]}</h3><ul class="planets">${list.map(([b, t, s]) => `<li><b>${b}</b><span>${s || V.cap(X.PLANET[b])}</span><p>${V.lead(t)}</p></li>`).join('')}</ul>`;
}
function vedic(m) {
  const c = m.chart, mo = c.planets.Moon, a = c.asc, su = c.planets.Sun;
  return band('chart', 'Your Vedic birth chart', `<div class="three trio"><p><b>${X.SIGNS[a.sign]} rising: how you come across</b>${ME.natal?.Rising || X.LAGNA[a.sign]}</p><p><b>${X.SIGNS[mo.sign]} Moon: how you feel</b>${ME.natal?.Moon || X.NATAL.Moon[mo.house]}</p><p><b>${X.SIGNS[su.sign]} Sun: where you shine</b>${ME.natal?.Sun || X.NATAL.Sun[su.house]}</p></div><div id="chartbody">${chartBody(m)}</div>`);
}
function numbers(m) {
  const c = m.core, y = m.today.num, yr = m.today.parts.y, N1 = X.NUM;
  const core = [[c.mulank, 'Birth number (Mulank)', 'How you act day to day', c.sums.mulank, 'mulank'], [c.life, 'Destiny number (Bhagyank)', 'What life keeps asking of you', c.sums.life, 'life']];
  if (c.name) core.push([c.name.n, 'Name number (Namank)', `How "${esc(m.p.n)}" lands with people`, `${c.name.letters}. ${c.name.sum}`, 'name']);
  const on = c.pinnacles.find(q => !q.to || yr < q.to), cyc = n => cycles(m.p, { y: n, m: 1, d: 1 }).year;
  return band('numbers', 'Your numerology', `<div class="three nums">${core.map(([n, t, s, sum, k], i) => `<article><p class="bignum">${n}</p><h3>${t}: ${low(N1[n].n)}</h3><p class="meta">${s}. Ruled by ${X.RULER[n]} (${X.HINDI[X.RULER[n]]}). ${V.cap(sum)}. ${k === 'name' ? what('name') : ''}</p>${core.findIndex(x => x[0] === n) < i ? `<p>The same number as your ${core.find(x => x[0] === n)[1].toLowerCase()}, so this side of you is extra strong.</p>` : `<p>${N1[n].is} ${N1[n].good}</p><p><b>Watch for:</b> ${N1[n].watch.charAt(0).toLowerCase() + N1[n].watch.slice(1)}</p>`}${ME.numbers?.[k] ? `<p><b>For you:</b> ${V.rich(ME.numbers[k])}</p>` : ''}</article>`).join('')}</div>${ME.numbers?.all ? `<p class="lead">${V.rich(ME.numbers.all)}</p>` : ''}
  <div class="two"><div><h3>Your years</h3><p class="meta">Birth day and month plus the year. ${yr}: ${m.sums.year}.</p><ul class="plain">${Array.from({ length: 6 }, (_, i) => yr + i).map(n => `<li class="${n === yr ? 'on' : ''}"><b>${n} is ${V.a(cyc(n))}.</b> ${ME.years?.[n] || N1[cyc(n)].year}</li>`).join('')}</ul></div>
  <div><h3>Your long chapters ${what('pinnacle')}</h3><ul class="plain">${c.pinnacles.map(q => `<li class="${q === on ? 'on' : ''}"><b>${q.to ? `${q.from} to ${q.to}` : `From ${q.from}`} is ${V.a(q.n)}.</b> ${N1[q.n].core} ${N1[q.n].good}</li>`).join('')}</ul></div></div>
  <div class="two"><div><h3>Your Lo Shu grid</h3><p>${X.WHAT.grid}</p><div class="loshu">${[4, 9, 2, 3, 5, 7, 8, 1, 6].map(n => `<div class="${c.grid[n] ? 'has' : ''}"><b>${c.grid[n] ? String(n).repeat(c.grid[n]) : n}</b><small>${X.GRID[n][0]}</small></div>`).join('')}</div><ul class="plain">${X.GRID_ROWS.map(([r, t, s], i) => { const k = r.filter(n => c.grid[n]).length; return `<li><b>${['Top', 'Middle', 'Bottom'][i]} row, ${t.toLowerCase()}: ${k} of 3.</b> ${V.cap(s)}. ${['You learn this by practice.', 'You use this when you need it.', 'This comes fairly easily.', 'This is a full row, so a real strength.'][k]}</li>`; }).join('')}</ul></div>
  <div><h3>What you have</h3><ul class="plain">${X.GRID.map((g, n) => g && c.grid[n] ? `<li><b>${n}${c.grid[n] > 1 ? `, ${c.grid[n]} times` : ''}: ${g[0].toLowerCase()}.</b> ${g[1]}${c.grid[n] > 1 ? ' It shows up more than once, so it is strong in you and can be too much at times.' : ''}</li>` : '').join('')}</ul><h3>What is empty, and what helps</h3><ul class="plain">${X.GRID.map((g, n) => g && !c.grid[n] ? `<li><b>${n}: ${g[0].toLowerCase()}.</b> ${g[2]}</li>` : '').join('')}</ul></div></div>`, 'tint');
}
function design(m) {
  const h = m.hd, t = X.HD_TYPE[h.type], [a, b] = h.profile.split('/').map(Number), val = v => X.HD_VAL[v] || '';
  const facts = [['Environment', h.environment], ['Digestion', h.digestion], ['Strongest sense', h.sense], ['Motivation', h.motivation], ['Perspective', h.perspective], ['Definition', h.definition], ['Cross', h.cross]];
  const centres = on => Object.entries(X.HD_CENTRE).filter(([k]) => h.defined.has(k) === on).map(([k, v]) => `<li><b>${k}: ${v[0].toLowerCase()}.</b> ${v[on ? 1 : 2]}</li>`).join('');
  return band('design', 'Your human design', `<div class="two hd"><div>${bodygraph(h)}<p class="key"><i class="per"></i>You know this about yourself <i class="des"></i>Others see it first <i class="both"></i>Both</p></div><div><h3 class="xl">${h.type}</h3><p class="lead">${t.t}</p><h3>How to use it: ${t.st.charAt(0).toLowerCase() + t.st.slice(1)}</h3><ol>${t.how.map(x => `<li>${x}</li>`).join('')}</ol><p><b>For example:</b> ${ME.hd?.type || t.eg}</p>
  <h3>How you make good decisions: ${h.authority.toLowerCase()}</h3><p>${X.HD_AUTH[h.authority]}</p><p><b>Right path feels like:</b> ${t.sig.toLowerCase()}. <b>Wrong path feels like:</b> ${t.not.toLowerCase()}. Treat ${t.not.toLowerCase()} as a sign to change something, not as a fault in you.</p></div></div>
  <div class="two"><div><h3>Your ${h.profile} profile: how you learn</h3><ul class="plain">${[a, b].map(n => `<li><b>${n}, the ${X.HD_LINE[n][0].toLowerCase()}.</b> ${X.HD_LINE[n][1]}</li>`).join('')}</ul>${ME.hd?.profile ? `<p>${ME.hd.profile}</p>` : ''}</div>
  <div><h3>What suits you</h3><ul class="plain">${facts.map(([k, v]) => `<li><b>${k}: ${v}.</b> ${(k === 'Cross' && ME.hd?.cross) || val(v) || X.HD_FACT[k]}</li>`).join('')}</ul></div></div>
  <div class="two"><div><h3>Steady in you (coloured centres)</h3><ul class="plain">${centres(true)}</ul></div><div><h3>Changes with people around you (white centres)</h3><ul class="plain">${centres(false)}</ul>
  <h3>Your talents (channels)</h3><p class="meta">A channel joins two centres. It is something you can count on.</p><ul class="plain">${h.channels.map(c => `<li><b>${X.CHANNEL[c.join()]} (${c.join(' and ')}).</b> ${X.CHANNEL_SAY[c.join()]}</li>`).join('')}</ul></div></div>
  <details class="more"><summary>All your gates, one word each</summary><p class="gates">${[...h.gates].sort((x, y) => x - y).map(g => `<span><b>${g}</b> ${X.GATE[g]}</span>`).join('')}</p></details>`);
}
const widgets = m => band('widgets', 'Widgets for Notion', `<p>In Notion type /embed, paste a link and choose Embed. Your birth details are inside these links, so share them only with people you trust.</p><div class="wg">${WIDGETS.map(([id, t]) => `<div><div class="widget"><div class="wmain">${widgetHTML(id, m)}</div></div><button data-copy="${id}">Copy link: ${t}</button></div>`).join('')}</div><p><button data-copy="">Copy link to this hub</button> <button data-edit>Change birth details</button></p><p class="meta">Astrology, numerology and human design are for reflection. They do not replace medical, legal or financial advice. Vedic chart: Lahiri ayanamsa, whole sign houses, mean node.</p>`, 'tint');

function start(p) {
  const m = V.model(p);
  app.innerHTML = `<nav class="nav" aria-label="Sections">${SECTIONS.map(([id, t]) => `<button data-go="${id}">${t}</button>`).join('')}</nav>` + today(m) + week(m) + month(m) + moonBand(m) + ask() + periods(m) + vedic(m) + numbers(m) + design(m) + widgets(m);
  const dayKey = `day-${m.today.parts.y}-${String(m.today.parts.m).padStart(2, '0')}-${String(m.today.parts.d).padStart(2, '0')}`;
  const showSaved = () => {
    const done = store.get(dayKey)?.done || [];
    app.querySelectorAll('[data-tick]').forEach(x => x.checked = done.includes(x.dataset.tick));
    app.querySelectorAll('[data-moon]').forEach(x => x.querySelectorAll('[data-feel],[data-maha]').forEach(b => b.setAttribute('aria-pressed', store.get(x.dataset.moon)?.feel === +b.dataset.feel)));
  };
  start.saved = showSaved; showSaved(); mountAsk(m);
  app.onchange = e => { if (e.target.dataset.tick) store.set(dayKey, { done: [...app.querySelectorAll('[data-tick]:checked')].map(x => x.dataset.tick) }); };
  const redrawPeriods = () => document.getElementById('periodbody').innerHTML = periodBody(m);
  const redraw = () => document.getElementById('chartbody').innerHTML = chartBody(m);
  app.onclick = async e => {
    const el = e.target.closest('[data-go],[data-day],[data-view],[data-house],[data-copy],[data-edit],[data-feel],[data-maha]'); if (!el) return; const d = el.dataset;
    if (d.go) document.getElementById(d.go).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (d.day) V.pickDay(el.closest('.wmain') || document.getElementById('month'), m, +d.day);
    if (d.maha) { maha = +d.maha; redrawPeriods(); app.querySelector(`[data-maha="${maha}"]`).focus(); }
    if (d.view) { view = d.view; redraw(); app.querySelector(`[data-view=${view}]`).focus(); }
    if (d.house) { house = +d.house; redraw(); app.querySelector(`[data-house="${house}"]`).focus(); }
    if (d.feel) { const k = el.closest('[data-moon]').dataset.moon, v = +d.feel; store.set(k, { feel: store.get(k)?.feel === v ? null : v }); showSaved(); }
    if ('edit' in d) setup(p);
    if ('copy' in d) { const url = P.link(p, d.copy ? `widgets/${d.copy}.html` : ''), old = el.textContent; try { await navigator.clipboard.writeText(url); el.textContent = 'Copied'; } catch { prompt('Copy this link', url); } setTimeout(() => el.textContent = old, 1500); }
  };
  app.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.house) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
  V.pickDay(document.getElementById('month'), m, 0);
  const key = +m.today.start; clearInterval(start.t);
  start.t = setInterval(() => { if (+T.dayStart(new Date(), m.zone) !== key && !document.getElementById('askin')?.value) start(p); }, 60000);
}
P.theme();
store.onChange(() => start.saved?.());
store.connect();
const p = P.load();
p ? start(p) : setup();
addEventListener('hashchange', () => { const q = P.load(); if (q) start(q); });
