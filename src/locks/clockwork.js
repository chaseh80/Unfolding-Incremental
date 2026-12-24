// Clockwork's lock: one train that has to be worth a great deal read both
// ways. The gears are given, their levels don't count, and each keeps its
// usual rule. Backwards, a flywheel does a governor's job, a worm gear stops
// its other neighbour and a pinion copies the gear on its other side.
import { evaluate } from '../worlds/clockwork.js';

export const RULES = {
  goal: 3e7,
  helpLess: 1.5, // the goal is this many times lower for each step of help
  sockets: 8,
  tray: ['brass', 'brass', 'fly', 'gov', 'ratchet', 'idler', 'esc', 'worm', 'pinion'],
  strength: { brass: 2, fly: 2, gov: 2, ratchet: 30, esc: 1, worm: 20 },
  idler: 1, // so an idler squares its neighbours
};

/** `train` holds which gear of the tray is in each socket, or -1. */
export function start(help = 0) {
  return { goal: Math.ceil(RULES.goal / Math.pow(RULES.helpLess, help) / 1e6) * 1e6, train: new Array(RULES.sockets).fill(-1) };
}

const kinds = (train) => train.map((i) => (i < 0 ? '' : RULES.tray[i]));

export function look(b) {
  const there = evaluate(kinds(b.train), RULES.strength, RULES.idler);
  const back = evaluate(kinds(b.train).reverse(), RULES.strength, RULES.idler);
  return { there, back, forwards: there.product.toNumber(), backwards: back.product.toNumber() };
}

/** Put a gear in a socket. If it came from another socket, the two change places. */
export function act(b, move, socket, piece) {
  if (move === 'clear') { b.train.fill(-1); return true; }
  if (!(socket >= 0 && socket < RULES.sockets) || done(b)) return false;
  if (move === 'take') { b.train[socket] = -1; return true; }
  if (move !== 'put' || !(piece >= 0 && piece < RULES.tray.length)) return false;
  const from = b.train.indexOf(piece);
  if (from >= 0) b.train[from] = b.train[socket];
  b.train[socket] = piece;
  return true;
}

export function done(b) {
  const v = look(b);
  return Math.min(v.forwards, v.backwards) >= b.goal * (1 - 1e-9);
}
export const lost = () => false;
