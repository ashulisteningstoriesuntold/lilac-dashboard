// Small saved things: ticks, how a Moon felt, the chat. Kept in this browser, and also in the
// page's own private storage when the hub runs inside Claude.
const KEY = 'lilac-saved';
let data = {}, db = null, base = '';
const touched = new Set(), busy = new Map(), listeners = new Set();
try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} };

export const get = name => data[name];
export const all = prefix => Object.entries(data).filter(([k]) => k.startsWith(prefix));
export const onChange = f => { listeners.add(f); };
export function set(name, value) { data[name] = value; touched.add(name); keep(); push(name); }

// One write at a time for each document. The newest value wins.
async function push(name) {
  if (!db) return;
  if (busy.has(name)) { busy.set(name, true); return; }
  busy.set(name, false);
  try { await db.doc(`${base}/${name}`).set(data[name]); } catch {}
  const again = busy.get(name); busy.delete(name);
  if (again) push(name);
}

export async function connect() {
  if (!window.claude?.use) return;
  try {
    const [d, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = d && user && await user.id();
    if (!id) return;
    base = `data/users/${id}`;
    let first = true;
    d.collection(base).onSnapshot(snap => {
      if (snap.metadata.fromCache && first) return;
      for (const x of snap.docs) if (!(first && touched.has(x.id)) && !busy.has(x.id)) data[x.id] = structuredClone(x.data());
      keep();
      if (first) { first = false; db = d; touched.forEach(push); }
      listeners.forEach(f => f());
    }, () => { db = null; });
  } catch {}
}
