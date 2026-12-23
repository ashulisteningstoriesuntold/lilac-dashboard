// Planet positions. Everything is worked out in the browser, nothing is fetched.
import * as A from './vendor/astronomy.js';

export const DAY = 86400000;
export const norm = x => ((x % 360) + 360) % 360;
export const diff = (a, b) => norm(a - b + 180) - 180; // signed shortest way from b to a
const D2R = Math.PI / 180;

export const GRAHAS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
export const OUTER = ['Uranus', 'Neptune', 'Pluto'];

const centuries = date => A.MakeTime(date).tt / 36525;

/** Lahiri (Chitrapaksha) ayanamsa in degrees, mean, matching Swiss Ephemeris. */
export function ayanamsa(date) {
  const T = centuries(date);
  return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
}

const nutation = date => A.e_tilt(A.MakeTime(date)).dpsi / 3600;

export function meanNode(date) {
  const T = centuries(date);
  return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441);
}

/** True (osculating) node, which Human Design uses. */
export function trueNode(date) {
  const t = A.MakeTime(date);
  const s = A.RotateState(A.Rotation_EQJ_ECT(t), A.GeoMoonState(t));
  const nx = s.y * s.vz - s.z * s.vy, ny = s.z * s.vx - s.x * s.vz;
  return norm(Math.atan2(nx, -ny) / D2R);
}

/** Tropical longitude, true ecliptic of date. */
export function tropical(body, date) {
  if (body === 'Rahu') return norm(meanNode(date) + nutation(date));
  if (body === 'Ketu') return norm(tropical('Rahu', date) + 180);
  if (body === 'TrueNode') return trueNode(date);
  if (body === 'Sun') return A.SunPosition(date).elon;
  if (body === 'Moon') return A.EclipticGeoMoon(date).lon;
  const t = A.MakeTime(date);
  const v = A.RotateVector(A.Rotation_EQJ_ECT(t), A.GeoVector(body, t, true));
  return norm(Math.atan2(v.y, v.x) / D2R);
}

export const sidereal = (body, date) => norm(tropical(body, date) - nutation(date) - ayanamsa(date));

/** Degrees per day; negative means retrograde. */
export const speed = (body, date) =>
  diff(tropical(body, new Date(+date + DAY / 4)), tropical(body, new Date(+date - DAY / 4))) * 2;

/** Sidereal ascendant (lagna). */
export function lagna(date, lat, lon) {
  const t = A.MakeTime(date);
  const ramc = norm(A.SiderealTime(t) * 15 + lon) * D2R;
  const eps = A.e_tilt(t).tobl * D2R, phi = lat * D2R;
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)));
  return norm(asc / D2R - nutation(date) - ayanamsa(date));
}

export const signOf = lon => Math.floor(norm(lon) / 30);
export const nakOf = lon => Math.floor(norm(lon) / (360 / 27));
export const padaOf = lon => Math.floor(norm(lon) / (360 / 108)) % 4 + 1;
export const navamsaOf = lon => Math.floor(norm(lon) / (30 / 9)) % 12;
/** House of sign s counted from sign `from`, 1 to 12. */
export const houseFrom = (s, from) => ((s - from + 12) % 12) + 1;

/** Find the moment between a and b when f changes value. */
export function bisect(f, a, b, tol = 30000) {
  const fa = f(new Date(a)); a = +a; b = +b;
  while (b - a > tol) { const m = (a + b) / 2; f(new Date(m)) === fa ? a = m : b = m; }
  return new Date(b);
}

/** Tithi 1..30 and the Moon's lit fraction. */
export function tithi(date) {
  const e = norm(tropical('Moon', date) - tropical('Sun', date));
  return { n: Math.floor(e / 12) + 1, angle: e, lit: (1 - Math.cos(e * D2R)) / 2 };
}

export function sunTimes(dayStart, lat, lon) {
  const o = new A.Observer(lat, lon, 0);
  const r = A.SearchRiseSet('Sun', o, 1, dayStart, 1), s = r && A.SearchRiseSet('Sun', o, -1, r, 1);
  return r && s ? { rise: r.date, set: s.date } : null;
}

export function eclipses(from, to) {
  const out = [];
  let l = A.SearchLunarEclipse(from);
  while (l.peak.date < to) { if (l.kind !== 'penumbral') out.push({ date: l.peak.date, kind: 'lunar' }); l = A.NextLunarEclipse(l.peak); }
  let s = A.SearchGlobalSolarEclipse(from);
  while (s.peak.date < to) { out.push({ date: s.peak.date, kind: 'solar' }); s = A.NextGlobalSolarEclipse(s.peak); }
  return out;
}

export function moonPhases(from, to) {
  const out = [];
  for (const [angle, kind] of [[0, 'new'], [180, 'full']]) {
    let t = A.SearchMoonPhase(angle, from, 40);
    while (t && t.date < to) { out.push({ date: t.date, kind }); t = A.SearchMoonPhase(angle, new Date(+t.date + 5 * DAY), 40); }
  }
  return out;
}

export const sunReaches = (lon, start, days) => A.SearchSunLongitude(lon, start, days).date;
