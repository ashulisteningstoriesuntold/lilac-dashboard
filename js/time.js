// Local clock time in a named zone <-> a moment. Uses the browser's own zone history.
export function offsetMin(date, zone) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(date).map(x => [x.type, +x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(+date / 1000) * 1000) / 60000);
}
export function fromLocal(y, m, d, h, min, zone) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  let t = guess - offsetMin(new Date(guess), zone) * 60000;
  t = guess - offsetMin(new Date(t), zone) * 60000;
  return new Date(t);
}
export function localParts(date, zone) {
  const x = new Date(+date + offsetMin(date, zone) * 60000);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), wd: x.getUTCDay() };
}
/** Start of the local day n days from the one containing date. */
export function dayStart(date, zone, n = 0) {
  const p = localParts(date, zone);
  const x = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
  return fromLocal(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), 0, 0, zone);
}
export const dayNoon = (date, zone, n = 0) => new Date(+dayStart(date, zone, n) + 43200000);
export const fmt = (date, zone, o) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, ...o }).format(date);
export const time = (date, zone) => new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(date);
export const dm = (date, zone) => fmt(date, zone, { day: 'numeric', month: 'short' });
export const wdm = (date, zone) => fmt(date, zone, { weekday: 'short', day: 'numeric', month: 'short' });
export const my = (date, zone) => fmt(date, zone, { month: 'short', year: 'numeric' });
