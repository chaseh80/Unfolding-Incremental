// The Atlas. Worlds that have been pushed far enough start to shine, and the
// starlight they give off is gathered by folding their page. Starlight is the
// one currency every world shares, and it's spent here.
import { D } from './core/num.js';
import { emit } from './core/events.js';
import { paceMult } from './worlds/links.js';

export const BAL = {
  // Starlight a world gathers is soft capped: this many real hours of it, at
  // the rate the world gives now, come at full speed. Past that, the hours
  // count as their root: 8 hours away pay like 2.8, 20 days like 11.
  softHours: 1,
  softRoot: 3,
};

export const GROUPS = [
  { id: 'pages', name: 'Worlds', text: '' },
  { id: 'sky', name: 'Sky', text: '' },
  { id: 'cinder', name: 'Cinder', text: '' },
  { id: 'tidewater', name: 'Tidewater', text: '' },
  { id: 'grove', name: 'Grove', text: '' },
  { id: 'clockwork', name: 'Clockwork', text: '' },
  { id: 'hollow', name: 'Hollow', text: '' },
  { id: 'stormfront', name: 'Stormfront', text: '' },
  { id: 'routes', name: 'Routes', text: 'Links between worlds.' },
];

export const NODES = [
  { id: 'tidewater', group: 'pages', cost: 1, name: 'Tidewater', text: "Unlocks the second world." },
  { id: 'grove', group: 'pages', cost: 3000, needs: 'tidewater', name: 'Grove', text: "Unlocks the third world." },
  { id: 'clockwork', group: 'pages', cost: 6e5, needs: 'grove', name: 'Clockwork', text: "Unlocks the fourth world." },
  { id: 'hollow', group: 'pages', cost: 1.5e9, needs: 'clockwork', name: 'Hollow', text: "Unlocks the fifth world." },
  { id: 'stormfront', group: 'pages', cost: 1.2e13, needs: 'hollow', name: 'Stormfront', text: "Unlocks the sixth world." },
  { id: 'eclipse', group: 'sky', cost: 3e18, needs: 'stormfront', name: 'Eclipse', text: "Unlocks Eclipse." },

  { id: 'c_hands', group: 'cinder', cost: 2, name: 'Hands that stay', text: "Keep banked coals, fire-tender, bellows-hand and flue-sweep when you fold Cinder." },
  { id: 'c_star', group: 'cinder', cost: 2, name: 'Starlit hearth', text: "Heat ×(total starlight + 1)." },
  { id: 'c_shed', group: 'cinder', cost: 5, name: 'Falling ash', text: "Gain 2% of your burn-down ash every second, from the start." },
  { id: 'c_keeper', group: 'cinder', cost: 12, name: 'Hearth-keeper', text: "Buys Ash and Glass upgrades automatically." },
  { id: 'c_glass', group: 'cinder', cost: 60, name: 'Standing glassworks', text: "Gain 1% of your smelt glass every second." },
  { id: 'c_bright', group: 'cinder', cost: 250, name: 'A brighter fire', text: "Cinder gives 3× starlight." },

  { id: 't_hands', group: 'tidewater', cost: 8, needs: 'tidewater', after: 'tidewater', name: 'Shore hands', text: "Keep channel-cutter, pan-raker, pool-digger, moon-watcher and tide tables when you fold Tidewater." },
  { id: 't_star', group: 'tidewater', cost: 10, needs: 'tidewater', after: 'tidewater', name: 'Starlit shore', text: "Salt ×(total starlight + 1)." },
  { id: 't_storm', group: 'tidewater', cost: 40, needs: 'tidewater', after: 'tidewater', name: 'Rough weather', text: "Gain 2% of your storm driftwood every second." },
  { id: 't_keeper', group: 'tidewater', cost: 100, needs: 'tidewater', after: 'tidewater', name: 'Beachcomber', text: "Buys Driftwood upgrades automatically." },
  { id: 't_bright', group: 'tidewater', cost: 500, needs: 'tidewater', after: 'tidewater', name: 'A brighter shore', text: "Tidewater gives 3× starlight." },

  { id: 'g_hands', group: 'grove', cost: 5e4, needs: 'grove', name: 'Woodland hands', text: "Keep nursery, leaf mulch and forester when you fold Grove." },
  { id: 'g_star', group: 'grove', cost: 1e5, needs: 'grove', name: 'Starlit wood', text: "Sap ×(starlight gathered from Grove + 1)." },
  { id: 'g_seed', group: 'grove', cost: 1.5e5, needs: 'grove', name: 'Seed rain', text: "Gain 2% of your seedfall seeds every second." },
  { id: 'g_keeper', group: 'grove', cost: 2.5e5, needs: 'grove', name: 'Woodward', text: "Buys Seed and Loam upgrades automatically." },
  { id: 'g_bright', group: 'grove', cost: 3e5, needs: 'grove', name: 'A brighter wood', text: "Grove gives 3× starlight." },

  { id: 'k_hands', group: 'clockwork', cost: 5e6, needs: 'clockwork', name: 'Bench hands', text: "Keep apprentice and oil when you fold Clockwork." },
  { id: 'k_star', group: 'clockwork', cost: 1e7, needs: 'clockwork', name: 'Starlit works', text: "Ticks ×(starlight gathered from Clockwork + 1)." },
  { id: 'k_spring', group: 'clockwork', cost: 6e7, needs: 'clockwork', name: 'Self-winding', text: "Gain 2% of your rewind springs every second." },
  { id: 'k_bright', group: 'clockwork', cost: 1.5e8, needs: 'clockwork', name: 'A brighter works', text: "Clockwork gives 3× starlight." },

  { id: 'h_hands', group: 'hollow', cost: 5e9, needs: 'hollow', name: 'Cave hands', text: "Keep miner, polish and template when you fold Hollow." },
  { id: 'h_star', group: 'hollow', cost: 1e10, needs: 'hollow', name: 'Starlit cave', text: "Crystal ×(starlight gathered from Hollow + 1)." },
  { id: 'h_geode', group: 'hollow', cost: 4e11, needs: 'hollow', name: 'Rockfall', text: "Gain 2% of your collapse geodes every second." },
  { id: 'h_bright', group: 'hollow', cost: 1.2e12, needs: 'hollow', name: 'A brighter cave', text: "Hollow gives 3× starlight." },

  { id: 's_hands', group: 'stormfront', cost: 1e14, needs: 'stormfront', name: 'Storm hands', text: "Keep storm spotter and static when you fold Stormfront." },
  { id: 's_star', group: 'stormfront', cost: 3e15, needs: 'stormfront', name: 'Starlit storm', text: "Charge ×(starlight gathered from Stormfront + 1)." },
  { id: 's_fulg', group: 'stormfront', cost: 1e17, needs: 'stormfront', name: 'Sand rain', text: "Gain 2% of your pass fulgurite every second." },
  { id: 's_bright', group: 'stormfront', cost: 3e17, needs: 'stormfront', name: 'A brighter storm', text: "Stormfront gives 3× starlight." },

  { id: 'r_drift', group: 'routes', cost: 15, needs: 'tidewater', name: 'Driftwood for the fire', text: "Cinder's heat ×√(Tidewater's driftwood this fold)." },
  { id: 'r_sun', group: 'routes', cost: 20, needs: 'tidewater', after: 'tidewater', name: 'Heat on the flats', text: "Tidewater's drying ×(Cinder's best temperature this fold / 1,000)²." },
  { id: 'r_ash', group: 'routes', cost: 3e4, needs: 'grove', name: 'Ash on the roots', text: "Grove's sap ×(Cinder's best temperature this fold / 1,000)." },
  { id: 'r_mist', group: 'routes', cost: 1e5, needs: 'grove', name: 'Sea mist', text: "Grove's sap ×(1 + powers of ten in Tidewater's best tide this fold)." },
  { id: 'r_timber', group: 'routes', cost: 2e5, needs: 'grove', name: 'Timber', text: "Cinder's heat and Tidewater's salt ×(1 + powers of ten in Grove's best size this fold)²." },
  { id: 'r_parts', group: 'routes', cost: 2e6, needs: 'clockwork', name: 'Parts', text: "Clockwork's ticks ×(Cinder's best temperature this fold / 1,000)." },
  { id: 'r_works', group: 'routes', cost: 3e7, needs: 'clockwork', name: 'Regulators', text: "Cinder's heat, Tidewater's salt and Grove's sap ×(1 + powers of ten in Clockwork's best ticks per second this fold)." },
  { id: 'r_crystal', group: 'routes', cost: 1.5e11, needs: 'hollow', name: 'Crystal sets', text: "Heat, salt, sap and ticks ×(1 + powers of ten in Hollow's best crystal this fold)." },
  { id: 'r_front', group: 'routes', cost: 1.5e16, needs: 'stormfront', name: 'Weather system', text: "Stormfront's charge ×4 for each other world shining this fold." },
];
const BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]));

export function defaults() {
  return {
    starlight: D(0),
    total: D(0), // all starlight ever gathered
    nodes: {},
    seen: false, // the Atlas tab stays once it has appeared
    clear: 0, // levels of Clear skies (from Nova), lost at an Eclipse
  };
}

export function has(state, id) {
  return !!state.atlas.nodes[id];
}

/** What a node costs right now. An Eclipse upgrade makes everything cheaper. */
export function costOf(state, node) {
  return node.cost / (state.eclipse.discount || 1) / ((state.nova && state.nova.cheap) || 1);
}

// What a node with a formula multiplies by, worked out for this moment. The
// worlds use these and the page shows them, so the two can't disagree.
const tens = (x) => 1 + x.add(1).log10().toNumber();
const WORTH = {
  c_star: (s) => s.atlas.total.add(1),
  t_star: (s) => s.atlas.total.add(1),
  g_star: (s) => s.grove.given.add(1),
  k_star: (s) => s.clockwork.given.add(1),
  h_star: (s) => s.hollow.given.add(1),
  s_star: (s) => s.stormfront.given.add(1),
  r_drift: (s) => s.tidewater.totalDriftwood.add(1).sqrt(),
  r_sun: (s) => Math.max(1, Math.pow(s.cinder.foldBest / 1000, 2)),
  r_ash: (s) => Math.max(1, s.cinder.foldBest / 1000),
  r_mist: (s) => tens(s.tidewater.foldBestTide),
  r_timber: (s) => Math.pow(tens(s.grove.foldBestTrees), 2),
  r_parts: (s) => Math.max(1, s.cinder.foldBest / 1000),
  r_works: (s) => tens(s.clockwork.foldBestRate),
  r_crystal: (s) => tens(s.hollow.foldBestCrystal),
};

/** What a node multiplies by right now, or null for one that isn't a formula. */
export function worth(state, id) {
  return WORTH[id] ? WORTH[id](state) : null;
}

/**
 * Whether a node is on offer. One with `after` also waits until that world has
 * shone once: Tidewater's own upgrades were cheap enough to buy with a quarter
 * of an hour of Cinder's starlight, which skipped Tidewater altogether. After
 * the first Eclipse or Nova there is nothing left to skip.
 */
export function available(state, node) {
  if (node.needs && !has(state, node.needs)) return false;
  if (!node.after || state.eclipse.count > 0 || state.nova.count > 0) return true;
  const w = state[node.after];
  return w.shining || w.given.gt(0);
}

/** `free` buys once the price is in hand without spending it (a charged Cartographer). */
export function buy(state, id, free = false) {
  const node = BY_ID[id];
  const a = state.atlas;
  if (!node || a.nodes[id] || !available(state, node) || a.starlight.lt(costOf(state, node))) return false;
  if (!free) a.starlight = a.starlight.sub(costOf(state, node));
  a.nodes[id] = true;
  emit('atlas', { id, name: node.name });
  return true;
}

// How much a world holds before the soft cap. It follows the rate, so going
// deeper lifts it at once. Real time, not the world's own: measured in the
// world's time, every speed boost would bring the cap closer.
const softCap = (shine, pace, hours) => D(shine).mul(60 * hours * pace);

/** Hours of starlight a world holds before the soft cap. Nova's Long day makes it longer. */
export const softHours = (state) => BAL.softHours * (state.nova && state.nova.flags.longDay ? 4 : 1);

/** Starlight a shining world gives off in dt seconds of its own time. */
export function shineOn(state, world, shine, dt) {
  const w = state[world];
  const cap = softCap(shine, paceMult(state, world), softHours(state));
  const all = w.pending.add(shine * dt / 60);
  if (all.lte(cap)) { w.pending = all; return; }
  // Counted in caps. Below 1 it adds up as it comes; above, x is the root of
  // the time that went into it. Worked out exactly, so one long step while
  // away gives the same as many short ones.
  let x = w.pending.div(cap).toNumber();
  let more = D(shine * dt / 60).div(cap).toNumber();
  if (x < 1) { more -= 1 - x; x = 1; }
  x = Math.pow(Math.pow(x, BAL.softRoot) + BAL.softRoot * more, 1 / BAL.softRoot);
  w.pending = cap.mul(x).max(w.pending);
}

/** What the page shows: starlight per real minute after the soft cap, and whether it is capped. */
export function shineRate(shine, pending, pace, hours = BAL.softHours) {
  const x = shine > 0 ? D(pending).div(softCap(shine, pace, hours)).toNumber() : 0;
  const soft = x >= 1;
  return { soft, rate: D(shine).mul(pace).div(soft ? Math.pow(x, BAL.softRoot - 1) : 1) };
}

/** Bank a world's gathered starlight. The world module does its own resetting. */
export function gather(state, amount) {
  // A charged Bookbinder makes every fold gather more.
  const whole = D(amount).mul(state.eclipse.gather || 1).floor();
  state.atlas.starlight = state.atlas.starlight.add(whole);
  state.atlas.total = state.atlas.total.add(whole);
  state.atlas.seen = true;
  return whole;
}
