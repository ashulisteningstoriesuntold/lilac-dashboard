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
const { what, ME } = V;

function today(m) {
  const d = m.today, now = S.GRAHAS.map(b => ({ body: b, lon: S.sidereal(b, m.now) })), n = d.num, t = X.NUM[n.day], sun = m.sky.now.Sun;
  const br = m.sky.bridged.slice(0, 2), next = m.moons[0], dt = X.HD_TYPE[m.hd.type];
  return `<section class="band lilac hero" id="today"><div class="in"><div class="say"><p class="hi">${esc(m.p.n || 'Hello')}, ${T.fmt(m.now, m.zone, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${d.text.t}</h1><div class="lv">${V.pill(d.level)}${what('level')}</div><p>${X.LEVEL_MEANS[d.level]}</p><p class="lead">${d.text.s}</p><p><b>For example:</b> ${d.text.eg}</p><p><b>Better to skip:</b> ${d.text.mind}.</p>${m.moons[0].date < d.end ? `<p><b>${next.kind === 'new' ? 'New' : 'Full'} Moon today, at ${T.time(next.date, m.zone)}.</b> ${next.level}. <button class="linky" data-go="moon">See what it means</button></p>` : ''}<p><button data-go="ask">Ask Claude about today</button></p></div><figure>${wheel(m.chart, now, d.tithi.angle)}<figcaption>Outer ring: planets now. Inner ring: your birth planets. Middle: tonight's Moon.</figcaption></figure></div></section>
  <section class="band"><div class="in"><h2>You are in your ${V.rightNow(m).map(r => r.lord).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${what('dasha')}</h2><div class="three">${V.rightNow(m).map(r => `<article class="card"><p class="meta">${r.size}, until ${r.until}</p><h3>${r.lord} stands for ${r.stands}</h3><p>${r.note}</p><p><b>What helps:</b> ${r.tip}</p></article>`).join('')}</div></div></section>
  <section class="band tint"><div class="in"><h2>Pick one, or none</h2><p>Small things that suit today. This is a menu, not a to-do list.</p><div class="menu" id="menu">${V.menu(m).map(x => `<label class="tick"><input type="checkbox" data-tick="${esc(x)}"> ${esc(x)}</label>`).join('')}</div></div></section>
  <section class="band"><div class="in three"><article><h3>Astrology today</h3>${V.astroFacts(m)}</article>
  <article><h3>Numerology today</h3><p><span class="bignum">${n.day}</span></p><p><b>${t.day}</b></p><p>${n.day} is called ${t.n.toLowerCase()}: ${t.is.charAt(0).toLowerCase() + t.is.slice(1)}</p><p><b>Better to skip:</b> ${t.mind}.</p><h3>How we got ${n.day}</h3>${V.numSums(m)}<p class="meta">Birth day and month plus this year, then add the month, then the date. Keep adding until one digit is left.</p><p><b>This month is ${V.a(n.month)}.</b> ${X.NUM[n.month].month}</p></article>
  <article><h3>Human design today</h3><p><b>${dt.day}</b></p><p>The Sun is in gate ${sun.gate}, <b>${X.GATE[sun.gate].toLowerCase()}</b>. That is the theme for everyone for about six days.${m.hd.gates.has(sun.gate) ? ' It is one of your own gates, so it should feel familiar.' : ''}</p>${br.length ? `<p>Today's sky also switches on something you do not have all the time:</p><ul class="plain">${br.map(b => `<li><b>${X.CHANNEL[[b.yours, b.sky].join()] || X.CHANNEL[[b.sky, b.yours].join()]}.</b> ${X.CHANNEL_SAY[[b.yours, b.sky].join()] || X.CHANNEL_SAY[[b.sky, b.yours].join()]}</li>`).join('')}</ul>` : ''}<h3>Next big Moon</h3><p>${V.moonIcon(next.kind === 'new' ? 0 : 180, 40)}<b>${V.daysTo(m, next.date)}: ${V.moonName(next)}.</b> ${next.level}. <button class="linky" data-go="moon">See what it means</button></p></article></div></section>`;
}
const week = m => band('week', 'What to expect this week', `<div class="days">${m.week.days.map((d, i) => { const e = m.moons.find(x => x.date >= d.start && x.date < d.end); return `<article><h3>${T.fmt(d.at, m.zone, { weekday: 'short', day: 'numeric' })}</h3>${V.pill(d.level)}<p><b>${d.text.t}</b></p><p>${i && m.week.days[i - 1].house === d.house ? `You could: ${d.text.menu[0].charAt(0).toLowerCase() + d.text.menu[0].slice(1)}.` : d.text.eg}</p>${e ? `<p><b>${e.kind === 'new' ? 'New' : 'Full'} Moon.</b> ${e.level}.</p>` : ''}<p class="meta">Number ${d.num.day}. ${X.NUM[d.num.day].day}</p></article>`; }).join('')}</div>${m.week.events.length ? `<ul class="ev">${m.week.events.map(e => V.evRow(m, e)).join('')}</ul>` : ''}`, 'tint');
function month(m) {
  const pad = (m.month.days[0].parts.wd + 6) % 7, mark = d => m.month.events.some(e => e.date >= d.start && e.date < d.end);
  return band('month', 'The month ahead', `<div class="two"><div><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(pad)}${m.month.days.map((d, i) => `<button data-day="${i}" class="${d.level}" aria-label="${T.wdm(d.at, m.zone)}, ${X.LEVEL[d.level]}">${d.parts.d}${mark(d) ? '<em></em>' : ''}</button>`).join('')}</div><p class="key"><i class="open"></i>Easy: things flow <i class="steady"></i>Normal <i class="gentle"></i>Slow: do less. A dot means something changes in the sky. Tap a day.</p><div id="dayinfo" aria-live="polite"></div></div>
  <div><p class="lead"><b>Easiest days:</b> ${V.bestDays(m, m.month)}</p><p>Good for a launch, a post you care about or a talk you have been putting off.</p><h3>Heads up</h3><ul class="plain">${V.headsUp(m, m.month).map(x => `<li>${x}</li>`).join('')}</ul></div></div>
  <h3>In the sky this month</h3><ul class="ev cols">${m.month.events.map(e => V.evRow(m, e)).join('')}</ul>
  <h3>The slow planets: what the bigger season is about</h3><div class="three">${m.slow.map(s => `<article class="card"><h3>${s.body} in ${X.SIGNS[s.sign]}</h3><p><b>${s.body} stands for ${X.PLANET[s.body]}.</b></p><p>${ME.slow?.[s.body] || s.text}</p><p>${X.DOES[s.body]} ${X.HOUSE[s.house]}. For example: ${X.HOUSE_EG[s.house]}.</p>${s.until ? `<p class="meta">Here until ${V.until(m, s.until)}${s.retro ? '. Retrograde now, which means slower and good for going back over things' : ''}.</p>` : ''}</article>`).join('')}</div>`);
}
const dayInfo = (m, i) => { const d = m.month.days[i], ev = m.month.events.filter(e => e.date >= d.start && e.date < d.end); return `<h3>${T.wdm(d.at, m.zone)}: ${d.text.t}</h3><p>${d.text.s} For example: ${d.text.eg}</p><p><b>Better to skip:</b> ${d.text.mind}.</p><p><b>Number ${d.num.day}.</b> ${X.NUM[d.num.day].day} <b>Star.</b> ${d.tara.t}</p>${ev.map(e => `<p><b>${e.title}.</b> ${e.text}</p>`).join('')}`; };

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

function periods(m) {
  const all = mahadashas(m.chart), { maha } = m.dasha, born = m.chart.at, y0 = +born, y1 = +new Date(+born + 100 * 365.25 * S.DAY);
  return band('periods', `Your mahadasha ${what('dasha')}`, `<div class="life">${all.filter(a => +a.start < y1).map(a => { const s = Math.max(+a.start, y0), e = Math.min(+a.end, y1); return `<span class="${+a.start === +maha.start ? 'on' : ''}" style="flex:${(e - s) / (y1 - y0)}" title="${a.lord}"><b>${a.lord}</b>${T.fmt(new Date(s), m.zone, { year: 'numeric' })}</span>`; }).join('')}</div>
  <p class="lead">You are in the ${maha.lord} chapter (${T.my(maha.start, m.zone)} to ${T.my(maha.end, m.zone)}). ${maha.lord} stands for ${X.PLANET[maha.lord]}. ${G.dashaReading(m.chart, maha.lord)}</p>
  <h3>The parts of your ${maha.lord} chapter</h3><ul class="ants">${antardashas(maha).map(a => { const on = a.start <= m.now && a.end > m.now; return `<li class="${a.end < m.now ? 'past' : on ? 'on' : ''}"><b>${a.lord}</b><span>${T.my(a.start, m.zone)} to ${T.my(a.end, m.zone)}</span><p>${ME.dasha?.[`${maha.lord}/${a.lord}`] || X.DASHA[a.lord]}</p></li>`; }).join('')}</ul>
  ${ME.year ? `<h3>${ME.year.title}</h3><p>${ME.year.note}</p><div class="three">${ME.year.points.map(([h, t]) => `<article class="card"><h3>${h}</h3><p>${t}</p></article>`).join('')}</div>` : ''}`, 'tint');
}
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
  <h3>${{ birth: 'Every planet in your birth chart', nav: 'What you are like inside, planet by planet', now: 'Where each planet is touching your life today' }[view]}</h3><ul class="planets">${list.map(([b, t, s]) => `<li><b>${b}</b><span>${s || V.cap(X.PLANET[b])}</span><p>${t}</p></li>`).join('')}</ul>`;
}
function vedic(m) {
  const c = m.chart, mo = c.planets.Moon, a = c.asc, su = c.planets.Sun;
  return band('chart', 'Your Vedic birth chart', `<div class="three trio"><p><b>${X.SIGNS[a.sign]} rising: how you come across</b>${ME.natal?.Rising || X.LAGNA[a.sign]}</p><p><b>${X.SIGNS[mo.sign]} Moon: how you feel</b>${ME.natal?.Moon || X.NATAL.Moon[mo.house]}</p><p><b>${X.SIGNS[su.sign]} Sun: where you shine</b>${ME.natal?.Sun || X.NATAL.Sun[su.house]}</p></div><div id="chartbody">${chartBody(m)}</div>`);
}
function numbers(m) {
  const c = m.core, y = m.today.num, yr = m.today.parts.y, N1 = X.NUM;
  const core = [[c.mulank, 'Birth number', 'How you act day to day', c.sums.mulank, 'mulank'], [c.life, 'Life path', 'What your life keeps teaching you', c.sums.life, 'life']];
  if (c.name) core.push([c.name.n, 'Name number', `How "${esc(m.p.n)}" works in the world`, c.name.sum, 'name']); if (c.soul) core.push([c.soul.n, 'Soul number', 'What you want deep down (vowels in your name)', c.soul.sum, 'soul']); if (c.outer) core.push([c.outer.n, 'Outer number', 'What people see first (consonants in your name)', c.outer.sum, 'outer']);
  const on = c.pinnacles.find(q => !q.to || yr < q.to), cyc = n => cycles(m.p, { y: n, m: 1, d: 1 }).year;
  return band('numbers', 'Your numerology', `<div class="three nums">${core.map(([n, t, s, sum, k], i) => `<article><p class="bignum">${n}</p><h3>${t}: ${N1[n].n.charAt(0).toLowerCase() + N1[n].n.slice(1)}</h3><p class="meta">${s}. Worked out as: ${sum}.</p>${core.findIndex(x => x[0] === n) < i ? `<p>The same number as your ${core.find(x => x[0] === n)[1].toLowerCase()}, so this side of you is extra strong.</p>` : `<p>${N1[n].is} ${N1[n].good}</p><p><b>Watch for:</b> ${N1[n].watch.charAt(0).toLowerCase() + N1[n].watch.slice(1)}</p>`}${ME.numbers?.[k] ? `<p><b>For you:</b> ${ME.numbers[k]}</p>` : ''}</article>`).join('')}</div>${ME.numbers?.all ? `<p class="lead">${ME.numbers.all}</p>` : ''}${c.chaldean && c.chaldean !== c.name?.n ? `<p class="meta">Some numerologists use the Chaldean system, where your name adds up to ${c.chaldean} instead.</p>` : ''}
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
    app.querySelectorAll('[data-moon]').forEach(x => x.querySelectorAll('[data-feel]').forEach(b => b.setAttribute('aria-pressed', store.get(x.dataset.moon)?.feel === +b.dataset.feel)));
  };
  start.saved = showSaved; showSaved(); mountAsk(m);
  app.onchange = e => { if (e.target.dataset.tick) store.set(dayKey, { done: [...app.querySelectorAll('[data-tick]:checked')].map(x => x.dataset.tick) }); };
  const redraw = () => document.getElementById('chartbody').innerHTML = chartBody(m);
  app.onclick = async e => {
    const el = e.target.closest('[data-go],[data-day],[data-view],[data-house],[data-copy],[data-edit],[data-feel]'); if (!el) return; const d = el.dataset;
    if (d.go) document.getElementById(d.go).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (d.day) { document.getElementById('dayinfo').innerHTML = dayInfo(m, +d.day); app.querySelectorAll('[data-day]').forEach(b => b.setAttribute('aria-pressed', b === el)); }
    if (d.view) { view = d.view; redraw(); app.querySelector(`[data-view=${view}]`).focus(); }
    if (d.house) { house = +d.house; redraw(); app.querySelector(`[data-house="${house}"]`).focus(); }
    if (d.feel) { const k = el.closest('[data-moon]').dataset.moon, v = +d.feel; store.set(k, { feel: store.get(k)?.feel === v ? null : v }); showSaved(); }
    if ('edit' in d) setup(p);
    if ('copy' in d) { const url = P.link(p, d.copy ? `widgets/${d.copy}.html` : ''), old = el.textContent; try { await navigator.clipboard.writeText(url); el.textContent = 'Copied'; } catch { prompt('Copy this link', url); } setTimeout(() => el.textContent = old, 1500); }
  };
  app.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.house) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
  document.getElementById('dayinfo').innerHTML = dayInfo(m, 0);
  const key = +m.today.start; clearInterval(start.t);
  start.t = setInterval(() => { if (+T.dayStart(new Date(), m.zone) !== key && !document.getElementById('askin')?.value) start(p); }, 60000);
}
P.theme();
store.onChange(() => start.saved?.());
store.connect();
const p = P.load();
p ? start(p) : setup();
addEventListener('hashchange', () => { const q = P.load(); if (q) start(q); });
