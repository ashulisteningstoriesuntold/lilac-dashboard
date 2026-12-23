// The three drawings: sky wheel, North Indian chart, bodygraph.
import { norm, signOf, houseFrom } from './sky.js';
import { SHORT, SIGNS, HOUSE } from './text.js';
import { CENTRES, CHANNELS } from './design.js';

const f = n => n.toFixed(1);
export function moon(cx, cy, r, angle) {
  const wax = angle < 180, k = Math.cos(angle * Math.PI / 180), rx = f(Math.abs(k) * r);
  const outer = wax ? 1 : 0, inner = (k > 0) === wax ? 0 : 1;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" class="moon-dark"/><path class="moon-lit" d="M${cx} ${cy - r}A${r} ${r} 0 0 ${outer} ${cx} ${cy + r}A${rx} ${r} 0 0 ${inner} ${cx} ${cy - r}"/>`;
}
const spread = (pts, gap) => { // nudge labels apart around a circle
  const a = pts.map(p => ({ ...p, at: p.lon })).sort((x, y) => x.at - y.at);
  for (let k = 0; k < 60; k++) for (let i = 0; i < a.length; i++) {
    const p = a[i], q = a[(i + 1) % a.length], d = norm(q.at - p.at);
    if (p !== q && d < gap) { p.at = norm(p.at - (gap - d) / 2); q.at = norm(q.at + (gap - d) / 2); }
  }
  return a;
};
export function wheel(chart, now, angle) {
  const C = 250, asc = chart.asc.sign * 30;
  const xy = (lon, r) => { const t = (180 - norm(lon - asc)) * Math.PI / 180; return [f(C + r * Math.cos(t)), f(C + r * Math.sin(t))]; };
  let s = `<circle cx="250" cy="250" r="244" class="w0"/><circle cx="250" cy="250" r="204" class="w1"/><circle cx="250" cy="250" r="146" class="w2"/><circle cx="250" cy="250" r="88" class="w3"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = xy(i * 30, 88), [x2, y2] = xy(i * 30, 244), [tx, ty] = xy(i * 30 + 15, 224);
    s += `<path class="spoke" d="M${x1} ${y1}L${x2} ${y2}"/><text class="sg" x="${tx}" y="${ty}">${SIGNS[i].slice(0, 3)}</text>`;
  }
  for (const p of spread(now, 13)) { const [x, y] = xy(p.at, 175), [a, b] = xy(p.lon, 201); s += `<circle class="tick" cx="${a}" cy="${b}" r="3"/><circle class="pn" cx="${x}" cy="${y}" r="16"/><text class="pnt" x="${x}" y="${y}">${SHORT[p.body]}</text>`; }
  for (const p of spread(Object.values(chart.planets).filter(q => !['Uranus', 'Neptune', 'Pluto'].includes(q.name)).map(q => ({ body: q.name, lon: q.lon })), 17)) { const [x, y] = xy(p.at, 118); s += `<text class="pb" x="${x}" y="${y}">${SHORT[p.body]}</text>`; }
  return `<svg class="wheel" viewBox="0 0 500 500" role="img" aria-label="Sky wheel: planets now on the outer ring, your birth planets on the inner ring, today's Moon in the centre">${s}${moon(250, 250, 58, angle)}</svg>`;
}

const POLY = [, '150,0 225,75 150,150 75,75', '0,0 150,0 75,75', '0,0 75,75 0,150', '0,150 75,75 150,150 75,225', '0,150 75,225 0,300', '0,300 75,225 150,300', '150,150 225,225 150,300 75,225', '150,300 225,225 300,300', '300,300 225,225 300,150', '300,150 225,225 150,150 225,75', '300,150 225,75 300,0', '300,0 225,75 150,0'];
const MID = [, [150, 70], [75, 24], [24, 75], [75, 145], [24, 225], [75, 276], [150, 220], [225, 276], [276, 225], [225, 145], [276, 75], [225, 24]];
const SIGNAT = [, [150, 138], [75, 62], [62, 75], [138, 150], [62, 225], [75, 240], [150, 163], [225, 240], [239, 225], [163, 150], [239, 75], [225, 62]];
export function north(first, bodies, picked) {
  let s = '';
  for (let h = 1; h <= 12; h++) {
    const here = bodies.filter(b => houseFrom(b.sign, first) === h), sign = (first + h - 1) % 12;
    const side = [3, 5, 9, 11].includes(h), per = side ? 1 : [2, 6, 8, 12].includes(h) ? 4 : 3;
    const rows = []; for (let i = 0; i < here.length; i += per) rows.push(here.slice(i, i + per).map(b => SHORT[b.name] + (b.retro ? '(R)' : '')).join(' '));
    const [x, y] = MID[h], [a, b] = SIGNAT[h];
    s += `<g class="hs${picked === h ? ' on' : ''}" data-house="${h}" tabindex="0" role="button" aria-label="House ${h}, ${SIGNS[sign]}: ${HOUSE[h]}"><polygon points="${POLY[h]}"/><text class="sn" x="${a}" y="${b}">${sign + 1}</text>${rows.map((r, i) => `<text class="pl" x="${x}" y="${f(y + (i - (rows.length - 1) / 2) * 15)}">${r}</text>`).join('')}</g>`;
  }
  return `<svg class="north" viewBox="-2 -2 304 304">${s}</svg>`;
}

const G = { 64: [138,56], 61: [150,56], 63: [162,56], 47: [138,92], 24: [150,92], 4: [162,92], 17: [141,107], 11: [159,107], 43: [150,121], 62: [137,167], 23: [150,167], 56: [163,167], 16: [131,180], 20: [131,196], 35: [169,177], 12: [169,188], 45: [169,199], 31: [139,205], 8: [150,205], 33: [161,205], 1: [150,241], 7: [139,252], 13: [161,252], 10: [127,265], 25: [173,265], 15: [139,279], 46: [161,279], 2: [150,290], 21: [212,291], 51: [203,301], 26: [198,313], 40: [226,313], 48: [21,332], 57: [33,341], 44: [45,351], 50: [58,360], 32: [45,370], 28: [33,379], 18: [21,388], 36: [279,332], 22: [267,341], 37: [255,351], 6: [242,360], 49: [255,370], 55: [267,379], 30: [279,388], 5: [138,346], 14: [150,346], 29: [162,346], 34: [131,358], 27: [131,376], 59: [169,376], 42: [138,385], 3: [150,385], 9: [162,385], 53: [138,431], 60: [150,431], 52: [162,431], 54: [131,443], 38: [131,455], 58: [131,467], 19: [169,443], 39: [169,455], 41: [169,467] };
const SHAPE = { Head: '150,18 176,64 124,64', Ajna: '124,84 176,84 150,132', Throat: '123,158 177,158 177,213 123,213', G: '150,230 185,265 150,300 115,265', Heart: '212,279 236,321 188,321', Spleen: '12,318 72,360 12,402', 'Solar Plexus': '288,318 228,360 288,402', Sacral: '123,338 177,338 177,393 123,393', Root: '123,423 177,423 177,477 123,477' };
export function bodygraph(hd, sky = new Set()) {
  const P = new Set(Object.values(hd.person).map(x => x.gate)), D = new Set(Object.values(hd.design).map(x => x.gate));
  const seg = (g, [x1, y1], [x2, y2]) => { const c = P.has(g) && D.has(g) ? 'both' : P.has(g) ? 'per' : D.has(g) ? 'des' : sky.has(g) ? 'sky' : 'no'; return `<path class="ch ${c}" d="M${x1} ${y1}L${x2} ${y2}"/>`; };
  let lines = '', on = '';
  for (const [a, b] of CHANNELS) { const A = G[a], B = G[b], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; for (const [g, q] of [[a, A], [b, B]]) { const s = seg(g, q, m); s.includes('no"') ? lines += s : on += s; } }
  const shapes = Object.keys(CENTRES).map(c => `<polygon class="ce${hd.defined.has(c) ? ' def' : ''}" points="${SHAPE[c]}"><title>${c}: ${hd.defined.has(c) ? 'defined' : 'open'}</title></polygon>`).join('');
  const nums = Object.keys(G).map(g => `<text class="gt${hd.gates.has(+g) ? ' has' : ''}${hd.defined.has(Object.keys(CENTRES).find(c => CENTRES[c].includes(+g))) ? ' in' : ''}" x="${G[g][0]}" y="${G[g][1]}">${g}</text>`).join('');
  return `<svg class="body" viewBox="0 8 300 480" role="img" aria-label="Your human design bodygraph">${lines}${on}${shapes}${nums}</svg>`;
}
