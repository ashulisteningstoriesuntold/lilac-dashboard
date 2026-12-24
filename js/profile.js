// Birth details live in the part of the link after "#". Browsers never send that part to the website.
const KEYS = ['n', 'd', 't', 'z', 'la', 'lo', 'pl', 'c'];
const STORE = 'lilac-hub';
export const encode = p => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(KEYS.map(k => p[k] ?? null))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function decode(s) {
  try {
    const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const p = Object.fromEntries(KEYS.map((k, i) => [k, a[i]]));
    return valid(p) ? p : null;
  } catch { return null; }
}
function valid(p) {
  const okNum = (x, m) => typeof x === 'number' && Math.abs(x) <= m;
  if (!/^(19|20)\d\d-\d\d-\d\d$/.test(p.d) || isNaN(Date.parse(p.d)) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.t) || !okNum(p.la, 66) || !okNum(p.lo, 180)) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: p.z }); } catch { return false; }
  return !p.c || (Array.isArray(p.c) && okNum(p.c[1], 66) && okNum(p.c[2], 180));
}
export function load() {
  const fromLink = decode(location.hash.replace(/^#(k=)?/, '').split('&')[0]);
  if (fromLink) { try { localStorage.setItem(STORE, encode(fromLink)); } catch {} return fromLink; }
  try { return decode(localStorage.getItem(STORE) || ''); } catch { return null; }
}
export const link = (p, path = '') => new URL(path, new URL(document.body.dataset.root || './', location.href)).href.split(/[?#]/)[0] + '#k=' + encode(p);
/** Where a widget's "Open my hub" goes. A link can name a private hub inside Claude with &h=. */
export const home = p => { const h = /&(?:amp;)?h=([A-Za-z0-9]+)$/.exec(location.hash); return h ? `https://claude.ai/artifact/${h[1]}` : link(p); };
export const forget = () => { try { localStorage.removeItem(STORE); } catch {} };
export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
export const theme = () => { const t = new URLSearchParams(location.search).get('theme'); if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t; };
