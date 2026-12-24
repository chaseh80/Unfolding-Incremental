// Grove's lock: ten seasons to grow the biggest forest you can. Each season all
// the sap goes into roots, canopy or seed, or you fell the forest.
//
// Felling leaves one tree, but the seed set so far makes all later sap richer.
// In the world you let a forest get old before it falls. Here there is no time
// for that: a sapling sent straight to seed and felled is worth more than the
// same seasons spent growing.
//
// The forest grows by the world's own rules, with stronger roots and canopy.
import { costAt } from '../core/scaling.js';
import { BAL, STANDS, BASE_STANDS } from '../worlds/grove.js';

export const RULES = {
  goal: 1e45, // trees
  seasons: 10,
  helpSeasons: 1,
  seconds: 20, // of the forest's own time in a season
  sap: 20, // times the usual
  room: 3, // for each root level, instead of 2
  canopy: 2, // growth for each canopy level, instead of 1.5
};

export const WAYS = ['roots', 'canopy', 'seed', 'fell'];
const STAND = Object.fromEntries(STANDS.map((p, i) => [p.id, i]));

// The price of every level, once each.
const prices = { roots: [], canopy: [] };
function level(kind, sap) {
  const list = prices[kind];
  let n = 0;
  for (;;) {
    if (list.length <= n) list.push(costAt(BAL[kind], n).toNumber());
    if (!(list[n] <= sap) || n >= 400) return n;
    n++;
  }
}

/** `most` and `seed` are this forest's; `ever` and `seeds` last through felling. */
export function start(help = 0) {
  return { max: RULES.seasons + help * RULES.helpSeasons, trees: 1, most: 1, roots: 0, canopy: 0, seed: 0, seeds: 0, ever: 1, log: [] };
}

/** The forest as it stands. */
export function look(b) {
  let stands = 0;
  while (stands < BASE_STANDS && b.most >= STANDS[stands].trees) stands++;
  const passed = (id) => stands > STAND[id];
  const roots = level('roots', b.roots);
  const canopy = level('canopy', b.canopy);
  const room = BAL.baseRoom * Math.pow(RULES.room, roots);
  const rate = Math.max(1e-12, BAL.baseRate * Math.pow(RULES.canopy, canopy) / Math.pow(BAL.slowPerRoot, roots));
  const sap = RULES.sap * (1 + b.seeds) * (passed('under') ? Math.pow(BAL.standMult, stands) : 1);
  return { stands, passed, roots, canopy, room, rate, sap, full: b.trees / room };
}

/** One season on a copy of the board. */
function season(from, way) {
  const b = { ...from };
  if (way === 'fell') return Object.assign(b, { seeds: b.seeds + b.seed, trees: 1, most: 1, roots: 0, canopy: 0, seed: 0 });
  const pieces = 4;
  for (let i = 0; i < pieces; i++) {
    const f = look(b);
    // The same S-shaped growth as the world's, worked out exactly. Written with
    // the share of the room that is full, so a very fast forest can't overflow.
    const x = (f.rate * RULES.seconds) / pieces;
    const share = b.trees / f.room;
    const time = (f.room / f.rate) * (x > 40 ? x + Math.log(share) : Math.log1p(share * Math.expm1(x)));
    b.trees = Math.min(f.room, f.room / (1 + (1 / share - 1) * Math.exp(-x)));
    const sap = time * f.sap;
    if (way === 'roots') b.roots += sap * (f.passed('thicket') ? 2 : 1);
    else if (way === 'canopy') b.canopy += sap * (f.passed('deer') ? 3 : 1);
    else b.seed += sap * (f.passed('owl') ? 2 : 1);
    b.most = Math.max(b.most, b.trees);
  }
  b.ever = Math.max(b.ever, b.most);
  return b;
}

/** The board after a season spent that way. */
export function preview(b, way) {
  const after = season(b, way);
  return { ...after, now: look(after) };
}

export function act(b, move, way) {
  if (move !== 'season' || !WAYS.includes(way) || b.log.length >= b.max || done(b)) return false;
  if (way === 'fell' && !(b.seed > 0)) return false;
  const after = season(b, way);
  Object.assign(b, after, { log: [...b.log, { way, trees: after.trees }] });
  return true;
}

export const done = (b) => b.ever >= RULES.goal;
export const lost = (b) => !done(b) && b.log.length >= b.max;
