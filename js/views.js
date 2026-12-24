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
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export function model(p, now = new Date()) {
  const zone = P.zone(), chart = G.natal(p), hd = humanDesign(p);
  const m = { p, now, zone, chart, hd, today: G.day(chart, p, now, zone), dasha: G.dashaAt(chart, now), core: N.core(p) };
  m.week = G.span(chart, p, now, zone, 7); m.month = G.span(chart, p, now, zone, 30);
  m.slow = G.slow(chart, now); m.sky = designToday(hd, now); m.kaal = G.rahuKaal(m.today, p.c); m.sums = N.sums(p, m.today.parts);
  const moons = G.moons(chart, hd, new Date(+m.today.start - 32 * S.DAY), new Date(+m.today.start + 370 * S.DAY));
  m.pastMoons = moons.filter(e => e.date < m.today.start).slice(-2); m.moons = moons.filter(e => e.date >= m.today.start);
  return m;
}
export const a = n => `${[8, 11].includes(n) ? 'an' : 'a'} ${n}`;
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
export const numSums = m => { const n = m.today.num, s = m.sums; return `<dl class="sums"><div><dt>Your year</dt><dd>${s.year}</dd></div><div><dt>+ month</dt><dd>${s.month}</dd></div><div><dt>+ today</dt><dd>${s.day}</dd></div></dl>`; };

/** The three planets running now: what each stands for, what it means here, and until when. */
export function rightNow(m) {
  const { maha, antar, praty } = m.dasha, key = [maha.lord, antar.lord, praty.lord];
  const row = (d, size, i) => ({ lord: d.lord, size, until: `${T.dm(d.end, m.zone)} ${T.fmt(d.end, m.zone, { year: 'numeric' })}`, stands: X.PLANET[d.lord], note: ME.dasha?.[key.slice(0, i + 1).join('/')] || X.DASHA[d.lord], tip: X.DASHA_DO[d.lord] });
  return [row(maha, 'The big chapter', 0), row(antar, 'This year', 1), row(praty, 'These weeks', 2)];
}
/** Small optional things for a day. The first two follow the Moon. */
export function menu(m) {
  const d = m.today, own = ME.menu || [], i = d.parts.d * 2;
  return [...new Set([...d.text.menu, X.VARA_MENU[d.parts.wd], X.NUM[d.num.day].task, ...(own.length ? [own[i % own.length], own[(i + 1) % own.length]] : [])])];
}
export const nextEvent = m => m.month.events.find(e => e.date > m.now && (e.big || e.kind !== 'move'));
export const evRow = (m, e) => `<li class="${e.big ? 'big' : ''}"><time>${T.wdm(e.date, m.zone)}</time><div><b>${e.title}</b><p>${e.text}</p></div></li>`;
export function headsUp(m, s) {
  const out = s.tender.map(t => { const a = T.dm(t.from, m.zone), b = T.dm(t.to, m.zone); return `<b>${a === b ? a : `${a} to ${b}`}: keep it light.</b> Your hardest Moon days of the month. You may feel tired or overthink. Rest more, and move big talks or launches to another day.`; });
  const g = s.days.filter(d => d.level === 'gentle' && d.house !== 8).map(d => T.dm(d.at, m.zone));
  if (g.length) out.push(`<b>${g.join(', ')}: slow days.</b> Things take more effort than usual. Good for finishing small jobs. Not the days for a launch or a hard conversation.`);
  const y = s.days.find((d, i) => i && d.num.year !== s.days[i - 1].num.year);
  if (y) out.push(`<b>${T.dm(y.at, m.zone)}: your number for the year changes to ${y.num.year}.</b> ${X.NUM[y.num.year].year}`);
  return out;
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
  return `<p>${e.kind === 'new' ? `${e.text.fresh} For example: ${X.HOUSE_EG[e.house]}.` : `It lights up the area of ${X.HOUSE[e.house]}. ${e.text.full}`}</p>${near || '<p>It is not close to any of your birth planets, so you may barely notice it.</p>'}${ME.moon?.[e.date.toISOString().slice(0, 10)] ? `<p>${ME.moon[e.date.toISOString().slice(0, 10)]}</p>` : ''}${e.gate ? `<p>In human design it lights up your gate ${e.gate} (${X.GATE[e.gate].toLowerCase()}).</p>` : ''}<p><b>You could:</b> ${e.kind === 'new' ? `${e.text.do.charAt(0).toLowerCase() + e.text.do.slice(1)}.` : 'finish or share one thing, then plan an easy evening. Sleep may be lighter.'}</p>`;
}
