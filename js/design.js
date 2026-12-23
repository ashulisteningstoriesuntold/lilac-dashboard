// Human Design: 26 activations, centres, channels, type.
import * as S from './sky.js';
import { birthMoment } from './chart.js';

const WHEEL = [41,19,13,49,30,55,37,63,22,36,25,17,21,51,42,3,27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60];
export const CENTRES = {
  Head: [64,61,63], Ajna: [47,24,4,17,43,11], Throat: [62,23,56,16,20,31,8,33,45,35,12], G: [1,13,25,46,2,15,10,7],
  Heart: [21,40,26,51], 'Solar Plexus': [6,37,22,36,30,55,49], Sacral: [5,14,29,59,9,3,42,27,34], Spleen: [48,57,44,50,32,28,18], Root: [53,60,52,19,39,41,58,38,54],
};
export const CHANNELS = [[64,47],[61,24],[63,4],[17,62],[43,23],[11,56],[16,48],[20,57],[20,34],[20,10],[31,7],[8,1],[33,13],[45,21],[35,36],[12,22],[10,34],[10,57],[15,5],[2,14],[29,46],[25,51],[34,57],[27,50],[59,6],[26,44],[40,37],[32,54],[28,38],[18,58],[19,49],[39,55],[41,30],[42,53],[3,60],[9,52]];
export const centreOf = g => Object.keys(CENTRES).find(c => CENTRES[c].includes(g));
const BODIES = ['Sun', 'Earth', 'North Node', 'South Node', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const RAC = { Sphinx: [1,2,7,13], 'the Vessel of Love': [10,15,25,46], Explanation: [4,49,23,43], Contagion: [8,14,29,30], Eden: [6,36,11,12], Rulership: [22,47,26,45], Service: [17,18,58,52], Tension: [21,48,38,39], Penetration: [51,57,54,53], Laws: [3,50,60,56], 'the Unexpected': [27,28,31,41], 'the Four Ways': [19,33,24,44], 'the Sleeping Phoenix': [20,34,55,59], Planning: [9,16,37,40], Consciousness: [5,35,63,64], Maya: [32,42,61,62] };

export function gateAt(lon) {
  const x = S.norm(lon - 302), g = x / 5.625, l = (g % 1) * 6, c = (l % 1) * 6, t = (c % 1) * 6;
  return { gate: WHEEL[Math.floor(g)], line: Math.floor(l) + 1, colour: Math.floor(c) + 1, tone: Math.floor(t) + 1 };
}
export function activations(date) {
  return Object.fromEntries(BODIES.map(b => {
    const lon = b === 'Earth' ? S.tropical('Sun', date) + 180 : b === 'North Node' ? S.trueNode(date) : b === 'South Node' ? S.trueNode(date) + 180 : S.tropical(b, date);
    return [b, gateAt(lon)];
  }));
}

export function humanDesign(p) {
  const at = birthMoment(p);
  const designAt = S.sunReaches(S.norm(S.tropical('Sun', at) - 88), new Date(+at - 100 * S.DAY), 20);
  const person = activations(at), design = activations(designAt);
  const gates = new Set([...Object.values(person), ...Object.values(design)].map(x => x.gate));
  const channels = CHANNELS.filter(([a, b]) => gates.has(a) && gates.has(b));
  const link = channels.map(c => c.map(centreOf));
  const defined = new Set(link.flat());
  const groups = []; const seen = new Set();
  for (const c of defined) if (!seen.has(c)) {
    const g = new Set([c]); let grew = true;
    while (grew) { grew = false; for (const [a, b] of link) if (g.has(a) !== g.has(b)) { g.add(a).add(b); grew = true; } }
    g.forEach(x => seen.add(x)); groups.push(g);
  }
  const has = c => defined.has(c);
  const motorThroat = groups.some(g => g.has('Throat') && ['Heart', 'Solar Plexus', 'Sacral', 'Root'].some(m => g.has(m)));
  const type = !defined.size ? 'Reflector' : has('Sacral') ? (motorThroat ? 'Manifesting Generator' : 'Generator') : motorThroat ? 'Manifestor' : 'Projector';
  const joined = (a, b) => link.some(l => l.includes(a) && l.includes(b));
  const authority = has('Solar Plexus') ? 'Emotional' : has('Sacral') ? 'Sacral' : has('Spleen') ? 'Splenic' : has('Heart') ? 'Ego' : joined('G', 'Throat') ? 'Self-projected' : type === 'Reflector' ? 'Lunar' : 'Mental';
  const profile = `${person.Sun.line}/${design.Sun.line}`;
  const four = [person.Sun, person.Earth, design.Sun, design.Earth].map(x => x.gate);
  const angle = profile === '4/1' ? 'Juxtaposition' : ['1/3','1/4','2/4','2/5','3/5','3/6','4/6'].includes(profile) ? 'Right Angle' : 'Left Angle';
  const cname = angle === 'Right Angle' && Object.keys(RAC).find(k => RAC[k].includes(four[0]));
  const ds = design.Sun, left = ds.tone <= 3;
  return {
    at, designAt, person, design, gates, channels, defined, type, authority, profile,
    definition: ['None', 'Single', 'Split', 'Triple split', 'Quadruple split'][groups.length],
    cross: `${angle} Cross${cname ? ` of ${cname === 'Sphinx' ? 'the Sphinx' : cname}` : ''} (${four[0]}/${four[1]} | ${four[2]}/${four[3]})`,
    digestion: [['Consecutive','Alternating'],['Open taste','Closed taste'],['Hot thirst','Cold thirst'],['Calm touch','Nervous touch'],['High sound','Low sound'],['Direct light','Indirect light']][ds.colour - 1][left ? 0 : 1],
    sense: ['Smell', 'Taste', 'Outer vision', 'Inner vision', 'Feeling', 'Touch'][ds.tone - 1],
    motivation: ['Fear', 'Hope', 'Desire', 'Need', 'Guilt', 'Innocence'][person.Sun.colour - 1],
    perspective: ['Survival', 'Possibility', 'Power', 'Wanting', 'Probability', 'Personal'][person['North Node'].colour - 1],
    environment: ['Caves', 'Markets', 'Kitchens', 'Mountains', 'Valleys', 'Shores'][design['North Node'].colour - 1],
  };
}

/** What the sky adds to a design now: gates lit, and channels it completes. */
export function designToday(hd, date) {
  const now = activations(date), sky = new Set(Object.values(now).map(x => x.gate));
  const bridged = CHANNELS.filter(([a, b]) => !(hd.gates.has(a) && hd.gates.has(b)) && (hd.gates.has(a) || sky.has(a)) && (hd.gates.has(b) || sky.has(b)) && (hd.gates.has(a) || hd.gates.has(b)));
  return { now, bridged: bridged.map(([a, b]) => hd.gates.has(a) ? { yours: a, sky: b } : { yours: b, sky: a }) };
}
