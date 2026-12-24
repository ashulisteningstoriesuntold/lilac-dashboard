// Pieces of page, shared by the hub and the widgets.
import * as S from './sky.js';
import * as T from './time.js';
import * as G from './guidance.js';
import * as N from './numerology.js';
import * as X from './text.js';
import { humanDesign, designToday } from './design.js';
import * as P from './profile.js';
import { moon } from './draw.js';
import personal from './personal.js';

export const ME = personal || {};
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const low = s => s.charAt(0).toLowerCase() + s.slice(1);
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export function model(p, now = new Date()) {
  const zone = P.zone(), chart = G.natal(p), hd = humanDesign(p);
  const m = { p, now, zone, chart, hd, today: G.day(chart, p, now, zone), dasha: G.dashaAt(chart, now), core: N.core(p) };
  m.week = G.span(chart, p, now, zone, 7); m.month = G.span(chart, p, now, zone, 30);
  m.slow = G.slow(chart, now); m.sky = designToday(hd, now); m.impact = G.designImpact(hd, now); m.kaal = G.rahuKaal(m.today, p.c); m.sums = N.sums(p, m.today.parts);
  const moons = G.moons(chart, hd, new Date(+m.today.start - 32 * S.DAY), new Date(+m.today.start + 370 * S.DAY));
  m.pastMoons = moons.filter(e => e.date < m.today.start).slice(-2); m.moons = moons.filter(e => e.date >= m.today.start);
  return m;
}
export const a = n => `${[8, 11].includes(n) ? 'an' : 'a'} ${n}`;
/** ==text== becomes a highlight. Text from this project only, never from a person or a tool. */
export const rich = t => t.replace(/==(.+?)==/g, '<span class="hl">$1</span>');
/** Highlights a short first sentence, to make a longer text easy to scan. */
export const lead = t => t.replace(/^[^.]{8,75}\.(?= )/, '<span class="hl">$&</span>');
export const plain = t => t.replace(/==/g, '');
export const tag = i => `<span class="tag">${X.AREAS[i]}</span>`;
export const pill = l => `<span class="pill ${l}">${X.LEVEL[l]}</span>`;
/** A small "?" that opens an explanation. */
export const what = k => `<details class="q"><summary aria-label="What is this?" title="What is this?">?</summary><p>${X.WHAT[k]}</p></details>`;
export const astroFacts = m => {
  const d = m.today, r = [
    ['Moon', `In ${X.SIGNS[d.sign]}${d.change ? `, moving into ${X.SIGNS[d.nextSign]} at ${T.time(d.change, m.zone)}` : ''}`, `Spot ${d.house} of 12, counting from your birth Moon in ${X.SIGNS[m.chart.planets.Moon.sign]}. This spot is about ${X.HOUSE[d.house]}.`, 'moon'],
    ['Star', X.NAKS[d.nak], d.tara.t, 'star'],
    ['Moon date (tithi)', d.tithiName, X.tithiText(d.tithi.n), 'tithi'],
    ['Weekday planet', d.vara[0], d.vara[1], 'vara']];
  if (m.kaal) r.push(['Rahu Kaal', `${T.time(m.kaal.from, m.zone)} to ${T.time(m.kaal.to, m.zone)}`, `Not the time to start something new. Carrying on is fine. Times are for ${esc(m.p.c[0])}.`, 'kaal']);
  return `<ul class="astro">${r.map(([a, b, c, k]) => `<li>${what(k)}<small>${a}</small><b>${b}</b><p>${c}</p></li>`).join('')}</ul>`;
};
export const numSums = m => { const s = m.sums; return `<details class="more"><summary>Show the sum</summary><dl class="sums"><div><dt>Your year</dt><dd>${s.year}</dd></div><div><dt>+ month</dt><dd>${s.month}</dd></div><div><dt>+ today</dt><dd>${s.day}</dd></div></dl></details>`; };
/** Today's three numbers side by side. */
export const numTrio = n => `<div class="trio3">${[['Day', n.day], ['Month', n.month], ['Year', n.year]].map(([t, v]) => `<span><small>${t}</small><b>${v}</b></span>`).join('')}</div>`;

/** The three planets running now: what each stands for, what it means here, and until when. */
export function rightNow(m) {
  const { maha, antar, praty } = m.dasha, key = [maha.lord, antar.lord, praty.lord];
  const row = (d, size, i) => ({ lord: d.lord, size, until: `${T.dm(d.end, m.zone)} ${T.fmt(d.end, m.zone, { year: 'numeric' })}`, stands: X.PLANET[d.lord], note: ME.dasha?.[key.slice(0, i + 1).join('/')] || X.DASHA[d.lord], tip: X.DASHA_DO[d.lord] });
  return [row(maha, 'The big chapter', 0), row(antar, 'This year', 1), row(praty, 'These weeks', 2)];
}
/** Four cards, one for each area of life. `body` returns the inside of a card. */
export const areas = body => `<div class="areas">${X.AREAS.map((a, i) => `<article class="card"><h3>${a}</h3>${body(i)}</article>`).join('')}</div>`;
/** Today for one area: what is good, what to skip, and one optional small thing. */
export function dayArea(m, i) {
  const d = m.today, [good, skip] = X.MOON_AREA[d.house][i], n = X.NUM_AREA[d.num.day], own = ME.menu?.[i], opt = own && own[d.parts.d % own.length];
  return `<p><span class="hl">Do</span><br>${good}.</p><p><b>Don't</b><br>${cap(skip)}.</p>${n[0] === i ? `<p class="num"><b>Your number ${d.num.day} day adds:</b> ${n[1]}. Don't ${n[2]}.</p>` : ''}${opt ? `<label class="tick"><input type="checkbox" data-tick="${esc(opt)}"> ${esc(opt)}</label>` : ''}`;
}
/** The two best days of the week for one area: the Moon's spot first, then how easy the day is. */
export function bestFor(m, i) {
  const rank = d => { const k = X.AREA_BEST[i].indexOf(d.house); return (k < 0 ? 9 : k) - d.score / 2; };
  const top = [...m.week.days].sort((a, b) => rank(a) - rank(b) || a.at - b.at)[0];
  return { days: m.week.days.filter(d => d.house === top.house).map(d => T.fmt(d.at, m.zone, { weekday: 'short' })).join(' and '), say: X.MOON_AREA[top.house][i][0] };
}
export const nextEvent = m => m.month.events.find(e => e.date > m.now && (e.big || e.kind !== 'move'));
export const evRow = (m, e) => `<li class="${e.big ? 'big' : ''}"><time>${T.wdm(e.date, m.zone)}</time><div><b>${e.title}</b> ${tag(e.area)}<p>${e.text}</p></div></li>`;
export function headsUp(m, s) {
  const out = s.tender.map(t => { const a = T.dm(t.from, m.zone), b = T.dm(t.to, m.zone); return { title: `${a === b ? a : `${a} to ${b}`}: keep it light`, why: 'Your most tiring Moon days of the month. Overthinking is likely.', good: 'rest, easy work, early nights', skip: 'launches, big talks, big purchases' }; });
  const g = s.days.filter(d => d.level === 'gentle' && d.house !== 8).map(d => T.dm(d.at, m.zone));
  if (g.length) out.push({ title: `${g.join(', ')}: rest days`, why: 'Things take more effort than usual.', good: 'finishing small jobs', skip: 'a launch or a hard conversation' });
  const y = s.days.find((d, i) => i && d.num.year !== s.days[i - 1].num.year);
  if (y) out.push({ title: `${T.dm(y.at, m.zone)}: your year number becomes ${y.num.year}`, why: ME.years?.[y.parts.y] || X.NUM[y.num.year].year });
  return out;
}
/** A month you can tap. Used by the hub and the month widget. */
export const calendar = m => {
  const pad = (m.month.days[0].parts.wd + 6) % 7, mark = d => m.month.events.some(e => e.date >= d.start && e.date < d.end);
  return `<div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(pad)}${m.month.days.map((d, i) => `<button data-day="${i}" class="${d.level}" aria-label="${T.wdm(d.at, m.zone)}, ${X.LEVEL[d.level]}">${d.parts.d}${mark(d) ? '<em></em>' : ''}</button>`).join('')}</div>`;
};
export const levelKey = `<p class="key"><i class="open"></i>Push <i class="steady"></i>Regular <i class="gentle"></i>Rest</p>`;
export const dayEvents = (m, d) => m.month.events.filter(e => e.date >= d.start && e.date < d.end);
/** One tapped day, short. */
export const dayInfo = (m, i) => { const d = m.month.days[i]; return `<h3>${T.wdm(d.at, m.zone)}</h3><p>${pill(d.level)} <b>${d.text.t}</b></p><p><b>For example:</b> ${d.text.eg}</p><p><b>Number ${d.num.day}.</b> ${X.NUM[d.num.day].day}</p>${dayEvents(m, d).map(e => `<p><span class="hl">${e.title}</span> ${e.text}</p>`).join('')}`; };
export function pickDay(root, m, i) { root.querySelector('.dayinfo').innerHTML = dayInfo(m, i); root.querySelectorAll('[data-day]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.day === i)); }

/** What the sky switches on in this design now, in plain words. */
export function designNow(m, max = 3) {
  const list = m.impact.filter(b => b.centres.length || !b.long).slice(0, max);
  return list.map(b => { const k = [b.yours, b.sky], id = X.CHANNEL[k.join()] ? k.join() : [...k].reverse().join(); return `<li><span class="hl">${b.centres.length ? `${b.centres.join(' and ')} switched on` : `${X.CHANNEL[id]} is active`}</span><p>${b.centres.length ? b.centres.map(c => X.HD_TEMP[c]).join(' ') : X.CHANNEL_SAY[id]}</p><p class="meta">${b.long ? 'For the next couple of months' : `Until about ${T.wdm(b.until, m.zone)}`}. Your gate ${b.yours} meets gate ${b.sky}.</p></li>`; }).join('');
}
export const bestDays = (m, s) => s.best.length ? s.best.map(d => T.fmt(d.at, m.zone, { weekday: 'short', day: 'numeric', ...(s.days.length > 7 ? { month: 'short' } : {}) })).join(', ') : 'No day stands out, so any day is fine';
export function weekSummary(m) {
  return m.week.runs.map(x => { const a = x.days[0], b = x.days.at(-1), w = d => T.fmt(d.at, m.zone, { weekday: 'short' }); return { when: a === b ? w(a) : `${w(a)} to ${w(b)}`, d: a }; });
}
export const until = (m, d) => T.dm(d, m.zone) + ' ' + T.fmt(d, m.zone, { year: 'numeric' });

export const moonName = e => `${e.eclipse ? 'Eclipse, ' : ''}${e.kind === 'new' ? 'New Moon' : 'Full Moon'} in ${X.SIGNS[e.sign]}`;
export const moonIcon = (angle, size = 52) => `<svg class="mi" viewBox="0 0 60 60" style="width:${size}px" aria-hidden="true">${moon(30, 30, 27, angle)}</svg>`;
export function daysTo(m, date) { const n = Math.round((T.dayStart(date, m.zone) - m.today.start) / S.DAY); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? `${-n} days ago` : `In ${n} days`; }
export const moonKey = e => `moon-${e.date.toISOString().slice(0, 10)}`;
/** What one new or full Moon means for this chart. */
export function moonRead(m, e) {
  const near = e.near.slice(0, 2).map(x => `<p><b>${x.opposite ? 'Opposite' : 'Close to'} your birth ${x.name === 'Rising' ? 'rising sign' : x.name}.</b> ${X.MOON_HIT[x.name]}</p>`).join('');
  return `<p>${tag(X.areaOf(e.house))} ${e.kind === 'new' ? `${e.text.fresh} For example: ${X.HOUSE_EG[e.house]}.` : `It lights up the area of ${X.HOUSE[e.house]}. ${e.text.full}`}</p>${near || '<p>It is not close to any of your birth planets, so you may barely notice it.</p>'}${ME.moon?.[e.date.toISOString().slice(0, 10)] ? `<p>${ME.moon[e.date.toISOString().slice(0, 10)]}</p>` : ''}${e.gate ? `<p>In human design it lights up your gate ${e.gate} (${X.GATE[e.gate].toLowerCase()}).</p>` : ''}<p><span class="hl">You could</span> ${e.kind === 'new' ? `${e.text.do.charAt(0).toLowerCase() + e.text.do.slice(1)}.` : 'finish or share one thing, then plan an easy evening. Sleep may be lighter.'}</p>`;
}
