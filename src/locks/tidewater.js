// Tidewater's lock: ten tides, and the biggest single one counts.
//
// The sluice is stuck half open, so the water comes in for as long as it stays
// out and nothing evens the two halves up for you. Before each tide all your
// salt goes into one thing. A tide leaves whatever did least: what came in,
// what could dry, or what the pools hold. In the world itself you mend
// whichever lags; do that here and you run out of tides, because the moon
// lifts both halves at once and a full tide needs all four.
import { costAt } from '../core/scaling.js';
import { BAL, STRANDLINES, BASE_LINES } from '../worlds/tidewater.js';

export const RULES = {
  goal: 2e13, // salt in one tide
  tides: 10,
  helpTides: 1,
  startSalt: 50,
  half: 30, // seconds in, and seconds out
  channel: 50, // brine a second for each
  pan: 10,
  pool: 8, // times as much for each
  moon: 3, // both halves times this for each
  kelpPower: 2, // salt × (1 + tides so far) ^ this
};

export const WORKS = ['channel', 'pan', 'pool', 'moon'];
const LINE = Object.fromEntries(STRANDLINES.map((p, i) => [p.id, i]));

export function start(help = 0) {
  return { max: RULES.tides + help * RULES.helpTides, salt: RULES.startSalt, best: 0, built: { channel: 0, pan: 0, pool: 0, moon: 0 }, log: [] };
}

/** The next tide as things stand: its two halves, what the pools hold, and the salt it would leave. */
export function look(b, built = b.built, tides = b.log.length) {
  let lines = 0;
  while (lines < BASE_LINES && b.best >= STRANDLINES[lines].salt) lines++;
  const moon = Math.pow(RULES.moon, built.moon) * RULES.half;
  const fill = (1 + RULES.channel * built.channel) * moon * (lines > LINE.slipway ? 2 : 1);
  const dry = (1 + RULES.pan * built.pan) * moon * (lines > LINE.seal ? 3 : 1);
  const pool = BAL.basePool * Math.pow(RULES.pool, built.pool);
  const kelp = Math.pow(1 + tides, RULES.kelpPower);
  const line = lines > LINE.causeway ? Math.pow(BAL.lineMult, lines) : 1;
  const least = Math.min(fill, dry, pool);
  return { lines, fill, dry, pool, least, kelp, line, salt: least * kelp * line };
}

/** What putting all the salt into one thing would buy, and the tide that would follow. */
export function preview(b, id) {
  const built = { ...b.built };
  let { salt } = b;
  let n = 0;
  while (n < 500) {
    const price = costAt(BAL.feeds[id], built[id]).toNumber();
    if (price > salt) break;
    salt -= price;
    built[id] += 1;
    n++;
  }
  return { built, left: salt, bought: n, tide: look(b, built).salt };
}

export function act(b, move, id) {
  if (move !== 'build' || !WORKS.includes(id) || b.log.length >= b.max || done(b)) return false;
  const p = preview(b, id);
  b.built = p.built;
  b.salt = p.left + p.tide;
  b.best = Math.max(b.best, p.tide);
  b.log.push({ id, salt: p.tide });
  return true;
}

export const done = (b) => b.best >= RULES.goal;
export const lost = (b) => !done(b) && b.log.length >= b.max;
