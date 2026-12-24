// The sky above the Observatory: the tree Nova's stardust is spent on.
//
// Every star is plain data. `effect` is a record, never code: Nova adds the
// effects up into numbers on state (src/nova.js, refresh) and the worlds read
// those numbers. The page, the simulator and any balance script all read this
// one list.
//
// The tree has one start at the bottom. A trunk leads to a hub; from there a
// path runs up the middle past four small general wheels, and an arm runs out
// to each side. An arm ends in a fork with a big star of its own and a large
// wheel for each of its three worlds. A wheel is a ring of small stars with a
// big one in the middle, reached last. New worlds will go at the very top.
//
// x and y are in the sky picture's own units, drawn bottom to top. `links`
// names the stars it can be reached from; START can always be bought.
//
// kind: travel (small, adds up), notable (big, changes one rule), lock (a
// challenge in one world; beating it makes that world play itself for good).
//
// effect keys: pace (worlds run this many times faster; every world, or only
// those in `worlds`), cheap (Atlas upgrades cost this many times less), scope
// (telescopes this many times faster), light (all starlight times this), flag
// (a named rule, read where it applies), or a world's name with that world's
// own numbers (WORLD_STARS).

export const SKY_W = 1600;
export const SKY_H = 1010;
export const START = 'start';

/** What a star costs, by kind. */
export const COST = { travel: 1, notable: 3, lock: 2 };

const pct = (v) => `${+(v * 100).toFixed(1)}%`;

/** The numbers a world's own stars change: how each adds up, and what one star says. */
export const WORLD_STARS = {
  cinder: {
    kindling: { start: 1, text: (v) => `Kindling gives ${v}× heat.` },
    ash: { start: 1, text: (v) => `Ash gain ×${v}.` },
    embers: { start: 1, text: (v) => `Embers build ${v}× faster.` },
    glass: { start: 1, text: (v) => `Glass gain ×${v}.` },
    bed: { start: 0, text: (v) => `Ash bed power +${v}.` },
    flue: { start: 0, text: (v) => `Each flue strengthens your bellows by +${pct(v)}.` },
  },
  tidewater: {
    salt: { start: 1, text: (v) => `Salt ×${v}.` },
    drift: { start: 1, text: (v) => `Driftwood gain ×${v}.` },
    kelp: { start: 1, text: (v) => `Kelp grows ${v}× faster.` },
    pool: { start: 1, text: (v) => `Pools hold ${v}× as much.` },
    moon: { start: 0, text: (v) => `Each moon level multiplies tides by +${v}.` },
  },
  grove: {
    sap: { start: 1, text: (v) => `Sap ×${v}.` },
    seed: { start: 1, text: (v) => `Seed set ×${v}.` },
    age: { start: 1, text: (v) => `The forest ages ${v}× faster.` },
    loam: { start: 1, text: (v) => `Loam gain ×${v}.` },
    room: { start: 0, text: (v) => `Each root level multiplies room by +${v}.` },
  },
  clockwork: {
    ticks: { start: 1, text: (v) => `Ticks ×${v}.` },
    spring: { start: 1, text: (v) => `Spring gain ×${v}.` },
    wear: { start: 1, text: (v) => `Wear-in builds ${v}× faster.` },
    idler: { start: 0, text: (v) => `Idlers raise their neighbours' multipliers by a further +${v} power.` },
    step: { start: 0, text: (v) => `Each gear level makes its gear a further +${pct(v)} stronger.` },
  },
  hollow: {
    crystal: { start: 1, text: (v) => `Crystal ×${v}.` },
    geode: { start: 1, text: (v) => `Geode gain ×${v}.` },
    pressure: { start: 1, text: (v) => `Pressure builds ${v}× faster.` },
    facets: { start: 0, text: (v) => `+${v} facet.` },
    bed: { start: 0, text: (v) => `Geode power +${v}.` },
  },
  stormfront: {
    charge: { start: 1, text: (v) => `Charge ×${v}.` },
    fulg: { start: 1, text: (v) => `Fulgurite gain ×${v}.` },
    tension: { start: 1, text: (v) => `Tension builds ${v}× faster.` },
    hold: { start: 0, text: (v) => `Breaking point +${v} seconds.` },
    power: { start: 0, text: (v) => `Tension power +${v}.` },
  },
};

export const NAMES = { cinder: 'Cinder', tidewater: 'Tidewater', grove: 'Grove', clockwork: 'Clockwork', hollow: 'Hollow', stormfront: 'Stormfront' };

const travel = (id, x, y, from, effect) => ({ id, x: Math.round(x), y: Math.round(y), kind: 'travel', links: [from], effect });

/** A path of small stars, each linked to the one before. */
function path(prefix, from, points, effect) {
  return points.map(([x, y], i) => travel(prefix + (i + 1), x, y, i ? prefix + i : from, effect));
}

/** A wheel: small stars round a ring, starting nearest `from`, then the big star in the middle. */
function wheel(prefix, from, [cx, cy], r, turn, effects, big) {
  const a0 = Math.atan2(from.y - cy, from.x - cx);
  const step = (turn * Math.PI * 2) / effects.length;
  const ring = effects.map((effect, i) => travel(prefix + (i + 1), cx + Math.cos(a0 + i * step) * r, cy + Math.sin(a0 + i * step) * r, i ? prefix + i : from.id, effect));
  return [...ring, { ...big, x: cx, y: cy, kind: 'notable', links: [ring[ring.length - 1].id] }];
}

/** The way from a fork to a world: small stars that speed that world up, its lock beside the last of them, then its wheel. */
function world(id, prefix, from, points, lock, centre, turn, effects, big, text) {
  const way = path(prefix + 'w', from, points, { pace: 1.05, worlds: [id] });
  const last = way[way.length - 1];
  return [
    ...way,
    { id: 'lock_' + id, x: lock[0], y: lock[1], kind: 'lock', world: id, name: `${NAMES[id]}'s lock`, links: [last.id], effect: {}, text: `${text} ${NAMES[id]} then plays itself, for good.` },
    ...wheel(prefix, last, centre, 84, turn, effects.map((e) => ({ [id]: e })), big),
  ];
}

const ALL = { pace: 1.03 };
const LEFT = { pace: 1.05, worlds: ['cinder', 'tidewater', 'grove'] };
const RIGHT = { pace: 1.05, worlds: ['clockwork', 'hollow', 'stormfront'] };
const five = (effect) => Array(5).fill(effect);
const flip = (points) => points.map(([x, y]) => [1600 - x, y]);

// Four stars, so a first Nova at thirty stars (10 stardust) can pay for the nearest lock.
const ARM = [[716, 824], [630, 790], [546, 746], [462, 690]];
const trunk = path('s', START, [[800, 946], [800, 898], [800, 850]], ALL);
const middle = path('m', 's3', [[800, 796], [800, 744], [800, 692]], ALL);
const first = { id: 'first', x: 800, y: 632, kind: 'notable', name: 'First light', links: ['m3'], effect: { pace: 1.15 } };
const upper = path('u', 'first', [[800, 568], [800, 512], [800, 456]], ALL);
const second = { id: 'second', x: 800, y: 396, kind: 'notable', name: 'Second light', links: ['u3'], effect: { flag: 'secondLight' }, text: '+1 charge.' };
const top = path('h', 'second', [[800, 334], [800, 278], [800, 222]], ALL);

export const NODES = [
  ...trunk,
  ...middle,
  first,
  ...wheel('a', first, [676, 526], 72, 1, five({ cheap: 1.5 }),
    { id: 'maps', name: 'Old maps', effect: { flag: 'oldMaps' }, text: 'You always own Cartographer.' }),
  ...wheel('t', first, [924, 526], 72, -1, five({ scope: 1.1 }),
    { id: 'memory', name: 'Star memory', effect: { flag: 'starMemory' }, text: 'The first star of each constellation needs no sightings, only the world shining.' }),
  ...upper,
  second,
  ...wheel('b', second, [676, 290], 72, 1, five({ light: 1.25 }),
    { id: 'longday', name: 'Long day', effect: { flag: 'longDay' }, text: 'Starlight is soft capped after 4 hours instead of 1.' }),
  ...wheel('f', second, [924, 290], 72, -1, five({ scope: 1.1 }),
    { id: 'wide', name: 'Wide field', effect: { flag: 'wideField' }, text: 'Worlds no telescope is on gather sightings at a tenth of the rate.' }),
  ...top,
  { id: 'fixed', x: 800, y: 160, kind: 'notable', name: 'Fixed stars', links: ['h3'], effect: { flag: 'fixedStars' },
    text: 'Telescopes are 10× faster, but one you move has to stay there for an hour.' },

  ...path('l', 's3', ARM, LEFT),
  { id: 'dawn', x: 392, y: 654, kind: 'notable', name: 'Dawn', links: ['l4'], effect: { flag: 'dawn' }, text: 'You always own Dawn side.' },
  ...world('cinder', 'c', 'l4', [[424, 768]], [500, 822], [376, 886], -1, [
    { kindling: 1.25 }, { ash: 1.5 }, { embers: 1.25 }, { bed: 0.01 }, { flue: 0.003 }, { glass: 1.5 }, { kindling: 1.25 }, { ash: 1.5 }, { embers: 1.25 },
  ], { id: 'banked', name: 'Banked fire', effect: { flag: 'bankedFire' }, text: "Burning down only halves the embers' building time." },
  'Reach 4,900°C with only 3 Ash upgrades working at a time, no smelting, and no help from outside Cinder.'),
  ...world('tidewater', 'd', 'l4', [[330, 712], [258, 708]], [292, 630], [142, 772], -1, [
    { salt: 1.25 }, { drift: 1.5 }, { kelp: 1.25 }, { moon: 0.01 }, { pool: 2 }, { salt: 1.25 }, { drift: 1.5 }, { kelp: 1.25 }, { moon: 0.01 },
  ], { id: 'kelpwood', name: 'Old kelp', effect: { flag: 'oldKelp' }, text: 'Storms leave at least half of your kelp.' },
  'Leave 2e13 salt in a single tide, with only 10 tides. Every 5 stars of its wheel add a tide.'),
  ...world('grove', 'g', 'l4', [[420, 590], [366, 532]], [452, 502], [262, 424], 1, [
    { sap: 1.25 }, { seed: 1.5 }, { age: 1.25 }, { room: 0.01 }, { loam: 1.5 }, { sap: 1.25 }, { seed: 1.5 }, { age: 1.25 }, { room: 0.01 },
  ], { id: 'openwood', name: 'Open wood', effect: { flag: 'openWood' }, text: 'The forest ages while at least 70% full.' },
  'Grow a forest of 1e45 trees in only 10 seasons. Every 5 stars of its wheel add a season.'),

  ...path('r', 's3', flip(ARM), RIGHT),
  { id: 'dusk', x: 1208, y: 654, kind: 'notable', name: 'Dusk', links: ['r4'], effect: { flag: 'dusk' }, text: 'You always own Dusk side.' },
  ...world('stormfront', 'z', 'r4', flip([[424, 768]]), [1100, 822], [1224, 886], 1, [
    { charge: 1.25 }, { fulg: 1.5 }, { tension: 1.1 }, { power: 0.02 }, { hold: 5 }, { charge: 1.25 }, { fulg: 1.5 }, { tension: 1.1 }, { power: 0.02 },
  ], { id: 'rod', name: 'Lightning rod', effect: { flag: 'lightningRod' }, text: 'Strikes on the ground count for the mast as well.' },
  'Land a strike of 1e30 with only 10 strikes. Every 5 stars of its wheel add a strike.'),
  ...world('hollow', 'o', 'r4', flip([[330, 712], [258, 708]]), [1308, 630], [1458, 772], 1, [
    { crystal: 1.25 }, { geode: 1.5 }, { pressure: 1.25 }, { facets: 1 }, { bed: 0.01 }, { crystal: 1.25 }, { geode: 1.5 }, { pressure: 1.25 }, { facets: 1 },
  ], { id: 'seedling', name: 'Another seed', effect: { flag: 'morePick' }, text: 'Pick one more node in the first row, up to 3.' },
  'Carve a lattice worth ×100,000,000 with only 28 facets. Every 5 stars of its wheel add 2 facets.'),
  ...world('clockwork', 'k', 'r4', flip([[420, 590], [366, 532]]), [1148, 502], [1338, 424], -1, [
    { ticks: 1.25 }, { spring: 1.5 }, { wear: 1.25 }, { idler: 0.01 }, { step: 0.005 }, { ticks: 1.25 }, { spring: 1.5 }, { wear: 1.25 }, { idler: 0.01 },
  ], { id: 'worn', name: 'Well worn', effect: { flag: 'wellWorn' }, text: 'Rewinding only halves the wear-in time.' },
  'Build a train worth ×30,000,000 read forwards and backwards. Every 5 stars of its wheel lower that by a third.'),
];

export const NODE = Object.fromEntries(NODES.map((n) => [n.id, n]));
export const LOCKS = ['cinder', 'tidewater', 'grove', 'clockwork', 'hollow', 'stormfront'].map((w) => NODE['lock_' + w]);

/** The stars of a world's own wheel, the big one last. */
export const WHEEL = Object.fromEntries(LOCKS.map(({ world: w }) => {
  const small = NODES.filter((n) => n.effect[w]).map((n) => n.id);
  return [w, [...small, NODES.find((n) => n.kind === 'notable' && n.links[0] === small[small.length - 1]).id]];
}));

/** How much easier a world's own wheel makes its lock: 1 for every 5 of its stars. */
export function lockHelp(nodes, w) {
  return Math.floor(WHEEL[w].filter((id) => nodes[id]).length / 5);
}

const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} run` : `${names[0]} runs`);

/** What a star does, written out, since small ones have no text of their own. */
export function nodeText(n) {
  if (n.text) return n.text;
  const e = n.effect;
  if (e.pace && e.worlds) return `${list(e.worlds.map((w) => NAMES[w]))} ${e.pace}× faster.`;
  if (e.pace) return `Every world runs ${e.pace}× faster.`;
  if (e.cheap) return `Atlas upgrades cost ${e.cheap}× less.`;
  if (e.scope) return `Telescopes ${e.scope}× faster.`;
  if (e.light) return `All starlight ×${e.light}.`;
  for (const [w, stats] of Object.entries(WORLD_STARS)) {
    if (e[w]) return Object.entries(e[w]).map(([k, v]) => stats[k].text(v)).join(' ');
  }
  return '';
}
