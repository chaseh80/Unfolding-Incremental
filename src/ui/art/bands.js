// The strip of scenery at the head of every sub-tab, 1600 x 190. Each one is
// about the thing on that tab and fills up as you gain it. Two ways to fill:
// `appear` adds pieces one by one, `light` draws them all and lights the ones
// that count.
import { setClass } from '../dom.js';
import { attr, dec } from '../scene.js';
import { X0, X1, FULL, n, poly, rect, circ, ell, path, line, g, move, wide, rim, boxPath, shapePath, sorter, mix, edge, hill, hang, cog, star, band, showFirst, rng } from './kit.js';
import { shard, geode, VIOLET, ROSE } from './hollow.js';
import { pine, broad, birch } from './grove.js';
import { fulgurite } from './stormfront.js';

const H = 190;
const PAGE = { cinder: '#0a0807', tidewater: '#060c11', grove: '#070b07', clockwork: '#110c08', hollow: '#07050c', stormfront: '#060a12' };
/** Closes a strip: the page's colour comes up over its lower edge. */
const foot = (page, seed = 41, rough = 9, step = 60) => poly([...edge(seed, H - 3, rough, step), [X1, H + 4], [X0, H + 4]], page);

/** Places `many` pieces from the middle outward, so a part-filled strip is balanced. */
const outward = (many, gap, mid = 800) => Array.from({ length: many }, (_, i) => mid + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * gap);

const appear = (cls, body) => { const sc = band(cls, body), list = sc.qa('.p'); return { el: sc.el, set: (k) => showFirst(list, Math.max(0, Math.min(list.length, k))) }; };
const light = (cls, body) => { const sc = band(cls, body), list = sc.qa('.p'); return { el: sc.el, set(k) { if (list.__k === k) return; list.__k = k; list.forEach((el, i) => setClass(el, 'on', i < k)); } }; };
/** Pieces for a currency: one at the first, another each time it grows by `step` powers of ten. */
export const pieces = (x, step) => (x.gt(0) ? 1 + Math.floor(dec(x) / step) : 0);
const p = (body, extra = '') => g(`class="p"${extra ? ' ' + extra : ''}`, body);

// --- Cinder ---------------------------------------------------------------------

/** A long hearth. One flame for every ignition point that is lit. */
export function ignitionBand(many) {
  const r = rng(12), P = PAGE.cinder;
  const bricks = sorter();
  for (let y = 0, row = 0; y < 170; y += 24, row++) for (let x = X0 - (row % 2) * 32; x < X1; x += 64) bricks.put(mix(mix(P, '#1a110c', 0.3 + r() * 0.4), '#3a1f12', Math.max(0, Math.round((1 - Math.abs(x + 30 - 800) / 760) * 4) / 4) * (y / 200)), [x, y, 61, 21]);
  let s = wide(0, H, P) + bricks.draw(boxPath) + hang(5, 26, 18, -2, P, 130) + wide(150, 40, '#0c0706');
  s += outward(many, 56).map((x, i) => {
    const t = 74 + r() * 34, w = 30 + r() * 8;
    const f = (k, h, fill) => poly([[x - w * k, 166], [x - w * 0.8 * k, 166 - h * 0.42], [x - w * 0.42 * k, 166 - h * 0.28], [x - w * 0.12 * k, 166 - h], [x + w * 0.22 * k, 166 - h * 0.44], [x + w * 0.52 * k, 166 - h * 0.7], [x + w * 0.9 * k, 166 - h * 0.3], [x + w * k, 166]], fill);
    return p(g(`class="lick" style="animation-delay:${n(-i * 0.7)}s"`, f(1, t, 'var(--f1)') + f(0.66, t * 0.68, 'var(--f2)') + f(0.36, t * 0.42, 'var(--f3)')));
  }).join('');
  const coals = sorter();
  for (let x = X0; x < X1; x += 17) { const k = 7 + r() * 7, y = 162 + r() * 14; coals.put(['#3b150a', '#7a2a0e', '#2a120b', '#a23a10', '#20100b'][Math.floor(r() * 5)], [[x - k, y + 6], [x - k * 0.5, y - k * 0.5], [x + k * 0.4, y - k * 0.6], [x + k, y + 2], [x + k * 0.6, y + 9]]); }
  s += coals.draw(shapePath) + foot(P);
  return appear('cd-strip-fire', s);
}

/** Ash in drifts, with a heart that is still warm. */
export function ashBand() {
  const P = PAGE.cinder, r = rng(3);
  let s = wide(0, H, P) + hill(3, 92, 22, H, '#15110e', 200) + hill(5, 122, 26, H, '#231e1a', 170);
  s += '<g class="mound">' + poly('520 176 566 146 622 132 664 96 712 84 760 40 806 22 846 48 890 62 930 100 984 112 1032 148 1084 176', '#5b534a') + poly('520 176 566 146 622 132 664 96 712 84 760 40 806 22 790 66 742 104 716 140 676 176', '#8f8579') + poly('806 22 846 48 890 62 868 92 822 84 790 66', '#776d62') + poly('890 62 930 100 984 112 1032 148 1084 176 960 176 920 130 868 92', '#443e38')
    + [[700, 160], [752, 148], [806, 154], [856, 146], [902, 162], [778, 168], [828, 170]].map(([x, y], i) => poly([[x - 9, y + 4], [x - 3, y - 6], [x + 8, y - 3], [x + 10, y + 5]], i % 2 ? '#ff9a3c' : '#c43c10', 'class="warm"')).join('') + '</g>';
  s += hill(8, 162, 16, H, '#332d27', 120) + rim((c) => path('M1150 176L1066 30L1072 27L1159 172Z', c), '#24170f', '#8a5a3a', -2) + poly('1048 38 1086 16 1091 25 1053 47', '#3a261a') + [0, 1, 2, 3, 4].map((i) => poly([[1053 + i * 8.4, 44 - i * 4.8], [1057 + i * 8.4, 42 - i * 4.8], [1063 + i * 8.4, 58 - i * 4.8]], '#3a261a')).join('');
  s += rim((c) => poly('392 172 382 112 470 112 460 172', c), '#1a120d', '#8a5a3a', 2.5) + poly('380 114 398 100 424 106 446 96 472 114', '#6b6258') + line('M384 112Q426 62 468 112', '#2a1c14', 4);
  for (let i = 0; i < 16; i++) s += g(`class="flake" style="animation-delay:${n(-i * 1.1)}s"`, rect(500 + r() * 640, 10 + r() * 90, 4, 3, '#a89f92'));
  s += foot(P, 47);
  const sc = band('cd-strip-ash', s), mound = sc.q('.mound');
  return { el: sc.el, set: (f) => attr(mound, 'transform', `translate(802 176) scale(${n(0.45 + 0.55 * f)}) translate(-802 -176)`) };
}

/** The glasshouse shelf, one more piece for every few powers of ten. */
export function glassBand() {
  const P = PAGE.cinder;
  const kinds = [
    (a, b) => poly('-16 0 -17 -34 -7 -46 -7 -64 7 -64 7 -46 17 -34 16 0', a) + poly('-13 -3 -13 -32 -5 -42 -5 -4', b),
    (a, b) => circ(0, -22, 22, a) + rect(-6, -66, 12, 28, a) + rect(-9, -68, 18, 5, a) + path('M-15 -24A16 16 0 0 1 -2 -38L-3 -62H-5V-40Q-22 -34 -15 -24Z', b),
    (a, b) => poly('-22 0 -6 -42 -6 -60 6 -60 6 -42 22 0', a) + poly('-17 -3 -3 -40 -3 -58 -6 -60 -6 -42 -22 0', b),
    (a, b) => poly('-14 0 -14 -48 -18 -54 18 -54 14 -48 14 0', a) + rect(-10, -45, 7, 42, b),
    (a, b) => path('M-12 0H12L4 -8V-24Q20 -32 18 -58H-18Q-20 -32 -4 -24V-8Z', a) + path('M-14 -54H-7Q-9 -36 -3 -28Q-13 -34 -14 -54Z', b),
    (a, b) => path('M-20 0Q-26 -26 -8 -36V-46H8V-36Q26 -26 20 0Z', a) + path('M-15 -3Q-19 -24 -5 -32V-44H-8V-36Q-26 -26 -20 0Z', b) + line('M20 -8Q32 -20 20 -28', a, 4),
  ];
  let s = wide(0, H, P) + hill(7, 60, 20, H, '#0e0b0a', 220) + ell(800, 150, 620, 116, '#0c1514') + ell(800, 150, 400, 100, '#0f1c1b') + ell(800, 150, 220, 84, '#132624') + hang(9, 14, 12, -2, P, 160);
  s += rim((c) => wide(150, 9, c), '#1c130e', '#7a4a2c', 0, -2.5) + wide(159, 32, '#0b0807');
  for (let x = X0 + 60; x < X1; x += 180) s += poly([[x, 159], [x + 12, 159], [x + 12, 184]], '#1c130e');
  const tone = [['#3f9c93', '#c9fff5'], ['#2c6f68', '#8fd9cf'], ['#57b8ae', '#e6fffb']];
  s += outward(23, 58).map((x, i) => p(move(x, 150, kinds[(i * 5 + 1) % 6](...tone[i % 3]) + rect(-14, -8, 28, 8, 'rgba(12,40,38,.45)'), 0.86 + ((i * 7) % 5) * 0.07))).join('');
  return appear('cd-strip-glass', s + foot(P, 43));
}

// --- Tidewater ------------------------------------------------------------------

/** The beach from above, a line of wrack left by every tide that got that far. */
export function linesBand(many) {
  const P = PAGE.tidewater, r = rng(8);
  let s = wide(0, H, P) + hill(5, 34, 14, H, '#0b151d', 260);
  // Lines never cross: each follows the one below it, a little out of step.
  const at = (k, x) => 156 - k * (112 / many) + Math.sin(x * 0.006 + k * 0.2) * 7 + Math.sin(x * 0.015 + k * 0.35) * 3;
  const rows0 = [];
  for (let k = many - 1; k >= 0; k--) {
    const pts = [], low = [];
    for (let x = X0; x <= X1; x += 40) { pts.push([x, at(k, x)]); low.push([x, at(k, x) + 1.4 + r() * 1.6]); }
    let bits = '';
    for (let q = 0; q < 7; q++) { const x = 60 + r() * 1480, y = at(k, x); bits += q % 3 === 0 ? path(`M${n(x - 6)} ${n(y + 3)}A6 6 0 0 1 ${n(x + 6)} ${n(y + 3)}Z`, 'var(--shell)') : poly([[x - 9, y + 3], [x - 2, y - 3], [x + 10, y + 1], [x + 2, y + 4]], 'var(--weed)'); }
    rows0.push(p(poly([...pts, [X1, H], [X0, H]], mix('#22394a', '#0e1a24', k / many)) + poly([...pts, ...low.reverse()], 'var(--wrack)') + bits, `data-k="${k}"`));
  }
  s += rows0.join('');
  s += g('class="wv w1"', path(`M${X0 - 120} 164${'q15 -8 30 0t30 0'.repeat(46)}V194H${X0 - 120}Z`, '#2f7398')) + g('class="wv w2"', path(`M${X0 - 120} 174${'q15 -7 30 0t30 0'.repeat(46)}V194H${X0 - 120}Z`, '#1f5676'));
  s += foot(P, 45, 5);
  const sc = band('tw-strip-lines', s), rows = sc.qa('.p').sort((a, b) => a.dataset.k - b.dataset.k);
  return { el: sc.el, set(k) { if (rows.__k === k) return; rows.__k = k; rows.forEach((el, i) => setClass(el, 'on', i < k)); } };
}

/** What the storms have thrown up. */
export function driftBand() {
  const P = PAGE.tidewater;
  let s = wide(0, H, P) + hill(4, 60, 26, H, '#0a1621', 230) + hill(6, 100, 20, H, '#0f2230', 250);
  s += poly('120 60 260 44 420 52 520 36 700 48 640 66 420 76 240 74', '#152c3e') + poly('960 48 1120 34 1300 46 1480 38 1560 58 1380 72 1120 68', '#152c3e');
  for (const [x, k, d] of [[210, 1, 1], [470, 0.7, 1], [1390, 1, -1], [1130, 0.7, -1], [-120, 0.9, 1], [1730, 0.9, -1]]) s += `<g transform="translate(${x} 176) scale(${k * d} ${k})">${path('M-150 0Q-90 -10 -50 -56Q-20 -98 44 -92Q82 -86 84 -54Q62 -76 38 -62Q14 -44 40 0Z', '#2f7398')}${path('M-50 -56Q-20 -98 44 -92Q82 -86 84 -54Q70 -78 40 -80Q-6 -78 -50 -56Z', '#cfeaf5')}${path('M-150 0Q-60 -14 -20 -52Q-4 -30 40 0Z', '#1f5676')}</g>`;
  s += hill(9, 172, 16, H, '#2a3a45', 130) + poly([...edge(9, 169, 16, 130), ...edge(9, 172, 16, 130).reverse()], '#7fa6bd');
  const spots = [[700, 166, -4, 1.1], [860, 168, 3, 1.15], [780, 150, -2, 1.2], [646, 158, 9, 0.8], [936, 156, -8, 0.85], [738, 134, 5, 0.95], [838, 133, -5, 1], [788, 118, 2, 0.85], [590, 170, -3, 0.7], [1000, 170, 5, 0.72], [770, 104, -7, 0.62], [812, 92, 8, 0.5]];
  s += spots.map(([x, y, a, k], i) => p(`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${rect(-74, -16, 148, 17, i % 2 ? '#6b4f30' : '#7a5c3a')}${rect(-74, -16, 148, 4.5, '#c9a57a')}${ell(74, -7.5, 5, 8.5, '#a5845c')}${ell(74, -7.5, 2.4, 4.4, '#5a4430')}${rect(-40 + i * 7, -8, 34, 2, '#4a3520')}${rect(-54 + i * 3, -3, 22, 2, '#4a3520')}${i % 3 === 0 ? poly('-20 -16 -34 -34 -29 -36 -8 -16', '#7a5c3a') + poly('-20 -16 -34 -34 -32 -35 -16 -16', '#c9a57a') : ''}</g>`)).join('');
  return appear('tw-strip-drift', s + foot(P, 49, 7));
}

// --- Grove ------------------------------------------------------------------------

/** Every stand as a tree, from a sapling to the tallest there is. */
export function standsBand(many) {
  const P = PAGE.grove;
  let s = wide(0, H, P) + hill(3, 70, 22, H, '#0d170e', 230) + hill(5, 112, 24, H, '#152413', 210) + circ(1240, 118, 58, '#1c2f17') + circ(1240, 118, 40, '#2c4220') + hill(6, 146, 16, H, '#1a2c18', 170);
  const kind = [pine, broad, birch, pine, broad];
  for (let i = 0; i < many; i++) {
    const x = 90 + (i + 0.5) * (1420 / many), k = 0.24 + (i / (many - 1)) * 0.92;
    s += p(g('class="ghost"', move(x, 172, kind[i % 5]('#0f1a10', '#0f1a10', i + 2), k)) + g('class="live"', move(x, 172, kind[i % 5]('#14240f', '#93ad48', i + 2), k)));
  }
  s += poly([...edge(15, 172, 5, 40), [X1, H], [X0, H]], '#5f7a34') + poly([...edge(15, 175, 5, 40), [X1, H], [X0, H]], '#0a120a');
  return light('gr-strip-stands', s + hang(7, 8, 8, -2, P, 90) + foot(P, 41, 5));
}

/** Seeds on the wind. */
export function seedsBand() {
  const P = PAGE.grove, r = rng(31);
  let s = wide(0, H, P) + hill(3, 80, 20, H, '#0f1a0f', 240) + hill(5, 122, 20, H, '#1a2914', 220);
  s += [[60, 1], [128, 0.8], [1470, 1.05], [1560, 0.85], [-90, 0.9], [1700, 1]].map(([x, k], i) => move(x, 176, pine('#0c160d', '#6f8436', i + 4), k)).join('');
  // Dandelions along the ground, and what they let go.
  for (let i = 0; i < 22; i++) {
    const x = 210 + i * 56 + r() * 20, t = 34 + r() * 40, k = 9 + r() * 5;
    s += line(`M${n(x)} 176Q${n(x + 6)} ${n(176 - t * 0.5)} ${n(x + 2)} ${n(176 - t)}`, '#4a6a2c', 2.4) + poly(star(x + 2, 176 - t, k, k * 0.5, 9), i % 3 ? '#a58f3a' : '#d8c66a') + circ(x + 2, 176 - t, k * 0.3, '#6b5a1f');
  }
  s += outward(23, 58).map((x, i) => {
    const y = 22 + ((i * 37) % 74), a = ((i * 53) % 70) - 35;
    return p(g(`class="waft" style="animation-delay:${n(-i * 1.3)}s"`, move(x, y, `<g transform="rotate(${a})">${i % 4 < 2 ? circ(-8, 0, 5, '#a58f3a') + path('M-6 -4Q14 -15 24 -3Q12 7 -6 3Z', '#d8c66a') + line('M-3 0L18 -4', '#8f7a2c', 1.6) : line('M0 14V0', '#d8c66a', 1.8) + ell(0, 16, 2.4, 5, '#a58f3a') + line('M0 0L-11 -9M0 0L-5 -13M0 0L5 -13M0 0L11 -9', '#f0e6b0', 1.8)}</g>`, 0.95 + (i % 3) * 0.12)));
  }).join('');
  s += poly([...edge(17, 176, 5, 40), [X1, H], [X0, H]], '#0a120a');
  return appear('gr-strip-seeds', s + foot(P, 41, 5));
}

/** The burnt ground in section, its loam a layer deeper with every fire. */
export function loamBand() {
  const P = PAGE.grove, r = rng(37);
  let s = wide(0, H, P) + hill(3, 30, 14, H, '#0e170d', 250);
  for (const [x, t, l] of [[180, 62, 6], [330, 46, -4], [560, 70, 4], [1010, 58, -6], [1230, 74, 5], [1420, 48, -4], [-110, 66, 5], [1690, 60, -5]]) s += rim((c) => poly([[x - 7, 84], [x - 4 + l * 0.6, 84 - t * 0.6], [x + l, 84 - t], [x + 5 + l * 0.6, 84 - t * 0.55], [x + 9, 84]], c) + poly([[x + l * 0.5, 84 - t * 0.5], [x + 20, 84 - t * 0.8], [x + 22, 84 - t * 0.76], [x + 4, 84 - t * 0.42]], c), '#15100b', '#8a6238', 2.5);
  const tones = ['#5a3d26', '#4d3320', '#40291a', '#342115', '#291a11', '#1f140d'];
  s += '<g class="strata">';
  tones.forEach((c, i) => {
    const y = 82 + i * 17, bits = [];
    for (let k = 0; k < 26; k++) { const x = X0 + r() * FULL, z = 3 + r() * 6; bits.push([[x - z, y + 8], [x, y + 5], [x + z, y + 9], [x, y + 12]]); }
    s += p(poly([...edge(60 + i, y, 7, 80), [X1, H], [X0, H]], c) + path(shapePath(bits), mix(c, i % 2 ? '#c0956a' : '#120c08', 0.35)));
  });
  s += '</g>';
  for (const [x, k] of [[430, 1], [800, 1.3], [1130, 1], [70, 0.8], [1540, 0.9]]) s += move(x, 80, line('M0 0Q-3 26 -16 40T-34 76M0 0Q4 24 20 42T34 82M0 0V70M-9 30L-30 40M10 32L34 38', '#8a6a48', 3) + path('M0 0Q-15 -4 -19 -20Q-3 -19 0 0Z', '#5f8a3c') + path('M0 0Q14 -7 16 -25Q1 -22 0 0Z', '#a9cf6a'), k);
  return appear('gr-strip-loam', s + foot(P, 41, 8));
}

// --- Clockwork ----------------------------------------------------------------------

const spiral = (turns, r0, r1) => { const q = []; for (let i = 0; i <= turns * 20; i++) { const a = (i / 20) * Math.PI * 2, k = r0 + (r1 - r0) * (i / (turns * 20)); q.push(`${n(Math.cos(a) * k)} ${n(Math.sin(a) * k)}`); } return `M${q.join('L')}`; };
const caseBack = () => { let s = wide(0, H, PAGE.clockwork); for (let x = X0 - 120; x < X1; x += 48) s += poly([[x + 70, 0], [x + 94, 0], [x + 24, H], [x, H]], '#160f09'); return s + hang(5, 10, 8, -2, PAGE.clockwork, 200); };

/** A bell for every chime, each deeper than the last. */
export function chimesBand(many) {
  let s = caseBack() + rim((c) => wide(16, 10, c), '#33261a', '#8a6a38', 0, -2.5);
  for (let i = 0; i < many; i++) {
    const x = 110 + (i + 0.5) * (1380 / many), k = 0.62 + (i / (many - 1)) * 0.95, t = 24 + (i / (many - 1)) * 6;
    const shell = 'M-26 62Q-19 52 -18 32Q-17 4 0 4Q17 4 18 32Q19 52 26 62Z';
    s += rect(x - 1.8, 26, 3.6, t, '#6b5230') + p(move(x, 24 + t - 4 * k, move(5, 6, path(shell, '#0a0604')) + path(shell, 'var(--metal)') + path('M-26 62Q-19 52 -18 32Q-17 4 0 4Q-9 10 -10 30Q-11 50 -15 62Z', 'var(--shine)') + rect(-26, 58, 52, 5, 'var(--low)') + circ(0, 68, 6, 'var(--shine)'), k));
  }
  return light('cw-strip-chimes', s + foot(PAGE.clockwork, 41, 5, 90));
}

/** Coiled springs on the bench. */
export function springsBand() {
  let s = caseBack() + rim((c) => wide(164, 8, c), '#33261a', '#8a6a38', 0, -2.5) + wide(172, 20, '#0d0804');
  s += outward(13, 104).map((x, i) => {
    const k = 0.9 + ((i * 5) % 4) * 0.09, y = 164 - 48 * k;
    return p(move(x, y, line(spiral(5, 6, 44), '#0a0604', 8, 'transform="translate(5 6)"') + line(spiral(5, 6, 44), '#8a4a2a', 7) + line(spiral(5, 6, 44), '#e08a58', 4) + path('M44 0Q56 6 54 48L49 48Q50 12 42 5Z', '#d07a4a') + circ(0, 0, 7, '#8a4a2a') + circ(-1.5, -1.5, 4, '#f0b090'), k));
  }).join('');
  return appear('cw-strip-springs', s + foot(PAGE.clockwork, 41, 5, 90));
}

/** The dial of the long case, a small dial for each slot. */
export function partsBand(slots) {
  let s = caseBack();
  s += circ(806, 104, 158, '#0a0604') + circ(800, 98, 158, '#8a6a30') + circ(797, 96, 154, '#d9b45a') + circ(800, 98, 150, '#efe2c4') + circ(800, 98, 112, '#e2d2ac');
  for (let i = 0; i < 60; i++) s += `<g transform="rotate(${i * 6} 800 98)">${rect(i % 5 ? 799.2 : 797.5, -46, i % 5 ? 1.6 : 5, i % 5 ? 8 : 20, '#33261a')}</g>`;
  s += [[-470, 40, 24, 1], [-350, 122, 16, -1], [470, 40, 24, -1], [350, 122, 16, 1], [-640, 120, 20, -1], [640, 120, 20, 1]].map(([dx, y, t, d], i) => { const q = 34 + (t - 16) * 3.4; return move(800 + dx, y, g(`class="spin${d < 0 ? ' rev' : ''}" style="--t:${60 + i * 12}s"`, path(cog(t, q, q * 0.86, q * 0.3), '#5a4526', 'fill-rule="evenodd"')) + circ(0, 0, 6, '#c29a44')); }).join('');
  for (let i = 0; i < slots; i++) {
    const x = 800 + (i - (slots - 1) / 2) * 84, a = [40, 160, 265, 310][i % 4];
    s += p(circ(x, 104, 36, '#8a6a30') + circ(x, 104, 32, 'var(--face)') + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<g transform="rotate(${k * 45} ${x} 104)">${rect(x - 1, 75, 2, 6, '#33261a')}</g>`).join('') + `<g transform="rotate(${a} ${x} 104)">${poly([[x - 2.6, 110], [x, 80], [x + 2.6, 110]], '#a04a30')}</g>` + circ(x, 104, 4, '#33261a'));
  }
  // Seen through a slot in the case.
  s += wide(-4, 16, PAGE.clockwork) + wide(12, 3, '#0a0604') + wide(9, 3, '#8a6a38') + wide(176, 18, PAGE.clockwork) + wide(174, 3, '#8a6a38');
  return light('cw-strip-parts', s);
}

// --- Hollow ---------------------------------------------------------------------------

/** The way down, one chamber after another. */
export function chambersBand(many) {
  const P = PAGE.hollow, r = rng(19);
  const rock = sorter();
  for (let i = 0; i < 26; i++) for (let j = 0; j < 3; j++) { const x = X0 + i * 104 - (j % 2) * 50, y = j * 66 - 6, k = () => (r() - 0.5) * 34; rock.put(['#0f0a1a', '#120d1f', '#0c0815'][Math.floor(r() * 3)], [[x + k(), y + k()], [x + 108 + k(), y + k()], [x + 108 + k(), y + 72 + k()], [x + k(), y + 72 + k()]]); }
  let s = wide(0, H, P) + rock.draw(shapePath) + hang(4, 10, 10, -2, P, 90);
  const at = [];
  for (let i = 0; i < many; i++) at.push([110 + (i + 0.5) * (1380 / many), 58 + (i / many) * 52 + (i % 2 ? 24 : -14)]);
  for (let i = 1; i < many; i++) s += line(`M${n(at[i - 1][0])} ${n(at[i - 1][1])}Q${n((at[i - 1][0] + at[i][0]) / 2)} ${n(at[i - 1][1] + 26)} ${n(at[i][0])} ${n(at[i][1])}`, '#040208', 15);
  s += at.map(([x, y], i) => {
    const w = 36 + r() * 12, hh = 22 + (i / many) * 12, pts = [];
    for (let k = 0; k < 11; k++) { const a = (k / 11) * Math.PI * 2; pts.push([x + Math.cos(a) * w * (0.86 + r() * 0.26), y + Math.sin(a) * hh * (0.86 + r() * 0.26)]); }
    const small = (k) => pts.map(([a, b]) => [x + (a - x) * k, y + (b - y) * k]);
    return p(poly(small(1.12), 'var(--rim)') + poly(pts, 'var(--air)') + g('class="live"', poly(small(0.62), '#3c2470') + move(x, y + hh * 0.78, shard(-13, 5, 18 + (i % 3) * 5, -4, VIOLET) + shard(12, 5, 20 + (i % 2) * 8, 4, VIOLET) + shard(0, 7, 28 + (i % 4) * 4, 0, VIOLET))));
  }).join('');
  return light('ho-strip-chambers', s + foot(P, 41, 8, 80));
}

/** Geodes split open on a ledge. */
export function geodesBand() {
  const P = PAGE.hollow;
  let s = wide(0, H, P) + hill(3, 66, 26, H, '#0f0a19', 190) + ell(800, 160, 560, 120, '#150d20') + ell(800, 160, 300, 100, '#1e1128') + hang(8, 22, 26, -2, '#0c0814', 80) + hill(6, 160, 12, H, '#1a1229', 110);
  s += outward(13, 112).map((x, i) => {
    const k = 1.3 + ((i * 3) % 4) * 0.28;
    return p(ell(x, 171, 44 * k, 5, '#0c0814') + `<g transform="translate(${n(x)} 172) scale(${i % 3 === 1 ? -k : k} ${k})">${geode(ROSE)}</g>`);
  }).join('');
  return appear('ho-strip-geodes', s + foot(P, 41, 7, 80));
}

// --- Stormfront -------------------------------------------------------------------------

/** One strike for every peal, each with more in it than the last. */
export function pealsBand(many) {
  const P = PAGE.stormfront;
  let s = wide(0, H, P) + hill(3, 54, 18, H, '#121936', 220) + hill(5, 98, 18, H, '#1b2448', 240) + hill(6, 136, 14, H, '#27325e', 260);
  for (let i = 0; i < many; i++) {
    const r = rng(200 + i * 13), x = 100 + (i + 0.5) * (1400 / many), wide0 = 5 + (i / many) * 6;
    const arm = (x0, y0, x1, y1, w, steps) => { const l = [], q = []; for (let k = 0; k <= steps; k++) { const f = k / steps, px = x0 + (x1 - x0) * f + (k && k < steps ? (r() - 0.5) * 24 : 0), py = y0 + (y1 - y0) * f, ww = w * (1 - f * 0.75); l.push([px - ww, py]); q.unshift([px + ww, py]); } return [...l, ...q]; };
    const main = arm(x + (r() - 0.5) * 30, 40, x, 166, wide0, 6), extra = [];
    for (let k = 0; k < Math.floor(i / 3); k++) { const y = 70 + r() * 50, d = r() < 0.5 ? -1 : 1; extra.push(arm(x, y, x + d * (26 + r() * 20), y + 34 + r() * 26, wide0 * 0.5, 3)); }
    const body = shapePath([main, ...extra]);
    s += p(g('class="live"', path(body, '#6f84bf', 'transform="translate(-4 0)"')) + path(body, 'var(--bolt-ink)'));
  }
  s += hang(3, 40, 22, -2, '#52669f', 74) + hang(3, 37, 22, -2, '#2c3962', 74) + hang(7, 24, 18, -2, '#1c2548', 90) + hang(9, 6, 8, -2, P, 90);
  s += hill(8, 170, 12, H, '#0b1024', 70) + poly([...edge(8, 168, 12, 70), ...edge(8, 170, 12, 70).reverse()], '#7f95d6');
  return light('sf-strip-peals', s + foot(P, 41, 5));
}

/** Sand cut open, and the glass the lightning left in it. */
export function fulguriteBand() {
  const P = PAGE.stormfront, r = rng(27);
  let s = wide(0, H, P) + hill(3, 24, 10, H, '#141b38', 250) + hill(12, 38, 12, H, '#e8d9b0', 200) + hill(12, 41, 12, H, '#4a4030', 200) + hill(14, 82, 12, H, '#3a3228', 190) + hill(16, 126, 12, H, '#2a2520', 200);
  const grit = sorter();
  for (let i = 0; i < 130; i++) { const x = X0 + r() * FULL, y = 52 + r() * 124; grit.put(r() > 0.5 ? '#5c5040' : '#1e1a17', [x, y, 3 + r() * 3, 2]); }
  s += grit.draw(boxPath);
  s += outward(17, 82).map((x, i) => p(move(x, 34, fulgurite(300 + i * 11, 78 + ((i * 29) % 52), ['#a08850', '#fff0c8'])))).join('');
  return appear('sf-strip-fulg', s + foot(P, 41, 8));
}
