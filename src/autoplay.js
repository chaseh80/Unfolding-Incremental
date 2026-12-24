// Worlds that play themselves, once their lock on Nova's tree is beaten.
//
// By the time there is a Nova the six worlds are past content, so here a world
// may run all of it: buying, its resets and even the control it is always
// worked with by hand. Folding is left to the Atlas and the Bookbinder, and
// what the Eclipse expansions add (reef, heartwood, complications, the sky)
// is left to the player.
//
// Resets happen when the gain is `at` times what has been made so far, or when
// it pays for the next upgrade, and stop once the Atlas brings that currency
// in on its own.
import { D } from './core/num.js';
import * as cinder from './worlds/cinder.js';
import * as tidewater from './worlds/tidewater.js';
import * as grove from './worlds/grove.js';
import * as clockwork from './worlds/clockwork.js';
import * as hollow from './worlds/hollow.js';
import * as stormfront from './worlds/stormfront.js';

export const BAL = {
  every: 1, // real seconds between looks
  leastTime: 30, // the shortest a world runs between resets, in its own seconds
  arrangeEvery: 60, // real seconds before the train is looked at again with the same gears
  rebuildEvery: 180, // real seconds between looks at starting the lattice over
  rebuildFor: 3, // how many times better another lattice has to be
  mastFor: 1.4, // how much a strike has to raise the mast's bonus
};

function cheapest(list, owned, ok = () => true) {
  let best = null;
  for (const u of list) if (!owned[u.id] && ok(u) && (!best || u.cost < best.cost)) best = u;
  return best;
}

/** Buy everything affordable, cheapest first. */
function buyAll(list, owned, buy, ok) {
  for (let u = cheapest(list, owned, ok); u && buy(u.id); u = cheapest(list, owned, ok));
}

/** Whether a reset is worth it now. */
function worthIt(gain, total, inHand, next, at) {
  return gain.gte(1) && (gain.gte(total.mul(at)) || (!!next && inHand.lt(next.cost) && inHand.add(gain).gte(next.cost)));
}

// Cinder's burning down, smelting and damper are worked in its own tick
// (src/worlds/cinder.js, playItself), as they can come many times a second.
function tendCinder(state) {
  const c = state.cinder;
  if (!c.lit) cinder.strike(state);
  cinder.feedAll(state);
  buyAll(cinder.ASH_UPGRADES, c.ashUp, (id) => cinder.buyAshUpgrade(state, id));
  buyAll(cinder.GLASS_UPGRADES, c.glassUp, (id) => cinder.buyGlassUpgrade(state, id));
}

function tendTidewater(state, auto) {
  const t = state.tidewater;
  const B = tidewater.BAL;
  if (!t.open) tidewater.openSluice(state);
  buyAll(tidewater.DRIFT_UPGRADES, t.driftUp, (id) => tidewater.buyDriftUpgrade(state, id));

  // One long tide when it would pass the next strandline, short ones otherwise.
  let d = tidewater.calc(state);
  const next = d.lines < tidewater.lineCap(state) ? tidewater.STRANDLINES[d.lines] : null;
  const brine = next ? D(next.salt).div(d.strength).mul(1.15) : null;
  const time = () => brine.mul(d.fill.add(d.dry)).div(d.fill.mul(d.dry)).toNumber();
  const can = (id) => tidewater.feedUnlocked(t, id) && !tidewater.feedIsFree(t, id) && t.salt.gte(tidewater.feedCost(t, id));
  for (let i = 0; i < 400; i++) {
    d = tidewater.calc(state);
    const steady = d.fill.mul(d.dry).div(d.fill.add(d.dry)).mul(t.period);
    const short = d.pool.lt(steady.mul(1.2)) || (next && time() <= B.maxPeriod && d.pool.lt(brine));
    const [lag, other] = d.fill.lt(d.dry) ? ['channel', 'pan'] : ['pan', 'channel'];
    const pick = short && can('pool') ? 'pool' : can('moon') ? 'moon' : can(lag) ? lag : tidewater.feedIsFree(t, lag) && can(other) ? other : null;
    if (!pick) break;
    tidewater.buyFeed(state, pick, false);
  }
  d = tidewater.calc(state);
  const long = next && time() <= B.maxPeriod && d.pool.gte(brine);
  tidewater.setPeriod(state, long ? time() : B.minPeriod);
  if (!t.driftUp.tables) tidewater.setGate(state, tidewater.bestGate(d.fill, d.dry, d.pool, t.nextPeriod));

  if (d.canStorm && !state.atlas.nodes.t_storm && t.calmTime >= BAL.leastTime
    && worthIt(d.driftGain, t.totalDriftwood, t.driftwood, cheapest(tidewater.DRIFT_UPGRADES, t.driftUp), auto.at)) tidewater.storm(state);
}

function tendGrove(state, auto) {
  const g = state.grove;
  if (!g.planted) grove.plant(state);
  buyAll(grove.SEED_UPGRADES, g.seedUp, (id) => grove.buySeedUpgrade(state, id));
  buyAll(grove.LOAM_UPGRADES, g.loamUp, (id) => grove.buyLoamUpgrade(state, id));

  const d = grove.calc(state);
  const split = grove.autoSplit(d.fullness);
  // Grow while growing is quick, and go to seed once the next root level is
  // a long way off.
  let seedShare = 0;
  if (g.seen.seed) {
    const growing = d.sap.mul((1 - split) * d.rootReach);
    const wait = growing.gt(0) ? d.nextRoot.sub(g.rootSap).div(growing).toNumber() : Infinity;
    if (wait > Math.max(15, Math.min(90, 0.3 * g.genTime))) seedShare = 0.8;
    if (grove.seedsFallAlone(state)) seedShare = 0.5;
  }
  grove.setShares(state, seedShare, split);

  if (d.canFire && g.fireTime >= BAL.leastTime
    && worthIt(d.loamGain, g.totalLoam, g.loam, cheapest(grove.LOAM_UPGRADES, g.loamUp), auto.at)) grove.wildfire(state);
  else if (d.canSeedfall && !grove.seedsFallAlone(state) && g.genTime >= BAL.leastTime
    && worthIt(d.seedGain, g.totalSeeds, g.seeds, cheapest(grove.SEED_UPGRADES, g.seedUp), auto.at)) grove.seedfall(state);
}

/** Try every change and every swap, keep the best, and go on until nothing helps. */
function arrange(state) {
  const k = state.clockwork;
  const n = clockwork.socketCount(k);
  const kinds = clockwork.GEARS.map((g) => g.id).filter((id) => clockwork.gearUnlocked(k, id));
  const pad = (t) => t.concat(new Array(k.train.length - n).fill(''));
  const worth = (t) => clockwork.calc(state, pad(t)).run.product;
  let train = k.train.slice(0, n).map((t) => (t && clockwork.gearUnlocked(k, t) ? t : 'brass'));
  let best = worth(train);
  for (let pass = 0; pass < 12; pass++) {
    let better = null;
    const consider = (t) => {
      const w = worth(t);
      if (w.gt(best.mul(1.0001))) { best = w; better = t; }
    };
    for (let i = 0; i < n; i++) {
      for (const id of kinds) {
        if (train[i] === id) continue;
        const t = train.map((x) => (id !== 'brass' && x === id ? 'brass' : x));
        t[i] = id;
        consider(t);
      }
      for (let j = i + 1; j < n; j++) {
        if (train[i] === train[j]) continue;
        const t = train.slice();
        [t[i], t[j]] = [t[j], t[i]];
        consider(t);
      }
    }
    if (!better) break;
    train = better;
  }
  clockwork.setTrain(state, pad(train));
}

function tendClockwork(state, auto, memo) {
  const k = state.clockwork;
  if (!k.wound) clockwork.wind(state);
  clockwork.levelAll(state);
  buyAll(clockwork.SPRING_UPGRADES, k.springUp, (id) => clockwork.buySpringUpgrade(state, id), (u) => clockwork.needMet(state, u));

  const shape = clockwork.socketCount(k) + ':' + clockwork.GEARS.filter((g) => clockwork.gearUnlocked(k, g.id)).length;
  if (memo.shape !== shape || Math.abs(state.nova.time - (memo.arranged || 0)) >= BAL.arrangeEvery) {
    arrange(state);
    memo.shape = shape;
    memo.arranged = state.nova.time;
  }
  const d = clockwork.calc(state);
  if (d.canRewind && !state.atlas.nodes.k_spring && k.windTime >= BAL.leastTime
    && worthIt(d.springGain, k.totalSprings, k.springs, cheapest(clockwork.SPRING_UPGRADES, k.springUp, (u) => clockwork.needMet(state, u)), auto.at)) clockwork.rewind(state);
}

/** Add nodes one at a time, whichever gives the most for its facets. Changes `nodes`; returns the order. */
function growLattice(state, nodes) {
  const order = [];
  for (let guard = 0; guard < 40; guard++) {
    const base = hollow.calc(state, nodes).rate;
    if (base.lte(0)) break;
    let best = null;
    for (const n of hollow.NODES) {
      if (n.bridge || !hollow.nodeState(state, n.id, nodes).ok) continue;
      // Fifth-row nodes make starlight, not crystal, and are always worth
      // having. The seed bed counts as about what the facets it frees buy.
      const gain = n.light ? 1e6 : n.id === 'seedbed' ? 8 : hollow.calc(state, { ...nodes, [n.id]: true }).rate.div(base).toNumber();
      if (!(gain > 1.0001)) continue;
      const score = Math.log(gain) / Math.max(1, hollow.nodeCost(state.hollow, n.id));
      if (!best || score > best.score) best = { id: n.id, score };
    }
    if (!best) break;
    nodes[best.id] = true;
    order.push(best.id);
  }
  return order;
}

function tendHollow(state, auto, memo) {
  const h = state.hollow;
  if (!h.open) hollow.breakThrough(state);
  hollow.buyFacet(state, true);
  buyAll(hollow.GEODE_UPGRADES, h.geodeUp, (id) => hollow.buyGeodeUpgrade(state, id), (u) => hollow.needMet(state, u));
  for (const id of growLattice(state, { ...h.nodes })) hollow.buyNode(state, id);

  if (h.order.length > 0 && Math.abs(state.nova.time - (memo.rebuilt || 0)) >= BAL.rebuildEvery) {
    memo.rebuilt = state.nova.time;
    let best = null;
    for (const first of hollow.NODES.filter((n) => n.row === 1)) {
      const nodes = { [first.id]: true };
      const order = [first.id, ...growLattice(state, nodes)];
      const rate = hollow.calc(state, nodes).rate;
      if (!best || rate.gt(best.rate)) best = { order, rate };
    }
    if (best.rate.gt(hollow.calc(state).rate.mul(BAL.rebuildFor))) {
      hollow.dissolve(state);
      for (const id of best.order) hollow.buyNode(state, id);
    }
  }
  const d = hollow.calc(state);
  if (d.canCollapse && !state.atlas.nodes.h_geode && h.collapseTime >= BAL.leastTime
    && worthIt(d.geodeGain, h.totalGeodes, h.geodes, cheapest(hollow.GEODE_UPGRADES, h.geodeUp, (u) => hollow.needMet(state, u)), auto.at)) hollow.collapse(state);
}

function tendStormfront(state, auto, memo) {
  const s = state.stormfront;
  if (!s.open) stormfront.seedCloud(state);
  stormfront.buyAllFeeds(state);
  buyAll(stormfront.FULG_UPGRADES, s.fulgUp, (id) => stormfront.buyFulgUpgrade(state, id), (u) => stormfront.needMet(state, u));

  const d = stormfront.calc(state);
  if (s.aim !== 'ground') {
    // Its own strikes on the mast land at the breaking point. One the player
    // aimed is held for as long as they asked.
    if (s.aim !== 'mast') memo.own = false;
    if (s.held >= d.holdMax * (memo.own ? 1 : auto.hold) - 1e-9) { stormfront.strike(state); memo.own = false; }
    return;
  }
  // Before the first peal nothing strikes the ground by itself.
  if (!s.seen.rod) {
    if (s.held >= d.holdMax - 1e-9 || (s.feeds.updraft < 3 && d.strike.gte(stormfront.feedCost(s, 'updraft')))) stormfront.strike(state);
    return;
  }
  if (d.canPass && !state.atlas.nodes.s_fulg && s.frontTime >= BAL.leastTime
    && worthIt(d.fulgGain, s.totalFulgurite, s.fulgurite, cheapest(stormfront.FULG_UPGRADES, s.fulgUp, (u) => stormfront.needMet(state, u)), auto.at)) {
    stormfront.pass(state);
    return;
  }
  if (stormfront.targetOpen(state, 'mast') && stormfront.mastMult(s, d.fullStrike) >= stormfront.mastMult(s) * BAL.mastFor) {
    memo.own = stormfront.setAim(state, 'mast');
  }
}

const TEND = { cinder: tendCinder, tidewater: tendTidewater, grove: tendGrove, clockwork: tendClockwork, hollow: tendHollow, stormfront: tendStormfront };

/** Called every tick with real seconds. A long step gets one look, like a short one. */
export function tick(state, dt) {
  const n = state.nova;
  n.look += dt;
  if (n.look < BAL.every) return;
  n.look = 0;
  for (const world of Object.keys(TEND)) {
    if (!n.beaten[world] || !n.auto[world].on || n.trial === world) continue;
    if (world !== 'cinder' && !state.atlas.nodes[world]) continue;
    TEND[world](state, n.auto[world], n.memo);
  }
}
