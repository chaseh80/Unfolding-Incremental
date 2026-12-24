// Nova, the reset above Eclipse. It opens at 30 stars charted.
//
// A Nova wipes everything below it: every world, the Atlas, corona and all it
// bought, the Observatory's sightings, stars, lenses and instruments. What is
// kept is stardust, the tree in the sky (src/sky.js) and the stardust
// upgrades. The game starts again at Cinder with whatever those give.
//
// Stardust depends only on how far the run got (stars charted, and past the
// last star, corona found), and nothing multiplies it. It is spent on tree
// nodes, each dearer than the last, and on stardust upgrades. The tree can be
// refunded at a Nova; stardust upgrades are kept for good.
import { D } from './core/num.js';
import { emit } from './core/events.js';
import * as eclipse from './eclipse.js';
import * as observatory from './observatory.js';
import { NODES, NODE, LOCKS, START, COST, WORLD_STARS, lockHelp } from './sky.js';
import { BOARDS } from './locks/index.js';
import * as cinder from './worlds/cinder.js';
import { newRun } from './splits.js';

export const BAL = {
  opensAt: 30, // stars charted
  dustBase: 10, // stardust for a Nova at exactly opensAt stars
  dustGrowth: 1.2, // times as much for each star past that
  allStars: 48, // past this, each doubling of corona found counts as a star
  fixedMult: 10, // what Fixed stars multiplies sightings by
  fixedLock: 3600, // seconds a moved telescope stays put with Fixed stars
  wideShare: 0.1, // what Wide field gives an unwatched world, of the watched rate
  clearMult: 1.25, // sightings per level of Clear skies, the starlight upgrade
  clearCost: 1e12, // starlight for the first level of Clear skies
  clearGrowth: 10,
  autoChoices: [1, 2, 5, 10], // how big a gain a self-playing world can be told to wait for
  holdChoices: [1, 2, 5, 10], // breaking points a self-playing Stormfront holds an aimed strike for
};

// Goes up when the tree changes shape. A save from another tree gets its
// stardust back (upgradeSave).
const TREE = 3;


// Bought with stardust, kept for good. `grow` makes one repeatable.
export const UPGRADES = [
  { id: 'clear', name: 'Clear skies', cost: 5, text: 'Unlocks a repeatable Atlas upgrade that multiplies sightings by 1.25.' },
  { id: 'charge', name: 'First charge', cost: 10, text: '+1 charge.' },
  { id: 'lenses', name: 'Remembered lenses', cost: 20, text: 'Lenses are kept through a Nova.' },
  { id: 'nebula', name: 'Nebula', cost: 3, grow: 3, text: 'Telescopes are 1.2× faster per level.' },
  { id: 'remnant', name: 'Remnant', cost: 5, grow: 4, text: 'Every world runs 1.05× faster per level.' },
];
const UP = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

export function defaults() {
  return {
    dust: D(0),
    total: D(0), // all stardust ever gathered
    count: 0,
    time: 0, // seconds since the last Nova
    lastTime: 0,
    nodes: {}, // tree nodes owned: id -> how many (more than 1 only for edge nodes)
    treeSpent: D(0), // stardust in the tree, refunded by a respec
    respec: false, // refund the tree at the next Nova
    up: {}, // stardust upgrades: id -> level
    tree: TREE,
    trial: '', // the world whose lock is being tried now
    board: {}, // its board, for the locks that have one (src/locks)
    won: '', // the world whose beaten board is still being looked at
    trialTime: 0, // seconds since it began
    beaten: {}, // worlds whose lock has been beaten: kept through refunds
    // How worlds that play themselves are set. `at` is how big a gain they reset for.
    auto: {
      cinder: { on: true, at: 2 },
      tidewater: { on: true, at: 2 },
      grove: { on: true, at: 2 },
      clockwork: { on: true, at: 2 },
      hollow: { on: true, at: 2 },
      stormfront: { on: true, at: 2, hold: 1 },
    },
    corona48: '', // corona found in total when the last star was charted this run
    look: 0, // seconds since the worlds that play themselves last did something
    memo: {}, // what they remember between looks (src/autoplay.js)
    // Worked out from the tree and the upgrades, read by the worlds.
    pace: 1,
    paceOf: {}, // world -> how many times faster its side of the tree makes it
    stars: {}, // world -> what its own stars add up to
    cheap: 1,
    scope: 1,
    light: 1,
    flags: {},
  };
}

// --- Stardust -----------------------------------------------------------------

/** Stars charted this run, plus the tail past the last star. */
export function depth(state) {
  const stars = observatory.totalStars(state);
  const n = state.nova;
  if (stars < BAL.allStars || !n.corona48) return stars;
  const found = state.eclipse.totalCorona;
  const at = D(n.corona48).max(1);
  return stars + Math.max(0, found.div(at).log2().toNumber());
}

export function ready(state) {
  return observatory.totalStars(state) >= BAL.opensAt;
}

/** Stardust for a Nova after this far a run. */
export function dustFor(s) {
  if (s < BAL.opensAt) return D(0);
  return D(Math.floor(BAL.dustBase * Math.pow(BAL.dustGrowth, s - BAL.opensAt) + 1e-9));
}

export function gain(state) {
  return ready(state) ? dustFor(depth(state)) : D(0);
}

/** Stars needed for the next whole stardust. */
export function nextAt(state) {
  const now = gain(state).toNumber();
  const s = BAL.opensAt + Math.log((now + 1) / BAL.dustBase) / Math.log(BAL.dustGrowth);
  return Math.max(BAL.opensAt, s);
}

// --- The tree -----------------------------------------------------------------

/** What a star costs. Only its kind matters, not how many are owned. */
export function nodeCost(id) {
  return D(COST[NODE[id].kind]);
}

/** A star can be taken if it touches the start or a star already owned. */
export function reachable(state, id) {
  const node = NODE[id];
  if (!node) return false;
  const owned = state.nova.nodes;
  if (owned[id]) return false;
  return node.links.some((l) => l === START || owned[l]);
}

export function canTake(state, id) {
  const n = state.nova;
  return n.count > 0 && reachable(state, id) && n.dust.gte(nodeCost(id));
}

export function take(state, id) {
  if (!canTake(state, id)) return false;
  const n = state.nova;
  const cost = nodeCost(id);
  n.dust = n.dust.sub(cost);
  n.treeSpent = n.treeSpent.add(cost);
  n.nodes[id] = (n.nodes[id] || 0) + 1;
  refresh(state);
  gifts(state);
  emit('node', { id });
  return true;
}

/**
 * The cheapest way to a star from the ones already owned: { ids, cost }, in
 * the order they are taken and ending with the star itself. Null if it is owned.
 */
export function pathTo(state, id) {
  const owned = state.nova.nodes;
  if (!NODE[id] || owned[id]) return null;
  // Walk back from the star, always from the cheapest one so far.
  const best = { [id]: { cost: COST[NODE[id].kind], next: null } };
  const done = new Set();
  for (;;) {
    let at = null;
    for (const k of Object.keys(best)) if (!done.has(k) && (at === null || best[k].cost < best[at].cost)) at = k;
    if (at === null) return null;
    done.add(at);
    if (NODE[at].links.some((l) => l === START || owned[l])) {
      const ids = [];
      for (let k = at; k; k = best[k].next) ids.push(k);
      return { ids, cost: D(best[at].cost) };
    }
    for (const l of NODE[at].links) {
      const cost = best[at].cost + COST[NODE[l].kind];
      if (!best[l] || cost < best[l].cost) best[l] = { cost, next: at };
    }
  }
}

/** Take a star and every star on the way to it, or none if that costs too much. */
export function takePath(state, id) {
  const path = pathTo(state, id);
  if (!path || state.nova.count < 1 || state.nova.dust.lt(path.cost)) return false;
  for (const k of path.ids) take(state, k);
  return true;
}

export function setRespec(state, on) {
  state.nova.respec = !!on;
}

/** The tree changed shape since this save was made: give back what was spent on the old one. */
export function upgradeSave(state, raw) {
  const n = state.nova;
  if (!raw || !raw.nova) return;
  // Cinder's lock was only "no smelting" before v0.25. One begun then is dropped.
  if (n.trial === 'cinder' && !(raw.cinder && raw.cinder.shelf)) n.trial = '';
  // The first boards of these two (a rhythm to guess, clearings to plant) were replaced.
  if ((n.trial === 'tidewater' && !n.board.built) || (n.trial === 'grove' && !('ever' in n.board))) { n.trial = ''; n.board = {}; }
  if ((n.won === 'tidewater' && !n.board.built) || (n.won === 'grove' && !('ever' in n.board))) { n.won = ''; n.board = {}; }
  if (raw.nova.tree === TREE) return;
  n.dust = n.dust.add(n.treeSpent);
  n.treeSpent = D(0);
  n.nodes = {};
}

// --- Locks ----------------------------------------------------------------------
// A puzzle for one world; beating it makes that world play itself. Five are
// played on a board of their own (src/locks) while the world carries on.
// Cinder's is played in Cinder: it starts that world over, and until it is
// beaten or given up nothing from the Atlas, Eclipse or other worlds boosts
// it. Cinder itself applies those rules (links.js, onTrial).

const lockOf = (world) => LOCKS.find((l) => l.world === world);

/** Whether a world is there to be played this run. Cinder always is. */
export const worldOpen = (state, world) => world === 'cinder' || !!state.atlas.nodes[world];

export function canTry(state, world) {
  const n = state.nova;
  const lock = lockOf(world);
  return !!lock && !!n.nodes[lock.id] && !n.beaten[world] && !n.trial && worldOpen(state, world);
}

const newBoard = (state, world) => (BOARDS[world] ? BOARDS[world].start(lockHelp(state.nova.nodes, world)) : {});

export function beginTrial(state, world) {
  if (!canTry(state, world)) return false;
  const n = state.nova;
  // Before the rules apply, so starlight already gathered is folded as usual.
  if (world === 'cinder') cinder.fold(state);
  n.trial = world;
  n.trialTime = 0;
  n.won = '';
  n.board = newBoard(state, world);
  if (world === 'cinder') cinder.startOver(state);
  return true;
}

/** One move on the board of the lock being tried. */
export function play(state, ...move) {
  const n = state.nova;
  const game = BOARDS[n.trial];
  if (!game || !game.act(n.board, ...move)) return false;
  if (game.done(n.board)) beat(state);
  return true;
}

/** A fresh board for the same lock. */
export function startAgain(state) {
  const n = state.nova;
  if (!BOARDS[n.trial]) return false;
  n.board = newBoard(state, n.trial);
  return true;
}

function beat(state) {
  const n = state.nova;
  const world = n.trial;
  n.beaten[world] = true;
  const { board } = n;
  emit('lock', { world, time: n.trialTime });
  endTrial(state);
  // The finished board stays up until the player is done looking at it.
  if (BOARDS[world]) { n.board = board; n.won = world; }
}

export function leaveBoard(state) {
  if (!state.nova.won) return false;
  state.nova.won = '';
  state.nova.board = {};
  return true;
}

export function giveUp(state) {
  if (!state.nova.trial) return false;
  endTrial(state);
  return true;
}

function endTrial(state) {
  const n = state.nova;
  const world = n.trial;
  n.trial = '';
  n.board = {};
  // Cinder starts over, so nothing its lock made stronger is carried out of it.
  if (world === 'cinder') cinder.startOver(state);
}

/** How far Cinder's lock has got: { at, goal }. */
export function trialProgress(state) {
  return { at: state.cinder.foldBest, goal: cinder.BAL.lock.temp };
}

export function setAuto(state, world, key, value) {
  const a = state.nova.auto[world];
  if (key === 'on') a.on = !!value;
  else if (key === 'at' && BAL.autoChoices.includes(value)) a.at = value;
  else if (key === 'hold' && 'hold' in a && BAL.holdChoices.includes(value)) a.hold = value;
}

// --- Stardust upgrades --------------------------------------------------------

export function upCost(n, id) {
  const u = UP[id];
  const level = n.up[id] || 0;
  return D(u.cost).mul(D(u.grow || 1).pow(level));
}

export function canBuyUp(state, id) {
  const n = state.nova;
  const u = UP[id];
  if (!u || n.count < 1) return false;
  if (!u.grow && n.up[id]) return false;
  return n.dust.gte(upCost(n, id));
}

export function buyUp(state, id) {
  if (!canBuyUp(state, id)) return false;
  const n = state.nova;
  n.dust = n.dust.sub(upCost(n, id));
  n.up[id] = (n.up[id] || 0) + 1;
  refresh(state);
  emit('stardustUpgrade', { id });
  return true;
}

// --- Clear skies, the starlight upgrade it opens in the Atlas -------------------

export function clearOpen(state) {
  return !!state.nova.up.clear;
}

export function clearCost(state) {
  return D(BAL.clearCost).mul(D(BAL.clearGrowth).pow(state.atlas.clear || 0));
}

export function buyClear(state) {
  const a = state.atlas;
  const cost = clearCost(state);
  if (!clearOpen(state) || a.starlight.lt(cost)) return false;
  a.starlight = a.starlight.sub(cost);
  a.clear = (a.clear || 0) + 1;
  return true;
}

// --- Effects ------------------------------------------------------------------

/** Add up the tree and the upgrades into numbers the worlds read. */
export function refresh(state) {
  const n = state.nova;
  let pace = 1;
  let cheap = 1;
  let scope = 1;
  let light = 1;
  const flags = {};
  const paceOf = {};
  const stars = {};
  for (const [world, stats] of Object.entries(WORLD_STARS)) stars[world] = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v.start]));
  for (const node of NODES) {
    if (!n.nodes[node.id]) continue;
    const e = node.effect;
    if (e.pace && e.worlds) for (const w of e.worlds) paceOf[w] = (paceOf[w] || 1) * e.pace;
    else if (e.pace) pace *= e.pace;
    if (e.cheap) cheap *= e.cheap;
    if (e.scope) scope *= e.scope;
    if (e.light) light *= e.light;
    if (e.flag) flags[e.flag] = true;
    // What starts at 0 is added up, what starts at 1 multiplies.
    for (const world of Object.keys(stars)) {
      for (const [key, v] of Object.entries(e[world] || {})) stars[world][key] = WORLD_STARS[world][key].start ? stars[world][key] * v : stars[world][key] + v;
    }
  }
  pace *= Math.pow(1.05, n.up.remnant || 0);
  scope *= Math.pow(1.2, n.up.nebula || 0);
  if (flags.fixedStars) scope *= BAL.fixedMult;
  n.pace = pace;
  n.paceOf = paceOf;
  n.stars = stars;
  n.cheap = cheap;
  n.scope = scope;
  n.light = light;
  n.flags = flags;
}

/**
 * Corona upgrades given for nothing. Totality comes with every Nova: as a tree
 * node it made any build without it half as fast. The rest come from the tree,
 * at the start of every run and at once when the node is taken.
 */
function gifts(state) {
  const n = state.nova;
  const e = state.eclipse;
  if (n.count > 0) e.up.totality = true;
  if (n.flags.dawn) e.up.dawn = true;
  if (n.flags.dusk) e.up.dusk = true;
  if (n.flags.oldMaps) e.up.auto_atlas = true;
  eclipse.refresh(state);
}

/**
 * The Nova itself. `fresh` is a brand new game state (from game.js), whose
 * parts replace everything Nova does not keep.
 */
export function nova(state, fresh) {
  if (!ready(state)) return false;
  const n = state.nova;
  const got = gain(state);
  n.dust = n.dust.add(got);
  n.total = n.total.add(got);
  n.count += 1;
  n.lastTime = n.time;
  emit('nova', { count: n.count, gain: got, time: n.time, stars: observatory.totalStars(state) });
  n.time = 0;
  n.corona48 = '';
  n.trial = '';
  n.board = {};
  n.won = '';
  n.memo = {};
  newRun(state);
  if (n.respec) {
    n.dust = n.dust.add(n.treeSpent);
    n.treeSpent = D(0);
    n.nodes = {};
    n.respec = false;
  }
  const lenses = n.up.lenses ? { ...state.observatory.lens } : null;
  const keep = new Set(['version', 'started', 'lastSeen', 'playtime', 'options', 'ui', 'nova', 'splits']);
  for (const key of Object.keys(fresh)) if (!keep.has(key)) state[key] = fresh[key];
  if (lenses) state.observatory.lens = lenses;
  state.ui.tab = 'cinder';
  refresh(state);
  gifts(state);
  return true;
}

export function tick(state, dt) {
  const n = state.nova;
  // Before the first Nova, the time is the whole game so far.
  if (n.count > 0) n.time += dt;
  else n.time = state.playtime;
  if (n.trial) {
    n.trialTime += dt;
    if (n.trial === 'cinder') {
      const p = trialProgress(state);
      if (p.at >= p.goal) beat(state);
    }
  }
  if (!n.corona48 && observatory.totalStars(state) >= BAL.allStars) n.corona48 = state.eclipse.totalCorona.toString();
}
