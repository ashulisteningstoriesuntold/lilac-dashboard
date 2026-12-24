export const root = n => { while (n > 9) n = [...String(n)].reduce((a, c) => a + +c, 0); return n; };
export const master = n => { while (n > 9 && ![11, 22, 33].includes(n)) n = [...String(n)].reduce((a, c) => a + +c, 0); return n; };
const digits = s => [...String(s)].reduce((a, c) => a + +c, 0);
// Letters to numbers, A to I as 1 to 9 and so on (Pythagorean). Chaldean is kept for comparison.
const letters = (name, keep = () => true) => [...(name || '').toLowerCase()].filter(c => c >= 'a' && c <= 'z' && keep(c)).map(c => (c.charCodeAt(0) - 97) % 9 + 1);
const vowel = c => 'aeiou'.includes(c);
const total = a => a.reduce((x, y) => x + y, 0);
const CHALDEAN = { a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3, d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8 };

/** Shows an addition the way you would do it by hand, such as "8 + 24 = 32, then 3 + 2 = 5". */
export function work(parts, reduce = root) {
  let n = total(parts), out = parts.length > 1 ? `${parts.join(' + ')} = ${n}` : `${n}`;
  while (n !== reduce(n)) { const d = [...String(n)].map(Number); n = total(d); out += `, then ${d.join(' + ')} = ${n}`; }
  return out;
}

export function core(p) {
  const [y, m, d] = p.d.split('-').map(Number);
  const mulank = root(d), life = master(master(d) + master(m) + master(digits(y)));
  const all = letters(p.n), soul = letters(p.n, vowel), outer = letters(p.n, c => !vowel(c)), chaldean = [...(p.n || '').toLowerCase()].reduce((a, c) => a + (CHALDEAN[c] || 0), 0);
  const one = a => a.length ? { n: master(total(a)), sum: work(a, master) } : null;
  const present = [...`${d}${m}${y}`].map(Number).filter(Boolean).concat(mulank, root(life));
  const a = root(m), b = root(d), c = root(y), p1 = master(a + b), p2 = master(b + c), e = 36 - root(life);
  return {
    mulank, life, name: one(all), soul: one(soul), outer: one(outer), chaldean: chaldean ? master(chaldean) : null,
    sums: { mulank: d > 9 ? work([...String(d)].map(Number)) : `the day you were born, ${d}`, life: work([master(d), master(m), master(digits(y))], master) },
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

/** The same three numbers as cycles(), with the working written out. */
export function sums(p, { y, m, d }) {
  const [, bm, bd] = p.d.split('-').map(Number), c = cycles(p, { y, m, d }), dig = n => [...String(n)].map(Number);
  return { year: work([...dig(bd), ...dig(bm), ...dig(y)]), month: work([c.year, m]), day: work([c.month, d]) };
}
