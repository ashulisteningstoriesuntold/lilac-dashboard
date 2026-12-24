// Reference values from Swiss Ephemeris (sidereal, Lahiri).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../js/sky.js';
import { fromLocal } from '../js/time.js';
import { mahadashas, natal, dashaAt, antardashas } from '../js/chart.js';
import { humanDesign, CHANNELS, CENTRES } from '../js/design.js';
import { cycles, core, sums } from '../js/numerology.js';
import * as P from '../js/profile.js';
import * as G from '../js/guidance.js';

const REF = {
 "1960-06-01T00:00Z": { "Sun": 47.1965, "Moon": 118.2464, "Mercury": 63.3242, "Venus": 41.2917, "Mars": 352.352, "Jupiter": 247.7662, "Saturn": 264.2105, "Uranus": 114.251, "Neptune": 193.6117, "Pluto": 130.3568, "Rahu": 147.3727, "Asc": 292.1477
 },
 "1990-01-15T06:30Z": { "Sun": 271.1235, "Moon": 140.9092, "Mercury": 257.7921, "Venus": 277.0999, "Mars": 236.0245, "Jupiter": 69.6715, "Saturn": 263.5661, "Uranus": 252.8786, "Neptune": 258.8358, "Pluto": 203.7021, "Rahu": 293.9845, "Asc": 245.1682
 },
 "2027-01-01T00:00Z": { "Sun": 256.0831, "Moon": 180.3768, "Mercury": 255.6648, "Venus": 209.253, "Mars": 135.6338, "Jupiter": 122.205, "Saturn": 344.0949, "Uranus": 38.065, "Neptune": 337.4809, "Pluto": 280.1143, "Rahu": 298.6068, "Asc": 163.0241
 }
};
const demo = { n: 'Demo Person', d: '1990-01-15', t: '06:30', z: 'Europe/London', la: 51.5074, lo: -0.1278, pl: 'London', c: null };

test('positions match Swiss Ephemeris', () => {
  for (const [iso, row] of Object.entries(REF)) for (const [b, lon] of Object.entries(row)) {
    const got = b === 'Asc' ? S.lagna(new Date(iso), 51.5074, -0.1278) : S.sidereal(b, new Date(iso));
    assert.ok(Math.abs(S.diff(got, lon)) < 0.01, `${iso} ${b}: ${got} vs ${lon}`);
  }
});
test('historic time zones, including summer time', () => {
  assert.equal(fromLocal(1990, 7, 1, 12, 0, 'Europe/London').toISOString(), '1990-07-01T11:00:00.000Z');
  assert.equal(fromLocal(1990, 7, 1, 12, 0, 'Asia/Kolkata').toISOString(), '1990-07-01T06:30:00.000Z');
});
test('dashas total 120 years, nest exactly and cover the birth', () => {
  const c = natal(demo), all = mahadashas(c);
  assert.ok(all[0].start <= c.at && c.at < all[0].end);
  assert.ok(Math.abs((all[8].end - all[0].start) / S.DAY - 120 * 365.25) < 0.01);
  assert.equal(+antardashas(all[2]).at(-1).end, +all[2].end);
  assert.ok(dashaAt(c, new Date()).praty);
});
test('human design tables are complete', () => {
  assert.equal(CHANNELS.length, 36);
  assert.equal(new Set(Object.values(CENTRES).flat()).size, 64);
  assert.equal(Object.keys(humanDesign(demo).person).length, 13);
});
test('numerology', () => {
  assert.equal(core(demo).mulank, 6);
  assert.equal(core(demo).life, 8);
  assert.equal(core(demo).name.n, 5); // 20 + 30 = 50
  assert.deepEqual(cycles(demo, { y: 2027, m: 1, d: 1 }), { year: 9, month: 1, day: 2, universal: 4 });
});
test('link round trip, and bad links are refused', () => {
  assert.deepEqual(P.decode(P.encode(demo)), demo);
  assert.equal(P.decode('nonsense'), null);
  assert.equal(P.decode(P.encode({ ...demo, z: 'Not/AZone' })), null);
});
test('a month of guidance has text for every day', () => {
  const m = G.span(natal(demo), demo, new Date('2027-01-01T00:00Z'), 'Australia/Melbourne', 30);
  assert.equal(m.days.length, 30);
  assert.ok(m.days.every(d => d.text.t && d.tara.n && d.vara && d.text.eg && d.text.menu.length));
  assert.ok(m.events.some(e => e.title === 'Mars goes retrograde'));
});
test('the working shown for numerology ends in the number used, for every day of a year', () => {
  for (const birth of ['1990-01-15', '1988-12-29', '2000-07-04']) for (let i = 0; i < 366; i++) {
    const t = new Date(Date.UTC(2028, 0, 1 + i)), on = { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }, p = { ...demo, d: birth }, c = cycles(p, on), s = sums(p, on);
    for (const k of ['year', 'month', 'day']) {
      assert.equal(+s[k].match(/(\d+)$/)[1], c[k]);
      for (const step of s[k].split(', then ')) if (step.includes('=')) { const [a, b] = step.split(' = '); assert.equal(a.split(' + ').reduce((x, y) => x + +y, 0), +b); }
    }
  }
});
test('new and full Moons are read against the chart', () => {
  const c = natal(demo), list = G.moons(c, humanDesign(demo), new Date('2027-01-01T00:00Z'), new Date('2028-01-01T00:00Z'));
  assert.ok(list.length >= 24 && list.length <= 26);
  assert.ok(list.every(e => e.text.full && e.house >= 1 && e.house <= 12 && e.near.every(x => x.orb <= 7)));
  assert.equal(list.find(e => e.kind === 'full').date.toISOString().slice(0, 13), '2027-01-22T12');
});
