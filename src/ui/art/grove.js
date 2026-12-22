// Grove: a wood at the end of the day. The sun is low on the right, so every
// tree carries its light on that side. Page colour #070b07.
import { attr, showSvg, dec, f0 } from '../scene.js';
import { X0, X1, FULL, n, poly, rect, circ, ell, path, line, g, move, wide, rim, shapePath, sorter, mix, edge, hill, stage, showFirst, rng } from './kit.js';

const PAGE = '#070b07';
const SX = 1130, SY = 250;

/** A conifer: tiers of boughs, each with a lit facet and a shaded skirt. base at 0 0, 150 tall. */
export function pine(tone, light, seed = 1) {
  const r = rng(seed + 3);
  let s = rect(-4, -26, 8, 26, mix(tone, '#000000', 0.3)) + rect(2, -26, 2.5, 26, light);
  [[40, -20, 46], [34, -48, 44], [27, -76, 40], [19, -104, 46]].forEach(([w, y, up]) => {
    const a = w * (0.94 + r() * 0.12), b = w * (0.94 + r() * 0.12);
    s += poly([[-a, y], [-a * 0.55, y - 7], [0, y - up], [b * 0.55, y - 7], [b, y], [b * 0.35, y - 4], [0, y + 4], [-a * 0.35, y - 4]], tone);
    s += poly([[0, y - up], [b * 0.55, y - 7], [b, y], [b * 0.5, y - 3], [b * 0.2, y - 12]], light);
  });
  return s;
}

/** A broad tree: a forked trunk and four clumps of leaves. base at 0 0, 140 tall. */
export function broad(tone, light, seed = 1) {
  const r = rng(seed + 9);
  const dark = mix(tone, '#000000', 0.35);
  const clump = (x, y, k) => {
    const p = [];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + r() * 0.3; p.push([x + Math.cos(a) * k * (0.92 + r() * 0.2), y + Math.sin(a) * k * 0.78 * (0.92 + r() * 0.2)]); }
    return poly(p, tone) + poly([[x + k * 0.1, y - k * 0.74], [x + k * 0.72, y - k * 0.5], [x + k * 0.98, y + k * 0.05], [x + k * 0.62, y + k * 0.2], [x + k * 0.5, y - k * 0.24]], light);
  };
  return poly('-7 0 -5 -40 -24 -66 -18 -70 0 -50 16 -74 22 -70 6 -42 9 0', dark) + poly('5 0 3 -42 19 -72 22 -70 6 -42 9 0', light) + clump(-26, -74, 26) + clump(24, -80, 27) + clump(-2, -104, 32) + clump(0, -76, 24);
}

/** A birch: a pale trunk with dark bands and a light crown. */
export function birch(tone, light, seed = 1) {
  const r = rng(seed + 17);
  let s = poly('-3 0 -2 -112 2 -112 5 0', '#5c6650') + poly('2 0 1 -112 2 -112 5 0', '#c9cfa8');
  for (let y = -12; y > -96; y -= 13 + r() * 8) s += rect(-3, y, 4, 2, '#1b2317');
  for (const [x, y, k] of [[-13, -84, 15], [13, -92, 16], [-4, -112, 18], [8, -70, 11]]) s += poly([[x - k, y], [x - k * 0.5, y - k * 0.8], [x + k * 0.4, y - k * 0.9], [x + k, y - k * 0.1], [x + k * 0.5, y + k * 0.7], [x - k * 0.6, y + k * 0.6]], tone) + poly([[x + k * 0.4, y - k * 0.9], [x + k, y - k * 0.1], [x + k * 0.5, y + k * 0.4], [x + k * 0.35, y - k * 0.3]], light);
  return s;
}

const KIND = { pine, broad, birch };

const fern = (x, y, k, c, l) => {
  let a = '', b = '';
  for (const t of [-1.15, -0.62, -0.1, 0.42, 0.95]) {
    const tx = Math.sin(t) * 34, ty = -Math.cos(t) * 34 - 6;
    const piece = `M0 0Q${n(tx * 0.35)} ${n(ty * 0.95)} ${n(tx)} ${n(ty)}Q${n(tx * 0.62)} ${n(ty * 0.55)} 0 0Z`;
    if (t > 0) b += piece; else a += piece;
  }
  return move(x, y, path(a, c) + path(b, l), k);
};

const shroom = (x, y, k, c, l) => move(x, y, poly('-3 0 -2 -11 2 -11 4 0', '#b9b48f') + path('M-11 -9Q-9 -21 0 -21Q9 -21 11 -9Z', c) + path('M2 -21Q9 -20 11 -9H5Q6 -16 2 -21Z', l), k);

function deer() {
  const body = (c) => path('M-34 -34Q-30 -46 -10 -44L14 -46Q20 -58 24 -66L22 -74L30 -72L42 -64L40 -58L32 -56L26 -40Q24 -28 20 -26L22 0H17L13 -24L-12 -22L-20 -26L-22 0H-27L-29 -24Q-36 -26 -34 -34Z', c) + line('M25 -72L20 -86M21 -82L13 -88M25 -72L31 -88M30 -84L38 -90', c, 2.5);
  return rim(body, '#0b120a', '#c9b45a', 2.5, -1);
}

/** An owl gliding away between the trees, its wings spread. No face: it is not looking at you. */
function owl() {
  // Broad, round-ended wings with parted tips, a round head, a short fan of a tail.
  const wing = 'L22 -13L42 -14L58 -10L63 -6L56 -4L61 0L53 1L56 6L46 6L30 12L14 12L6 9';
  const back = 'L-14 12L-30 12L-46 6L-56 6L-53 1L-61 0L-56 -4L-63 -6L-58 -10L-42 -14L-22 -13L-6 -7';
  return path(`M6 -7${wing}L9 23L3 25L-3 25L-9 23L-6 9${back}L-7 -13L-4 -18L4 -18L7 -13Z`, '#0b120a')
    + path('M6 -7L22 -13L42 -14L58 -10L63 -6L44 -8L24 -6L8 1Z', '#a89a4a') + path('M4 -18L7 -13L6 -7L8 1L6 9L9 23L3 25L3 6Z', '#6f7a34')
    + line('M20 -4L25 9M33 -5L39 6M-20 -4L-25 9M-33 -5L-39 6', '#1c2a14', 2);
}

/** Boughs hanging into the top corners, in the page's own colour. */
function boughs() {
  const r = rng(61);
  const leaves = [], lit = [];
  for (const [x, y, dir, len] of [[X0, 40, 1, 560], [-100, 6, 1, 420], [X1, 34, -1, 600], [1700, 4, -1, 360]]) {
    for (let i = 0; i < len / 13; i++) {
      const px = x + dir * i * 13, py = y + Math.sin(i * 0.35) * 8 + i * 0.4;
      for (const side of [-1, 1]) {
        const l = 17 + r() * 15, a = (dir > 0 ? 0 : Math.PI) + side * dir * (0.7 + r() * 0.5);
        const tip = [px + Math.cos(a) * l, py + Math.sin(a) * l];
        const nx = -Math.sin(a) * 5, ny = Math.cos(a) * 5, mx = (px + tip[0]) / 2, my = (py + tip[1]) / 2;
        leaves.push([[px, py], [mx + nx, my + ny], tip, [mx - nx, my - ny]]);
        if (r() > 0.6) lit.push([[px, py], [mx + nx, my + ny], tip]);
      }
    }
  }
  return path(shapePath(leaves), '#0a110a') + path(shapePath(lit), '#1c2c17') + wide(0, 14, PAGE);
}

export function forest(stands) {
  const SLOTS = 30;
  const r = rng(5);
  let s = wide(0, 420, PAGE);
  // Sky in torn layers, warming toward the sun.
  s += hill(2, 78, 24, 430, '#0c150d', 220) + hill(4, 134, 26, 430, '#132114', 240) + hill(6, 188, 24, 430, '#20341d', 260) + hill(9, 238, 18, 430, '#3a4c22', 280);
  s += [[168, 0.05], [128, 0.07], [94, 0.1]].map(([q, o]) => circ(SX, SY, q, '#f0dc8a', `opacity="${o}"`)).join('') + circ(SX, SY, 60, '#f2dd8c') + path(`M${SX - 60} ${SY}A60 60 0 0 1 ${SX + 10} ${SY - 59}A76 76 0 0 0 ${SX - 34} ${SY + 49}A60 60 0 0 1 ${SX - 60} ${SY}Z`, '#d9bd62');
  // Long bars of cloud and a line of birds.
  s += poly('860 182 940 174 1050 178 1130 170 1250 176 1330 182 1200 188 1010 190', '#5a6a2c') + poly('990 206 1080 200 1210 204 1300 200 1390 208 1240 214 1080 213', '#7a7f35') + poly('300 150 420 142 560 146 640 152 500 158 380 158', '#1c2e1a');
  s += line('M700 150q7 -7 12 0q6 -7 12 0M738 136q6 -6 10 0q5 -6 10 0M772 154q5 -5 8 0q4 -5 8 0', '#0c150d', 2.5);
  // Ridges of far wood, nearer ones darker, the crest catching the sun.
  const ridge = (seed, y, h, step, tone, light) => {
    const q = rng(seed), a = [], b = [];
    for (let x = X0; x < X1; x += step * (0.7 + q() * 0.5)) {
      const base = y + Math.sin(x * 0.004 + seed) * 14, t = h * (0.6 + q() * 0.7), w = step * 0.85;
      a.push([[x - w, base + 30], [x - w * 0.4, base - t * 0.45], [x, base - t], [x + w * 0.4, base - t * 0.45], [x + w, base + 30]]);
      b.push([[x, base - t], [x + w * 0.4, base - t * 0.45], [x + w * 0.7, base], [x + w * 0.2, base - t * 0.3]]);
    }
    return path(shapePath(a), tone) + path(shapePath(b), light) + hill(seed, y + 26, 14, 430, tone);
  };
  s += ridge(3, 272, 26, 19, '#2c4122', '#6d7c33') + ridge(7, 300, 34, 25, '#1d301b', '#47602a');
  // Light lying across the wood in flat shafts.
  s += g('fill="#f0dc8a"', [[1080, 700, 90], [1110, 860, 70], [1150, 1370, 80], [1168, 1540, 110]].map(([a, b, w]) => poly([[a, 262], [a + 22, 262], [b + w, 392], [b - w, 392]], '#f0dc8a', 'opacity=".045"')).join(''));
  // Three rows of trees. They fill in a mixed order, so the wood thickens everywhere.
  const rows = [{ y: 322, k: 0.62, c: '#16261a', l: '#6f8436' }, { y: 354, k: 0.9, c: '#0f1c12', l: '#7e9a3e' }, { y: 389, k: 1.28, c: '#0a130b', l: '#93ad48' }];
  const slots = [];
  rows.forEach((row, ri) => { for (let i = 0; i < SLOTS / 3; i++) slots.push({ x: X0 * 0.62 + (i + 0.2 + r() * 0.6) * (2200 / (SLOTS / 3)) + ri * 40, row, ri, kind: ['pine', 'broad', 'pine', 'birch', 'broad'][Math.floor(r() * 5)], j: 0.86 + r() * 0.34, seed: 1 + Math.floor(r() * 90) }); });
  const order = slots.map((_, i) => i).sort(() => r() - 0.5);
  const rank = []; order.forEach((idx, k) => { rank[idx] = k; });
  // Drawn far to near; the rank decides when each appears.
  s += slots.map((t, i) => g(`class="tree" data-i="${rank[i]}"`, move(t.x, t.row.y, KIND[t.kind](t.row.c, t.row.l, t.seed), t.row.k * t.j))).join('');
  s += g('id="gr-deer"', move(590, 388, deer(), 1.05));
  s += g('id="gr-sapling"', move(800, 388, rect(-1.5, -30, 3, 30, '#4a5a2a') + path('M0 -26Q-16 -28 -20 -42Q-4 -42 0 -26Z', '#5f8a3c') + path('M0 -30Q14 -34 17 -48Q2 -46 0 -30Z', '#a9cf6a')));
  // The floor: a lip of moss over dark soil, roots, stones and litter.
  s += poly([...edge(15, 390, 7, 34), [X1, 424], [X0, 424]], '#5f7a34') + poly([...edge(15, 393, 7, 34), [X1, 424], [X0, 424]], '#0c150b');
  const lit = sorter();
  for (let i = 0; i < 170; i++) {
    const x = X0 + r() * FULL, y = 397 + r() * 18, w = 6 + r() * 12;
    lit.put(['#1c2f15', '#2a3a18', '#3a3a1a', '#16240f', '#4a4520'][i % 5], [[x, y], [x + w / 2, y - 3], [x + w, y], [x + w / 2, y + 3]]);
  }
  s += lit.draw(shapePath);
  s += [[470, 1], [566, 0.8], [1052, 0.9], [1236, 1.1], [1350, 0.8], [40, 1.1], [-170, 1], [1690, 1.1], [1880, 1]].map(([x, k]) => fern(x, 396, k, '#1e3a1a', '#6f9a3e')).join('');
  s += g('id="gr-shrooms"', shroom(420, 398, 0.9, '#8a4a32', '#d08a5a') + shroom(438, 401, 0.65, '#8a4a32', '#d08a5a') + shroom(1262, 400, 0.75, '#8a4a32', '#d08a5a'));
  // Seeds on the floor: winged keys and cones.
  for (let i = 0; i < 8; i++) s += g('class="seedlet"', move(1000 + i * 31, 405 - (i % 3) * 3, `<g transform="rotate(${(i * 47) % 60 - 30})">${i % 3 === 1 ? ell(0, -5, 6, 8, '#8a6a34') + ell(1.5, -7, 3, 4.5, '#d8c66a') : circ(-6, 0, 4, '#a58f3a') + path('M-4 -3Q10 -11 16 -2Q8 5 -4 2Z', '#d8c66a') + line('M-2 0L12 -3', '#8f7a2c', 1.4)}</g>`));
  // The stump that keeps the age, and the log beside it.
  s += '<g id="gr-stump">' + poly('196 414 210 392 226 372 398 372 412 392 434 414', '#1a120a') + poly('398 372 412 392 434 414 408 414 390 386', '#7e6a34') + line('M250 380L244 408M290 384L288 412M342 384L346 410', '#2f2214', 3) + ell(312, 372, 86, 17, '#8a6238') + ell(312, 372, 78, 14.5, '#a87a48');
  for (let i = 0; i < 6; i++) s += ell(312 - i, 372, 68 - i * 12, 12.4 - i * 2.2, 'none', 'class="ring" stroke="#6b4726" stroke-width="2"');
  s += poly('228 376 214 390 206 404 222 400 236 384', '#4a6a2c') + '</g>';
  s += g('id="gr-owl"', poly('432 412 438 292 431 256 441 264 447 244 455 266 460 300 468 412', '#141f12') + poly('455 266 460 300 468 412 458 412 452 300', '#8f9a48') + poly('456 322 512 300 514 306 458 334', '#141f12') + poly('456 322 512 300 512 302 456 325', '#8f9a48') + move(700, 196, `<g transform="rotate(-9)">${owl()}</g>`));
  s += `<g id="gr-loam">${poly('-92 0 -70 -22 -40 -30 -14 -50 18 -40 46 -26 92 0', '#4a3220')}${poly('-14 -50 18 -40 46 -26 92 0 50 0 22 -20', '#8a6238')}${poly('-14 -50 18 -40 22 -20 -6 -26', '#6e4c2c')}${poly('-70 -22 -40 -30 -30 -12 -52 0 -92 0', '#33231a')}${poly('-6 -50 -2 -74 4 -84 6 -66 2 -48', '#2a1c14')}${poly('30 -34 34 -52 38 -34', '#5f8a3c')}</g>`;
  s += '<g class="flies">';
  for (let i = 0; i < 14; i++) s += g(`class="fly" style="animation-delay:${n(-i * 1.4)}s;animation-duration:${12 + (i % 3) * 3}s;--dx:${f0((r() - 0.5) * 80)}px"`, rect(-120 + r() * 1840, 280 + r() * 100, 4, 4, '#f4ea8a'));
  s += '</g>' + boughs() + poly([...edge(47, 419, 8, 50), [X1, 424], [X0, 424]], PAGE);

  const sc = stage('gr-scene', s);
  const trees = sc.qa('.tree').sort((a, b) => a.dataset.i - b.dataset.i);
  const sapling = sc.q('#gr-sapling'), seeds = sc.qa('.seedlet'), stump = sc.q('#gr-stump'), rings = sc.qa('.ring'), loam = sc.q('#gr-loam'), flies = sc.q('.flies');
  const at = (id) => stands.findIndex((p) => p.id === id);
  const seen = [['#gr-deer', 'deer'], ['#gr-owl', 'owl'], ['#gr-shrooms', 'under']].map(([q, id]) => [sc.q(q), at(id)]);

  return {
    el: sc.el,
    update(f, d) {
      const many = f.planted ? Math.round(d.fullness * SLOTS) : 0;
      showFirst(trees, many);
      showSvg(sapling, f.planted && many === 0);
      showSvg(flies, f.planted);
      showFirst(seeds, f.totalSeeds.gt(0) ? Math.min(8, 1 + Math.floor(dec(f.totalSeeds) / 3)) : 0);
      showSvg(stump, !!f.seen.age);
      showFirst(rings, f.age > 0 ? Math.min(6, 1 + Math.floor(Math.log2(1 + f.age / 120))) : 0);
      for (const [el, i] of seen) showSvg(el, f.bestStands > i);
      showSvg(loam, f.loam.gt(0));
      if (f.loam.gt(0)) attr(loam, 'transform', `translate(1496 408) scale(${(0.4 + 0.7 * Math.min(1, dec(f.loam) / 10)).toFixed(2)})`);
    },
  };
}
