// Hollow's lock: a set number of facets and no more. Every node keeps its
// place and price in the lattice, but several are worth something else here,
// so the build that wins is not the one that goes straight down.
import { NODES } from '../worlds/hollow.js';

export const RULES = { goal: 1e8, facets: 28, helpFacets: 2 };

const HERE = NODES.filter((n) => !n.light);
const BY = Object.fromEntries(HERE.map((n) => [n.id, n]));
const AT = (row, col) => HERE.find((n) => n.row === row && n.col === col).id;
const SEAMS = ['fire', 'salt', 'root', 'gear'];

/** What each node does inside the lock, with what is different in [brackets]. */
export const TEXT = {
  clear: 'Crystal [×10].',
  slow: 'Crystal [×3 per row] you have a node in.',
  fire: 'Crystal [×2 per seam] you own.',
  prism: 'Crystal ×1.5 per node you own.',
  strata: 'Crystal [×4 per column] you have a node in.',
  salt: 'Crystal [×2 per seam] you own.',
  bridgeL: BY.bridgeL.text,
  bridgeR: BY.bridgeR.text,
  flawless: 'Crystal ×1.5 per unspent facet.',
  seedbed: 'Crystal [×2 per node] in this column.',
  root: 'Crystal [×2 per seam] you own.',
  lens: 'Crystal [×30].',
  resonance: 'Crystal ×1.15 per facet [you have spent].',
  gear: 'Crystal [×2 per seam] you own.',
  core: 'Crystal ×100.',
};
export const LATTICE = HERE;

export function start(help = 0) {
  return { facets: RULES.facets + help * RULES.helpFacets, order: [] };
}

const spent = (order) => order.reduce((sum, id) => sum + BY[id].cost, 0);

function columnOpen(col, has) {
  if (has(AT(1, col))) return true;
  return HERE.some((n) => n.bridge && has(n.id) && n.bridge.includes(col) && has(AT(2, n.bridge[0] === col ? n.bridge[1] : n.bridge[0])));
}

/** Whether a node could be carved now, and if not, why. */
export function nodeState(b, id) {
  const has = (x) => b.order.includes(x);
  const n = BY[id];
  if (has(id)) return { owned: true };
  let why = '';
  if (n.core) why = [0, 1, 2].some((c) => has(AT(4, c))) ? '' : 'Needs a fourth-row node.';
  else if (n.bridge) why = n.bridge.some((c) => has(AT(2, c))) ? '' : 'Needs a second-row node next to it.';
  else if (n.row === 1) why = [0, 1, 2].some((c) => has(AT(1, c))) ? 'Only 1 from this row.' : '';
  else if (n.row === 2) why = columnOpen(n.col, has) ? '' : `Needs ${BY[AT(1, n.col)].name} or a bridge.`;
  else why = has(AT(n.row - 1, n.col)) ? '' : `Needs ${BY[AT(n.row - 1, n.col)].name}.`;
  if (why) return { blocked: true, why };
  return n.cost > b.facets - spent(b.order) ? { poor: true, why: '' } : { ok: true };
}

/** What the lattice is worth, and each node's own part of it. */
export function look(b, order = b.order) {
  const has = (x) => order.includes(x);
  const placed = order.map((id) => BY[id]).filter((n) => n.row);
  const rows = new Set(placed.map((n) => n.row)).size;
  const cols = new Set(placed.map((n) => n.col)).size;
  const seams = SEAMS.filter(has).length;
  const used = spent(order);
  const each = {
    clear: 10, slow: Math.pow(3, rows), prism: Math.pow(1.5, order.length), strata: Math.pow(4, cols),
    flawless: Math.pow(1.5, b.facets - used), seedbed: Math.pow(2, placed.filter((n) => n.col === 1).length),
    lens: 30, resonance: Math.pow(1.15, used), core: 100,
  };
  for (const id of SEAMS) each[id] = Math.pow(2, seams);
  const worth = {};
  let total = 1;
  for (const id of order) if (each[id]) { worth[id] = each[id]; total *= each[id]; }
  return { worth, total, used, left: b.facets - used };
}

export function act(b, move, id) {
  if (move === 'clear') { b.order = []; return true; }
  if (move === 'undo') return b.order.length > 0 && !!b.order.pop();
  if (move !== 'carve' || !BY[id] || done(b) || !nodeState(b, id).ok) return false;
  b.order.push(id);
  return true;
}

export const done = (b) => look(b).total >= RULES.goal;
export const lost = () => false;
