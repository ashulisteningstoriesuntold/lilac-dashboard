// Vedic birth chart and Vimshottari dasha.
import * as S from './sky.js';
import { fromLocal } from './time.js';

export const LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const YEAR = 365.25 * S.DAY;
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };

export const nakLord = n => ORDER[n % 9];

export function birthMoment(p) {
  const [y, m, d] = p.d.split('-').map(Number), [h, min] = p.t.split(':').map(Number);
  return fromLocal(y, m, d, h, min, p.z);
}

export function natal(p) {
  const at = birthMoment(p);
  const asc = S.lagna(at, p.la, p.lo), first = S.signOf(asc);
  const planets = {};
  for (const b of [...S.GRAHAS, ...S.OUTER]) {
    const lon = S.sidereal(b, at), sign = S.signOf(lon);
    planets[b] = {
      name: b, lon, sign, deg: lon % 30, house: S.houseFrom(sign, first), nak: S.nakOf(lon), pada: S.padaOf(lon), nav: S.navamsaOf(lon),
      retro: !['Sun', 'Moon', 'Rahu', 'Ketu'].includes(b) && S.speed(b, at) < 0,
      rules: LORDS.flatMap((l, s) => l === b ? [S.houseFrom(s, first)] : []).sort((x, y) => x - y),
      dignity: EXALT[b] === sign ? 'exalted' : EXALT[b] !== undefined && (EXALT[b] + 6) % 12 === sign ? 'debilitated' : LORDS[sign] === b ? 'own sign' : '',
    };
  }
  return { at, asc: { lon: asc, sign: first, deg: asc % 30, nak: S.nakOf(asc), pada: S.padaOf(asc), nav: S.navamsaOf(asc) }, planets };
}

const split = (lord, start, len) => {
  let t = start; const i = ORDER.indexOf(lord);
  return ORDER.map((_, k) => {
    const l = ORDER[(i + k) % 9], span = len * YEARS[l] / 120, r = { lord: l, start: new Date(t), end: new Date(t + span), len: span };
    t += span; return r;
  });
};
const kids = d => split(d.lord, +d.start, d.len);

/** Nine mahadashas. The first starts before birth, as it is already part way through. */
export function mahadashas(chart) {
  const w = 360 / 27, lon = chart.planets.Moon.lon, lord = nakLord(S.nakOf(lon));
  const start = +chart.at - (lon % w) / w * YEARS[lord] * YEAR;
  let t = start; const i = ORDER.indexOf(lord);
  return ORDER.map((_, k) => { const l = ORDER[(i + k) % 9], len = YEARS[l] * YEAR, r = { lord: l, start: new Date(t), end: new Date(t + len), len }; t += len; return r; });
}
export const antardashas = kids;

export function dashaAt(chart, date) {
  const find = l => l.find(x => x.start <= date && date < x.end);
  const maha = find(mahadashas(chart)); if (!maha) return null;
  const antar = find(kids(maha)), praty = find(kids(antar));
  return { maha, antar, praty };
}
