import * as T from './time.js';
import * as X from './text.js';
import * as G from './guidance.js';
import * as V from './views.js';
import * as P from './profile.js';
import { moon, bodygraph } from './draw.js';

const date = m => T.fmt(m.now, m.zone, { weekday: 'long', day: 'numeric', month: 'long' });
const W = {
  'today-astrology': m => { const d = m.today, e = V.nextEvent(m); return `<header><svg viewBox="0 0 60 60" width="52" height="52" aria-hidden="true">${moon(30, 30, 27, d.tithi.angle)}</svg><div><small>Today's astrology, ${date(m)}</small><h1>${d.text.t}</h1></div></header>${V.pill(d.level)}<p>${d.text.s} Moon in ${X.SIGNS[d.sign]}, ${X.NAKS[d.nak]}.</p>${V.doMind(d.text.do, d.text.mind)}${e ? `<footer><b>Ahead, ${T.wdm(e.date, m.zone)}:</b> ${e.title}</footer>` : ''}`; },
  'today-numerology': m => { const t = V.numToday(m), n = m.today.num, tm = m.week.days[1].num.day; return `<header><span class="bignum">${t.n}</span><div><small>Today's numerology, ${date(m)}</small><h1>A day for the ${t.name}</h1></div></header>${V.doMind(t.day, t.mind)}<footer><b>Tomorrow is a ${tm}:</b> ${X.NUM[tm].day}<br><b>Month ${n.month}, year ${n.year}:</b> ${X.NUM[n.month].month}</footer>`; },
  week: m => `<header><div><small>This week's astrology</small><h1>${T.dm(m.week.days[0].at, m.zone)} to ${T.dm(m.week.days[6].at, m.zone)}</h1></div></header><div class="strip">${m.week.days.map(d => `<span class="${d.level}" title="${X.LEVEL[d.level]}">${T.fmt(d.at, m.zone, { weekday: 'narrow' })}<b>${d.parts.d}</b></span>`).join('')}</div><p class="key"><i class="open"></i>Open <i class="steady"></i>Steady <i class="gentle"></i>Gentle</p><ul class="runs">${V.weekSummary(m).map(r => `<li><b>${r.when}</b> ${r.d.text.t}</li>`).join('')}</ul>${m.week.events[0] ? `<footer><b>${T.wdm(m.week.events[0].date, m.zone)}:</b> ${m.week.events[0].title}</footer>` : ''}`,
  month: m => { const h = V.headsUp(m, m.month); return `<header><div><small>The month ahead</small><h1>${T.dm(m.month.days[0].at, m.zone)} to ${T.dm(m.month.days.at(-1).at, m.zone)}</h1></div></header><p><b>Best days:</b> ${V.bestDays(m, m.month)}</p><h2>Heads up</h2><ul class="runs">${h.map(x => `<li>${x}</li>`).join('')}${m.month.events.filter(e => e.big).slice(0, 3).map(e => `<li><b>${T.dm(e.date, m.zone)}</b> ${e.title}. ${e.text}</li>`).join('')}</ul>`; },
  mahadasha: m => { const { maha, antar, praty } = m.dasha, pc = Math.round((m.now - maha.start) / (maha.end - maha.start) * 100); return `<header><div><small>Your planetary period</small><h1>${maha.lord} and ${antar.lord}</h1></div></header><div class="bar"><i style="width:${pc}%"></i></div><p>${pc}% through the ${maha.lord} mahadasha, which runs to ${T.my(maha.end, m.zone)}.</p><p><b>${antar.lord} until ${V.until(m, antar.end)}.</b> ${X.DASHA[antar.lord]}</p><footer><b>${praty.lord} sub-period until ${T.dm(praty.end, m.zone)}:</b> ${X.DASHA[praty.lord]}</footer>`; },
  'human-design': m => { const h = m.hd, t = X.HD_TYPE[h.type], sun = m.sky.now.Sun; return `<div class="hdw">${bodygraph(h)}<div><small>Your human design</small><h1>${h.type}</h1><p>${h.profile} profile, ${h.authority} authority</p><p><b>Strategy</b> ${t.st}</p><p><b>On track</b> ${t.sig} <b>Off track</b> ${t.not}</p></div></div><footer><b>Today, Sun in gate ${sun.gate}, ${X.GATE[sun.gate].toLowerCase()}:</b> ${t.day}</footer>`; },
};
export const WIDGETS = [['today-astrology', "Today's astrology", 340], ['today-numerology', "Today's numerology", 300], ['week', "This week's astrology", 340], ['month', 'The month ahead', 480], ['mahadasha', 'Your planetary period', 290], ['human-design', 'Your human design', 400]];
export const widgetHTML = (id, m) => W[id](m);

if (document.body.dataset.widget) {
  P.theme();
  const el = document.querySelector('main'), p = P.load();
  const draw = () => {
    if (!p) { el.innerHTML = `<h1>Almost there</h1><p>This widget needs your personal link. Open your hub, go to Widgets and copy the link from there.</p><a href="../" target="_blank" rel="noopener">Open the hub</a>`; return; }
    el.innerHTML = widgetHTML(document.body.dataset.widget, V.model(p)) + `<a class="hub" href="${P.link(p)}" target="_blank" rel="noopener">Open my hub</a>`;
  };
  draw(); setInterval(draw, 600000);
  document.addEventListener('visibilitychange', () => document.hidden || draw());
}
