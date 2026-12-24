// The widget pages embedded in Notion. The headline is always the one fact to catch at a glance.
// The hub's own previews keep the hub look and live in widgets.js.
import * as T from './time.js';
import * as X from './text.js';
import { phaseIndex } from './guidance.js';
import * as V from './views.js';
import * as P from './profile.js';

const { low, cap } = V;
let picked = 0; // the day tapped in the month widget
const long = (m, d) => T.fmt(d, m.zone, { weekday: 'long', day: 'numeric', month: 'long' });
const short = (m, d) => T.fmt(d, m.zone, { weekday: 'short' });
const inDay = (e, d) => e.date >= d.start && e.date < d.end;
const head = (kicker, title, sub = '', icon = '') => `<header>${icon}<p class="serif">${kicker}</p><h1>${title}</h1>${sub ? `<p class="small">${sub}</p>` : ''}</header>`;
const pill = l => `<span class="pill ${l}">${X.LEVEL[l]}</span>`;
const rows = list => `<ul class="rows">${list.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
const chips = list => `<div class="chips">${list.map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('')}</div>`;
const kind = e => `${e.kind === 'new' ? 'new' : 'full'} moon`;
const moonToday = m => m.moons.find(e => inDay(e, m.today));
const moonFact = e => `Today is a ${kind(e)}${e.eclipse ? ' and an eclipse' : ''}`;
const moonWhen = (m, e) => `In ${X.SIGNS[e.sign]}, at ${T.time(e.date, m.zone)}`;
const moonMeans = e => e.text[e.kind === 'new' ? 'fresh' : 'full'];
const icon = m => V.moonIcon(m.today.tithi.angle, 60);
/** The phase to name today. "Full" and "New" are kept for the day itself, so the headline is never early or late. */
function phase(m) {
  const e = moonToday(m), i = phaseIndex(m.today.tithi.angle);
  if (e) return e.kind === 'new' ? 0 : 4;
  if (i === 0) return m.today.tithi.angle > 180 ? 7 : 1;
  if (i === 4) return m.today.tithi.angle < 180 ? 3 : 5;
  return i;
}
const keyRow = `<p class="key"><i class="open"></i>Push <i class="steady"></i>Regular <i class="gentle"></i>Rest</p>`;

const W = {
  'today-astrology': m => {
    const d = m.today, e = moonToday(m), next = m.month.events.find(x => x.date >= (e ? d.end : m.now) && (x.big || x.kind !== 'move'));
    return head(long(m, m.now), e ? moonFact(e) : d.text.t, e ? moonWhen(m, e) : '', icon(m))
      + `<p class="mid">${pill(d.level)}</p>${e ? `<p class="note"><b>${e.level}.</b> ${moonMeans(e)}</p>` : ''}`
      + rows(X.AREAS.map((a, i) => [a, `${X.MOON_AREA[d.house][i][0]}. <em>Don't ${X.MOON_AREA[d.house][i][1]}.</em>`]))
      + (next ? `<p class="next"><b>${V.daysTo(m, next.date)}:</b> ${next.title}</p>` : '');
  },
  'today-numerology': m => {
    const n = m.today.num, [area, yes, no] = X.NUM_AREA[n.day], tm = m.week.days[1].num.day;
    return head('Your number', `Today is ${V.a(n.day)} day`) + chips([['Day', n.day], ['Month', n.month], ['Year', n.year]])
      + rows([['Do', `${cap(yes)}.`], ["Don't", `${cap(no)}.`], ['Good for', X.AREAS[area]]]) + `<p class="next"><b>Tomorrow, ${tm}:</b> ${X.NUM_AREA[tm][1]}</p>`;
  },
  week: m => {
    const days = m.week.days, e = m.moons.find(x => x.date < days.at(-1).end), today = e && inDay(e, m.today);
    const other = m.week.events.filter(x => !['new', 'full'].includes(x.kind));
    return head(`This week, ${T.dm(days[0].at, m.zone)} to ${T.dm(days.at(-1).at, m.zone)}`, e ? (today ? moonFact(e) : `${cap(kind(e))} on ${T.fmt(e.date, m.zone, { weekday: 'long' })}`) : 'Your week', e ? moonWhen(m, e) : '')
      + `<div class="wk">${days.map((d, i) => `<span class="${i ? '' : 'now'}"><small>${short(m, d.at)}</small><b class="${d.level}">${d.parts.d}</b><small>No. ${d.num.day}</small><small>${m.moons.some(x => inDay(x, d)) ? V.moonIcon(m.moons.find(x => inDay(x, d)).kind === 'new' ? 0 : 180, 18) : ''}</small></span>`).join('')}</div>${keyRow}`
      + rows(X.AREAS.map((a, i) => { const b = V.bestFor(m, i); return [a, `<strong>${b.days.replace(/ and (?=.* and )/g, ', ')}.</strong> ${b.say}.`]; }))
      + other.map(x => `<p class="next"><b>${T.fmt(x.date, m.zone, { weekday: 'long' })}:</b> ${x.title}</p>`).join('');
  },
  month: m => {
    const e = m.moons[0], today = inDay(e, m.today), next = m.moons[1];
    return head('The month ahead', today ? moonFact(e) : `${cap(kind(e))} on ${T.dm(e.date, m.zone)}`, today ? `Next: ${kind(next)} on ${T.dm(next.date, m.zone)}` : '')
      + `${V.calendar(m)}${keyRow}<p class="key">Tap a day. A dot means something changes in the sky.</p><div class="dayinfo" aria-live="polite">${V.dayInfo(m, picked)}</div>`;
  },
  moon: m => {
    const e = moonToday(m), i = phase(m), next = m.moons.filter(x => x !== e).slice(0, 2);
    return head(long(m, m.now), e ? moonFact(e) : X.PHASES[i], e ? `${moonWhen(m, e)}. ${e.level}.` : '', V.moonIcon(m.today.tithi.angle, 76)) + `<p class="note">${X.PHASE_SAY[i]}${e ? ` ${moonMeans(e)}` : ''}</p>`
      + next.map(x => `<p class="next"><b>${V.daysTo(m, x.date)}: ${cap(kind(x))} in ${X.SIGNS[x.sign]}.</b> ${x.level}. ${moonMeans(x)}</p>`).join('');
  },
  mahadasha: m => {
    const { maha } = m.dasha, r = V.rightNow(m), pc = Math.round((m.now - maha.start) / (maha.end - maha.start) * 100);
    return head('Running your life now', r.map(x => x.lord).join(', '), `${pc}% through your ${maha.lord} years`) + `<div class="bar"><i style="width:${pc}%"></i></div>` + rows(r.map(x => [x.lord, `${cap(x.stands)}. <em>Until ${x.until}.</em>`])) + `<p class="next"><b>What helps:</b> ${low(r[2].tip)}</p>`;
  },
  'human-design': m => {
    const on = V.designNow(m, 2), sun = m.sky.now.Sun;
    return head('Your human design today', on ? 'Something is switched on' : 'A normal energy day') + (on ? `<ul class="plain">${on}</ul>` : '<p class="note">You are working with your own steady energy.</p>')
      + `<p class="next"><b>Sun in gate ${sun.gate}, ${low(X.GATE[sun.gate])}.</b> ${m.hd.gates.has(sun.gate) ? 'One of your own gates, so it should feel familiar.' : 'The theme for everyone this week.'}</p>`;
  },
};

const el = document.querySelector('main'), p = P.load();
let shown;
function draw() {
  if (!p) { el.innerHTML = head('Almost there', 'This widget needs your link') + '<p class="note">Open your hub, go to Widgets and copy the link from there.</p>'; return; }
  shown = V.model(p);
  el.innerHTML = W[document.body.dataset.widget](shown) + `<a class="hub" href="${P.home(p)}" target="_blank" rel="noopener">Open my hub</a>`;
  if (document.body.dataset.widget === 'month') V.pickDay(el, shown, picked);
}
el.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b && shown) V.pickDay(el, shown, picked = +b.dataset.day); });
draw();
setInterval(draw, 600000);
document.addEventListener('visibilitychange', () => document.hidden || draw());
