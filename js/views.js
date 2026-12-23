// Pieces of page, shared by the hub and the widgets.
import * as S from './sky.js';
import * as T from './time.js';
import * as G from './guidance.js';
import * as N from './numerology.js';
import * as X from './text.js';
import { humanDesign, designToday } from './design.js';
import * as P from './profile.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function model(p, now = new Date()) {
  const zone = P.zone(), chart = G.natal(p), hd = humanDesign(p);
  const m = { p, now, zone, chart, hd, today: G.day(chart, p, now, zone), dasha: G.dashaAt(chart, now), core: N.core(p) };
  m.week = G.span(chart, p, now, zone, 7); m.month = G.span(chart, p, now, zone, 30);
  m.slow = G.slow(chart, now); m.sky = designToday(hd, now); m.kaal = G.rahuKaal(m.today, p.c);
  return m;
}
export const pill = l => `<span class="pill ${l}">${X.LEVEL[l]}</span>`;
export const astroFacts = m => {
  const d = m.today, r = [
    ['Moon', `${X.SIGNS[d.sign]}, your ${G.ord(d.house)} from birth Moon${d.change ? `. Enters ${X.SIGNS[d.nextSign]} at ${T.time(d.change, m.zone)}` : ''}`],
    ['Star', `${X.NAKS[d.nak]}: ${X.NAK_GIFT[d.nak]}`],
    ['For you', `${d.tara.n}, ${d.tara.t}`], ['Tithi', d.tithiName],
    ['Day of', `${d.vara[0]}. ${d.vara[1]}`]];
  if (m.kaal) r.push(['Rahu Kaal', `${T.time(m.kaal.from, m.zone)} to ${T.time(m.kaal.to, m.zone)}, ${esc(m.p.c[0])}. Avoid starting new things.`]);
  return `<dl class="facts">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
};
export const doMind = (a, b) => `<div class="dm"><p><b>Do</b> ${a}</p><p><b>Go easy on</b> ${b}</p></div>`;
export const nextEvent = m => m.month.events.find(e => e.date > m.now && (e.big || e.kind !== 'move'));
export const evRow = (m, e) => `<li class="${e.big ? 'big' : ''}"><time>${T.wdm(e.date, m.zone)}</time><div><b>${e.title}</b><p>${e.text}</p></div></li>`;
export function headsUp(m, s) {
  const out = s.tender.map(t => { const a = T.dm(t.from, m.zone), b = T.dm(t.to, m.zone); return `<b>${a === b ? a : `${a} to ${b}`}</b> The Moon is 8th from your birth Moon (Chandrashtama). Keep plans light and rest more.`; });
  const g = s.days.filter(d => d.level === 'gentle' && d.house !== 8).map(d => T.dm(d.at, m.zone));
  if (g.length) out.push(`<b>${g.join(', ')}</b> Gentle days. Avoid launches and hard conversations.`);
  const y = s.days.find((d, i) => i && d.num.year !== s.days[i - 1].num.year);
  if (y) out.push(`<b>${T.dm(y.at, m.zone)}</b> Your personal year ${y.num.year} begins. ${X.NUM[y.num.year].year}`);
  return out;
}
export const bestDays = (m, s) => s.best.length ? s.best.map(d => T.fmt(d.at, m.zone, { weekday: 'short', day: 'numeric', ...(s.days.length > 7 ? { month: 'short' } : {}) })).join(', ') : 'No standout day, so keep a steady pace';
export function weekSummary(m) {
  const r = m.week.runs;
  return r.map(x => { const a = x.days[0], b = x.days.at(-1), w = d => T.fmt(d.at, m.zone, { weekday: 'short' }); return { when: a === b ? w(a) : `${w(a)} to ${w(b)}`, d: a, levels: x.days.map(d => d.level) }; });
}
export const numToday = m => { const n = m.today.num, t = X.NUM[n.day]; return { ...t, name: t.n.replace('The ', ''), n: n.day }; };
export const until = (m, d) => T.dm(d, m.zone) + ' ' + T.fmt(d, m.zone, { year: 'numeric' });
