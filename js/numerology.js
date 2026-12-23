export const root = n => { while (n > 9) n = [...String(n)].reduce((a, c) => a + +c, 0); return n; };
export const master = n => { while (n > 9 && ![11, 22, 33].includes(n)) n = [...String(n)].reduce((a, c) => a + +c, 0); return n; };
const digits = s => [...String(s)].reduce((a, c) => a + +c, 0);
const CHALDEAN = { a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3, d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8 };

export function core(p) {
  const [y, m, d] = p.d.split('-').map(Number);
  const mulank = root(d), life = master(master(d) + master(m) + master(digits(y)));
  const name = [...(p.n || '').toLowerCase()].reduce((a, c) => a + (CHALDEAN[c] || 0), 0);
  const present = [...`${d}${m}${y}`].map(Number).filter(Boolean).concat(mulank, root(life));
  const a = root(m), b = root(d), c = root(y), p1 = master(a + b), p2 = master(b + c), e = 36 - root(life);
  return {
    mulank, life, nameSum: name, name: name ? master(name) : null,
    grid: Array.from({ length: 10 }, (_, i) => present.filter(x => x === i).length),
    pinnacles: [
      { n: p1, from: y, to: y + e }, { n: p2, from: y + e, to: y + e + 9 },
      { n: master(root(p1) + root(p2)), from: y + e + 9, to: y + e + 18 }, { n: master(a + c), from: y + e + 18, to: null },
    ],
  };
}
/** Personal year (from 1 January), month and day for a local date {y,m,d}. */
export function cycles(p, { y, m, d }) {
  const [, bm, bd] = p.d.split('-').map(Number);
  const year = root(root(bm) + root(bd) + root(y)), month = root(year + m), day = root(month + d);
  return { year, month, day, universal: root(digits(`${y}${m}${d}`)) };
}
