import * as T from './time.js';
import * as X from './text.js';
import { phaseIndex } from './guidance.js';
import * as V from './views.js';
import * as P from './profile.js';

const date = m => T.fmt(m.now, m.zone, { weekday: 'long', day: 'numeric', month: 'long' });
const { low } = V;
let picked = 0; // the day tapped in the month widget
const W = {
  'today-astrology': m => { const d = m.today, e = V.nextEvent(m); return `<header>${V.moonIcon(d.tithi.angle)}<div><small>Today's astrology, ${date(m)}</small><h1>${d.text.t}</h1></div></header>${V.pill(d.level)}<ul class="runs grid4">${X.AREAS.map((a, i) => `<li><b>${a}</b> ${X.MOON_AREA[d.house][i][0]}. <span>Skip: ${low(X.MOON_AREA[d.house][i][1])}.</span></li>`).join('')}</ul>${e ? `<footer><span class="hl">${V.daysTo(m, e.date)}: ${e.title}</span></footer>` : ''}`; },
  'today-numerology': m => { const n = m.today.num, t = X.NUM[n.day], a = X.NUM_AREA[n.day], tm = m.week.days[1].num.day; return `<header><span class="bignum">${n.day}</span><div><small>Today's number, ${date(m)}</small><h1>${t.day}</h1></div></header><p><b>Skip:</b> ${t.mind}. ${V.tag(a[0])}</p>${V.numTrio(n)}<footer><b>Tomorrow is ${V.a(tm)}.</b> ${X.NUM[tm].day}</footer>`; },
  week: m => `<header><div><small>This week</small><h1>${T.dm(m.week.days[0].at, m.zone)} to ${T.dm(m.week.days[6].at, m.zone)}</h1></div></header><ul class="runs wk">${m.week.days.map(d => `<li><span class="dt ${d.level}">${T.fmt(d.at, m.zone, { weekday: 'short' })}<b>${d.parts.d}</b></span><span class="nm"><small>No.</small>${d.num.day}</span><span>${d.text.t}${V.dayEvents(m, d).map(e => ` <span class="hl">${e.title}</span>`).join('')}</span></li>`).join('')}</ul>${V.levelKey}`,
  month: m => `<header><div><small>The month ahead. Tap a day.</small><h1>${T.dm(m.month.days[0].at, m.zone)} to ${T.dm(m.month.days.at(-1).at, m.zone)}</h1></div></header>${V.calendar(m)}${V.levelKey}<div class="dayinfo" aria-live="polite">${V.dayInfo(m, picked)}</div>`,
  moon: m => { const [a, b] = m.moons, i = angleIndex(m); return `<header>${V.moonIcon(m.today.tithi.angle)}<div><small>The Moon today</small><h1>${X.PHASES[i]}</h1></div></header><p>${X.PHASE_SAY[i]}</p>${[a, b].map(e => `<footer><span class="hl">${V.daysTo(m, e.date)}: ${V.moonName(e)}</span> ${V.tag(X.areaOf(e.house))}<br>${e.level}. ${e.text[e.kind === 'new' ? 'fresh' : 'full']}</footer>`).join('')}`; },
  mahadasha: m => { const { maha } = m.dasha, r = V.rightNow(m), pc = Math.round((m.now - maha.start) / (maha.end - maha.start) * 100); return `<header><div><small>The planets running your life now</small><h1>${r.map(x => x.lord).join(', ')}</h1></div></header><div class="bar"><i style="width:${pc}%"></i></div><ul class="runs">${r.map(x => `<li><b>${x.lord}</b>, until ${x.until}. ${V.cap(x.stands)}.</li>`).join('')}</ul><footer>${r[2].tip}</footer>`; },
  'human-design': m => { const on = V.designNow(m, 2), sun = m.sky.now.Sun; return `<header><div><small>Your human design today</small><h1>${on ? 'Something is switched on' : 'Nothing unusual today'}</h1></div></header>${on ? `<ul class="runs">${on}</ul>` : '<p>You are working with your own steady energy.</p>'}<footer><b>Sun in gate ${sun.gate}, ${low(X.GATE[sun.gate])}.</b> ${m.hd.gates.has(sun.gate) ? 'One of your own gates, so it should feel familiar.' : 'The theme for everyone this week.'}</footer>`; },
};
const angleIndex = m => phaseIndex(m.today.tithi.angle);
export const WIDGETS = [['today-astrology', "Today's astrology", 400], ['today-numerology', "Today's number", 300], ['week', 'This week', 440], ['month', 'The month ahead', 620], ['moon', 'Moon phases', 330], ['mahadasha', 'Your planets now', 290], ['human-design', 'Human design today', 300]];
export const widgetHTML = (id, m) => W[id](m);

if (document.body.dataset.widget) {
  P.theme();
  const el = document.querySelector('main'), p = P.load();
  let shown;
  const draw = () => {
    if (!p) { el.innerHTML = `<h1>Almost there</h1><p>This widget needs your personal link. Open your hub, go to Widgets and copy the link from there.</p><a href="../" target="_blank" rel="noopener">Open the hub</a>`; return; }
    el.innerHTML = widgetHTML(document.body.dataset.widget, shown = V.model(p)) + `<a class="hub" href="${P.link(p)}" target="_blank" rel="noopener">Open my hub</a>`;
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b && shown) V.pickDay(el, shown, picked = +b.dataset.day); });
  draw(); setInterval(draw, 600000);
  document.addEventListener('visibilitychange', () => document.hidden || draw());
}
