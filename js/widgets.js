import * as T from './time.js';
import * as X from './text.js';
import { phaseIndex } from './guidance.js';
import * as V from './views.js';
import * as P from './profile.js';

const date = m => T.fmt(m.now, m.zone, { weekday: 'long', day: 'numeric', month: 'long' });
const W = {
  'today-astrology': m => { const d = m.today, e = V.nextEvent(m); return `<header>${V.moonIcon(d.tithi.angle)}<div><small>Today's astrology, ${date(m)}</small><h1>${d.text.t}</h1></div></header>${V.pill(d.level)}<p>${d.text.s}</p><p><b>For example:</b> ${d.text.eg}</p><p><b>Better to skip:</b> ${d.text.mind}.</p>${e ? `<footer><b>${V.daysTo(m, e.date)}, ${T.wdm(e.date, m.zone)}:</b> ${e.title}. ${e.text}</footer>` : ''}`; },
  'today-numerology': m => { const n = m.today.num, t = X.NUM[n.day], tm = m.week.days[1].num.day; return `<header><span class="bignum">${n.day}</span><div><small>Today's numerology, ${date(m)}</small><h1>${t.day}</h1></div></header><p><b>Better to skip:</b> ${t.mind}.</p>${V.numSums(m)}<footer><b>Tomorrow is ${V.a(tm)}.</b> ${X.NUM[tm].day}<br><b>This month is ${V.a(n.month)}.</b> ${X.NUM[n.month].month}</footer>`; },
  week: m => `<header><div><small>This week's astrology</small><h1>${T.dm(m.week.days[0].at, m.zone)} to ${T.dm(m.week.days[6].at, m.zone)}</h1></div></header><div class="strip">${m.week.days.map(d => `<span class="${d.level}" title="${X.LEVEL[d.level]}">${T.fmt(d.at, m.zone, { weekday: 'narrow' })}<b>${d.parts.d}</b></span>`).join('')}</div><p class="key"><i class="open"></i>Easy <i class="steady"></i>Normal <i class="gentle"></i>Slow</p><ul class="runs">${V.weekSummary(m).map(r => `<li><b>${r.when}</b> ${r.d.text.t}</li>`).join('')}</ul>${m.week.events[0] ? `<footer><b>${T.wdm(m.week.events[0].date, m.zone)}: ${m.week.events[0].title}.</b> ${m.week.events[0].text}</footer>` : ''}`,
  month: m => `<header><div><small>The month ahead</small><h1>${T.dm(m.month.days[0].at, m.zone)} to ${T.dm(m.month.days.at(-1).at, m.zone)}</h1></div></header><p><b>Easiest days:</b> ${V.bestDays(m, m.month)}</p><h2>Heads up</h2><ul class="runs">${V.headsUp(m, m.month).map(x => `<li>${x}</li>`).join('')}${m.month.events.filter(e => e.big).slice(0, 2).map(e => `<li><b>${T.dm(e.date, m.zone)}: ${e.title}.</b> ${e.text}</li>`).join('')}</ul>`,
  moon: m => { const [a, b] = m.moons, i = angleIndex(m); return `<header>${V.moonIcon(m.today.tithi.angle)}<div><small>The Moon today</small><h1>${X.PHASES[i]}</h1></div></header><p>${X.PHASE_SAY[i]}</p>${[a, b].map(e => `<footer><b>${V.daysTo(m, e.date)}, ${T.wdm(e.date, m.zone)}: ${V.moonName(e)}.</b> ${e.level}. ${e.text[e.kind === 'new' ? 'fresh' : 'full']}</footer>`).join('')}`; },
  mahadasha: m => { const { maha } = m.dasha, r = V.rightNow(m), pc = Math.round((m.now - maha.start) / (maha.end - maha.start) * 100); return `<header><div><small>The planets running your life now</small><h1>${r.map(x => x.lord).join(', ')}</h1></div></header><div class="bar"><i style="width:${pc}%"></i></div><ul class="runs">${r.map(x => `<li><b>${x.lord}</b>, until ${x.until}. ${V.cap(x.stands)}.</li>`).join('')}</ul><footer>${r[2].tip}</footer>`; },
};
const angleIndex = m => phaseIndex(m.today.tithi.angle);
export const WIDGETS = [['today-astrology', "Today's astrology", 360], ['today-numerology', "Today's numerology", 330], ['week', "This week's astrology", 360], ['month', 'The month ahead', 480], ['moon', 'Moon phases', 330], ['mahadasha', 'Your planets now', 290]];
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
