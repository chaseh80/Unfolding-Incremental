// Stormfront's lock: ten strikes, and the order they land in.
//
// The cloud is always held to its breaking point, so nothing here takes time.
// A strike on the ground pays thunder, which buys updrafts, anvils and forks
// by itself. A strike anywhere else leaves a record there, and inside the lock
// every record makes the storm stronger. Hit something early and its bonus is
// small; hit it late and few strikes are left to use it.
//
// Sizes are kept as powers of ten.
import { costAt } from '../core/scaling.js';
import { BAL, PEALS, BASE_PEALS } from '../worlds/stormfront.js';

export const RULES = {
  goal: 30, // a strike of 1e30
  strikes: 10,
  helpStrikes: 1,
  mast: 2, // charge × (1 + powers of ten) ^ this
  cinder: 2,
  tidewater: 4, // thunder, the same way
  grove: 0.2, // for each power of ten
  clockwork: 0.5,
  hollow: 0.1,
};

export const AIMS = [
  { id: 'ground', name: 'Ground', what: 'Pays thunder.' },
  { id: 'mast', name: 'Mast', what: 'Charge' },
  { id: 'cinder', name: 'Cinder', what: 'Charge' },
  { id: 'tidewater', name: 'Tidewater', what: 'Thunder' },
  { id: 'grove', name: 'Grove', what: 'Breaking point' },
  { id: 'clockwork', name: 'Clockwork', what: 'Tension speed' },
  { id: 'hollow', name: 'Hollow', what: 'Tension power' },
];

// How many of each feed an amount of thunder pays for: the price of every
// one, as a power of ten.
const prices = {};
function owned(id, thunder) {
  if (!prices[id]) {
    prices[id] = [];
    for (let i = 0; i < 2000; i++) {
      const price = costAt(BAL[id], i).log10().toNumber();
      prices[id].push(price);
      if (price > 200) break;
    }
  }
  let n = 0;
  while (n < prices[id].length && prices[id][n] <= thunder) n++;
  return n;
}

const PEAL_AT = PEALS.slice(0, BASE_PEALS).map((p) => Math.log10(p.strike));
const pealAt = (id) => PEALS.findIndex((p) => p.id === id);
const plus = (a, b) => Math.max(a, b) + Math.log10(1 + Math.pow(10, Math.min(a, b) - Math.max(a, b)));

export function start(help = 0) {
  return { max: RULES.strikes + help * RULES.helpStrikes, thunder: 0, best: 0, rec: {}, log: [] };
}

/** What a record of that size (as a power of ten) is worth. A multiplier, except Hollow's, which is added on. */
export function worth(id, record = 0) {
  if (id === 'grove' || id === 'clockwork') return 1 + RULES[id] * record;
  if (id === 'hollow') return RULES.hollow * record;
  return id === 'ground' ? 1 : Math.pow(1 + record, RULES[id]);
}

/** The storm as it stands: how big the next strike is, as a power of ten, and what it is made of. */
export function look(b) {
  const w = (id) => worth(id, b.rec[id] || 0);
  let peals = 0;
  while (peals < PEAL_AT.length && b.best >= PEAL_AT[peals]) peals++;
  const feeds = { updraft: owned('updraft', b.thunder), anvil: owned('anvil', b.thunder), fork: owned('fork', b.thunder) };
  const power = BAL.tensionPower + BAL.forkPower * feeds.fork + (peals > pealAt('sprite') ? 0.5 : 0) + w('hollow');
  const hold = (BAL.holdSeconds + BAL.anvilSeconds * feeds.anvil) * w('grove');
  const charge = feeds.updraft * Math.log10(BAL.updraftMult) + Math.log10(w('mast') * w('cinder') * hold)
    + (peals > pealAt('supercell') ? peals * Math.log10(BAL.pealMult) : 0);
  const size = charge + power * Math.log10(1 + hold / (BAL.tensionSeconds / w('clockwork')));
  return { peals, feeds, power, hold, size, left: b.max - b.log.length };
}

export function act(b, move, aim) {
  if (move !== 'strike' || b.log.length >= b.max || done(b) || !AIMS.some((a) => a.id === aim)) return false;
  const { size } = look(b);
  if (aim === 'ground') b.thunder = plus(b.thunder, size + Math.log10(worth('tidewater', b.rec.tidewater || 0)));
  else b.rec[aim] = Math.max(b.rec[aim] || 0, size);
  b.best = Math.max(b.best, size);
  b.log.push({ aim, size });
  return true;
}

export const done = (b) => b.best >= RULES.goal;
export const lost = (b) => !done(b) && b.log.length >= b.max;
