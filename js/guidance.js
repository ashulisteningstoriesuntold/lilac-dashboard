// Turns positions into guidance for a day, a week and a month.
import * as S from './sky.js';
import * as T from './time.js';
import { natal, dashaAt, mahadashas, antardashas, LORDS } from './chart.js';
import { cycles } from './numerology.js';
import * as X from './text.js';

const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 >> 3 ^ 1) && n % 10] || 'th');
export { ord };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

/** One local day, n days from the one containing `now`. Scored at local midday. */
export function day(chart, p, now, zone, n = 0) {
  const start = T.dayStart(now, zone, n), end = T.dayStart(now, zone, n + 1), at = T.dayNoon(now, zone, n);
  const m = chart.planets.Moon, lon = S.sidereal('Moon', at), sign = S.signOf(lon), nak = S.nakOf(lon);
  const house = S.houseFrom(sign, m.sign), tara = X.TARA[(nak - m.nak + 27) % 9];
  const score = tara.s + ([1, 3, 6, 7, 10, 11].includes(house) ? 1 : [4, 8, 12].includes(house) ? -1 : 0);
  const level = score >= 2 ? 'open' : score >= 0 ? 'steady' : 'gentle';
  const parts = T.localParts(at, zone), t = S.tithi(at);
  const moonSign = d => S.signOf(S.sidereal('Moon', d));
  const change = moonSign(start) !== moonSign(end) ? S.bisect(moonSign, start, end) : null;
  return { at, start, end, parts, lon, sign, nak, house, lagnaHouse: S.houseFrom(sign, chart.asc.sign), tara, score, level, change, nextSign: change && moonSign(end), text: X.MOONDAY[house], tithi: t,
    tithiName: `${t.n <= 15 ? 'Shukla' : 'Krishna'} ${t.n === 30 ? 'Amavasya' : X.TITHI[(t.n - 1) % 15]}`, vara: X.VARA[parts.wd], num: cycles(p, parts) };
}

/** Where the slow planets are now, read from the birth Moon and the lagna. */
export function slow(chart, at) {
  return ['Saturn', 'Jupiter', 'Rahu'].map(b => {
    const sign = S.signOf(S.sidereal(b, at)), fromMoon = S.houseFrom(sign, chart.planets.Moon.sign), f = d => S.signOf(S.sidereal(b, d));
    let until = null;
    for (let i = 0; i < 100; i++) { const a = new Date(+at + i * 10 * S.DAY), z = new Date(+a + 10 * S.DAY); if (f(a) !== f(z)) { until = S.bisect(f, a, z, 60000); break; } }
    return { body: b, sign, fromMoon, house: S.houseFrom(sign, chart.asc.sign), retro: b !== 'Rahu' && S.speed(b, at) < 0, until, text: X.TRANSIT[b][fromMoon] };
  });
}

/** Dated changes in the sky between two moments, most important first within a day. */
export function events(chart, from, to) {
  const out = [], h = s => S.houseFrom(s, chart.asc.sign);
  for (const b of ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu']) {
    const sign = d => S.signOf(S.sidereal(b, d)), retro = d => S.speed(b, d) < 0;
    for (let t = +from; t < +to; t += S.DAY) {
      const a = new Date(t), z = new Date(Math.min(t + S.DAY, +to));
      if (sign(a) !== sign(z)) {
        const date = S.bisect(sign, a, z), s = sign(z);
        out.push({ date, kind: 'move', body: b, big: ['Jupiter', 'Saturn', 'Rahu'].includes(b), title: `${b} enters ${X.SIGNS[s]}`, text: `Focus shifts to your ${ord(h(s))} house: ${X.HOUSE[h(s)]}.` + (X.TRANSIT[b] ? ' ' + X.TRANSIT[b][S.houseFrom(s, chart.planets.Moon.sign)] : '') });
      }
      if (b !== 'Sun' && b !== 'Rahu' && retro(a) !== retro(z)) {
        const date = S.bisect(retro, a, z), r = retro(z), s = sign(z);
        out.push({ date, kind: 'station', body: b, big: true, title: `${b} turns ${r ? 'retrograde' : 'direct'}`, text: r ? `Review and redo anything about ${X.HOUSE[h(s)]} before pushing ahead.` : `Matters of ${X.HOUSE[h(s)]} start moving again.` });
      }
    }
  }
  const ecl = S.eclipses(from, to);
  for (const e of ecl) { const s = S.signOf(S.sidereal(e.kind === 'solar' ? 'Sun' : 'Moon', e.date)); out.push({ date: e.date, kind: 'eclipse', big: true, title: `${e.kind === 'solar' ? 'Solar' : 'Lunar'} eclipse in ${X.SIGNS[s]}`, text: `A turning point around ${X.HOUSE[h(s)]}. Keep the day quiet and avoid launches. Not every eclipse is visible where you are.` }); }
  for (const e of S.moonPhases(from, to)) {
    if (ecl.some(x => Math.abs(x.date - e.date) < S.DAY)) continue;
    const s = S.signOf(S.sidereal('Moon', e.date));
    out.push({ date: e.date, kind: e.kind, title: `${e.kind === 'new' ? 'New Moon' : 'Full Moon'} in ${X.SIGNS[s]}`, text: e.kind === 'new' ? `Set an intention about ${X.HOUSE[h(s)]}.` : `Something about ${X.HOUSE[h(s)]} comes to light or completes.` });
  }
  for (const m of mahadashas(chart)) for (const a of m.end > from && m.start < to ? antardashas(m) : []) if (a.end > from && a.start < to) {
    if (a.start > from) out.push({ date: a.start, kind: 'dasha', big: true, title: `${m.lord} and ${a.lord} period begins`, text: X.DASHA[a.lord] });
    for (const q of antardashas(a)) if (q.start > from && q.start < to && +q.start !== +a.start) out.push({ date: q.start, kind: 'dasha', title: `${q.lord} sub-period begins`, text: X.DASHA[q.lord] });
  }
  return out.sort((x, y) => x.date - y.date);
}

/** What a planet's period means for this chart, from the houses it rules and sits in. */
export function dashaReading(chart, lord) {
  const q = chart.planets[lord], sits = `${lord} sits in your ${ord(q.house)} house (${X.HOUSE[q.house]})`;
  if (!q.rules.length) { const d = LORDS[q.sign]; return `${sits} and acts through its host, ${d}, in your ${ord(chart.planets[d].house)} house.`; }
  return `${sits} and rules your ${list(q.rules.map(r => `${ord(r)} (${X.HOUSE[r]})`))}, so these areas move most.`;
}

export function span(chart, p, now, zone, n) {
  const days = Array.from({ length: n }, (_, i) => day(chart, p, now, zone, i));
  const ev = events(chart, days[0].start, days.at(-1).end);
  const best = [...days].sort((a, b) => b.score - a.score || a.at - b.at).slice(0, n > 7 ? 5 : 2).sort((a, b) => a.at - b.at);
  // The Moon spends about two and a quarter days in each sign: join them into runs.
  const tender = []; days.forEach((d, i) => { if (d.house !== 8) return; const l = tender.at(-1); l && l.i === i - 1 ? (l.i = i, l.to = d.at) : tender.push({ from: d.at, to: d.at, i }); });
  const runs = []; for (const d of days) runs.at(-1)?.house === d.house ? runs.at(-1).days.push(d) : runs.push({ house: d.house, days: [d] });
  return { days, events: ev, best: best.filter(d => d.score > 0), tender, runs };
}

export function rahuKaal(d, place) {
  if (!place) return null;
  const s = S.sunTimes(d.start, place[1], place[2]); if (!s) return null;
  const slot = [8, 2, 7, 5, 6, 4, 3][d.parts.wd], u = (s.set - s.rise) / 8;
  return { from: new Date(+s.rise + (slot - 1) * u), to: new Date(+s.rise + slot * u) };
}
export { natal, dashaAt };
