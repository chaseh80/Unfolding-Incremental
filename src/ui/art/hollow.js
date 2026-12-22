// Hollow: a cave that lights itself. The crystal is the lamp, low and in the
// middle, so rock is lit from below. Page colour #07050c.
import { setText, setClass } from '../dom.js';
import { attr, showSvg, dec, f0 } from '../scene.js';
import { X0, X1, n, poly, rect, circ, path, line, g, move, wide, shapePath, sorter, mix, edge, hill, stage, showFirst, rng } from './kit.js';

const PAGE = '#07050c';
const CX = 800, CY = 330;

/** One shard: a lit face, a middle face, a shaded one, and a bright cut at the tip. */
export function shard(x, w, tall, lean, [dark, mid, light, white]) {
  const top = -tall, sh = -tall * 0.8, tip = [x + lean, top];
  return poly([[x - w, 0], [x - w + lean * 0.7, sh], tip, [x - w * 0.15 + lean * 0.6, sh * 0.92], [x - w * 0.2, 0]], light)
    + poly([[x - w * 0.2, 0], [x - w * 0.15 + lean * 0.6, sh * 0.92], tip, [x + w * 0.7 + lean * 0.7, sh * 0.96], [x + w * 0.6, 0]], mid)
    + poly([[x + w * 0.6, 0], [x + w * 0.7 + lean * 0.7, sh * 0.96], tip, [x + w + lean * 0.6, sh * 0.78], [x + w, 0]], dark)
    + poly([[x - w + lean * 0.7, sh], tip, [x - w * 0.15 + lean * 0.6, sh * 0.92]], white);
}
export const VIOLET = ['#4a2f86', '#7a50c4', '#a67be6', '#e2d0ff'];
export const ROSE = ['#6a2f4c', '#b35c80', '#e39ab5', '#ffe0ea'];
const DEEP = ['#2c1c54', '#472f7c', '#6a48a8', '#a98be0'];

function clusterOf(seed, tones) {
  const r = rng(seed);
  const list = [[-46, 10, 34 + r() * 26, -16], [44, 11, 38 + r() * 26, 15], [-24, 14, 66 + r() * 36, -10], [24, 14, 70 + r() * 34, 9], [0, 19, 104 + r() * 40, r() * 10 - 5], [-9, 9, 40 + r() * 14, -7], [36, 7, 22 + r() * 10, 8]];
  return poly('-66 4 -50 -8 -20 -4 12 -10 48 -6 64 4', '#120b20') + list.map(([x, w, t, l]) => shard(x, w, t, l, tones)).join('');
}

/** Rock hanging down: long facets, lit on their lower ends. */
function ceiling(seed, base, len, step, tone, face, light) {
  const r = rng(seed);
  const body = [[X0, -4], [X0, base]], faces = [], tips = [];
  for (let x = X0; x < X1; x += step * (0.6 + r() * 0.9)) {
    const w = step * (0.32 + r() * 0.3), t = len * (r() * r() + 0.12), y = base + Math.sin(x * 0.006 + seed) * 14;
    body.push([x, y], [x + w * 0.38, y + t * 0.5], [x + w * 0.52, y + t], [x + w * 0.66, y + t * 0.46], [x + w, y - 3]);
    faces.push([[x + w * 0.1, y - 2], [x + w * 0.38, y + t * 0.5], [x + w * 0.52, y + t], [x + w * 0.48, y + t * 0.3], [x + w * 0.4, y - 6]]);
    if (t > len * 0.22) tips.push([[x + w * 0.38, y + t * 0.5], [x + w * 0.52, y + t], [x + w * 0.66, y + t * 0.46], [x + w * 0.52, y + t * 0.72]]);
  }
  body.push([X1, base], [X1, -4]);
  return poly(body, tone) + path(shapePath(faces), face) + path(shapePath(tips), light);
}

function wallRock() {
  const r = rng(23);
  const s = sorter();
  for (let gx = 0; gx < 26; gx++) for (let gy = 0; gy < 5; gy++) {
    const x = X0 + gx * 102 - (gy % 2) * 50, y = 30 + gy * 72;
    const j = () => (r() - 0.5) * 38;
    const a = [x + j(), y + j()], b = [x + 104 + j(), y + j()], c = [x + 104 + j(), y + 74 + j()], d = [x + j(), y + 74 + j()];
    const dist = Math.hypot(x + 50 - CX, (y + 36 - CY) * 1.4) / 720;
    const near = Math.max(0, Math.round((1 - dist) * 5) / 5);
    const tone = (k) => mix(mix('#0c0814', '#130d20', k), '#2a1c48', near * 0.8);
    s.put(tone(Math.round(r() * 2) / 2), [a, b, d]);
    s.put(tone(Math.round(r() * 2) / 2), [b, c, d]);
  }
  return s.draw(shapePath);
}

/** Half a geode, open to the front, crystals standing in it. base at 0 0, 46 tall. */
export function geode(tones) {
  return poly('-38 0 -42 -18 -28 -38 -2 -46 26 -38 40 -20 36 0', '#241a32') + poly('-42 -18 -28 -38 -2 -46 -4 -42 -25 -34 -37 -17', '#5b4a72')
    + poly('-28 -4 -32 -18 -20 -31 0 -37 20 -30 30 -17 26 -4', tones[0]) + poly('-25 -4 -28 -17 -17 -28 0 -34 17 -27 26 -16 23 -4', mix(tones[0], tones[1], 0.35))
    // Two rows of crystals: a dim one behind, a lit one in front.
    + [[-15, 6, -17, -22], [-5, 6, -4, -31], [6, 6, 8, -28], [16, 5, 18, -19]].map(([x, w, tx, ty]) => poly([[x - w, -4], [tx, ty], [x + w, -4]], tones[1])).join('')
    + [[-20, 4, -22, -13], [-11, 5, -13, -19], [-1, 6, 1, -23], [10, 5, 13, -17], [20, 4, 22, -12]].map(([x, w, tx, ty]) => poly([[x - w, -4], [tx, ty], [x + w, -4]], tones[2]) + poly([[x - w, -4], [tx, ty], [x - w * 0.35, -4]], tones[3])).join('');
}

function camp() {
  // A miner's corner: a ladder up out of the picture, a lantern, a cart.
  const wood = '#2a1d1a', lit = '#8a6a5a';
  let s = '';
  for (const x of [92, 128]) s += rect(x + 2, 26, 7, 350, lit) + rect(x, 26, 7, 350, wood);
  for (let y = 48; y < 370; y += 27) s += rect(92, y + 2, 43, 5, lit) + rect(92, y, 43, 5, wood);
  s += line('M192 62V126', '#3a2c4a', 2) + circ(192, 146, 44, '#ffcf8a', 'opacity=".05"') + circ(192, 146, 27, '#ffcf8a', 'opacity=".09"') + rect(184, 126, 16, 4, wood) + rect(186, 130, 12, 24, '#ffcf8a') + rect(190.5, 130, 3, 24, '#fff3d6') + rect(183, 154, 18, 5, wood);
  s += line('M226 384H396', '#3a3048', 4) + line('M226 389H396', '#1a1424', 3);
  s += move(300, 380, poly('-50 -48 50 -48 40 -12 -40 -12', '#1c1428') + poly('50 -48 40 -12 30 -12 38 -48', '#5b4a72') + rect(-54, -52, 108, 6, '#3a2c50') + move(0, -50, shard(-22, 9, 28, -5, DEEP) + shard(2, 11, 36, 2, VIOLET) + shard(24, 8, 24, 6, DEEP)) + [-25, 25].map((x) => circ(x, -5, 10, '#0c0814') + circ(x, -5, 7, '#4a3a62') + circ(x, -5, 2.5, '#0c0814')).join(''));
  s += move(404, 380, line('M0 0L22 -56', '#6b5046', 5) + path('M4 -62Q24 -66 44 -48L40 -46Q22 -58 6 -54Z', '#8a7ca0'));
  return g('id="ho-camp"', s);
}

const SPOT = [[640, 1.05], [968, 1.1], [520, 0.95], [1086, 0.95], [1204, 1.05], [726, 0.62], [884, 0.66], [1330, 0.9], [452, 0.6], [1268, 0.6], [-120, 1.1], [1700, 1.15], [-300, 0.9], [1880, 0.95]];

export function cave(chambers, short) {
  const COL_X = 1454, TOP = 40, BOT = 330, span = BOT - TOP;
  let s = wide(0, 420, PAGE) + wallRock();
  s += g('id="ho-glow"', [[430, 0.05], [310, 0.07], [200, 0.09]].map(([q, o]) => circ(CX, CY, q, '#9a6fe0', `opacity="${o}"`)).join(''));
  // Passages leading off.
  for (const [x, y, k] of [[420, 330, 1], [1150, 326, 1.15], [1780, 330, 1.2], [-220, 330, 1.1]]) s += move(x, y, poly('-64 40 -60 -30 -38 -70 6 -84 42 -62 62 -20 66 40', '#3a2a5e') + poly('-56 40 -52 -28 -32 -62 6 -75 36 -56 54 -18 58 40', '#090611') + poly('-30 40 -26 -6 -6 -30 20 -20 34 40', '#120b1e'), k);
  s += ceiling(5, 34, 120, 62, '#181026', '#22173a', '#3c2a62');
  // Crystals growing down, then a nearer, darker ceiling.
  s += g('class="hangers"', [[590, 46, 0.62], [1020, 44, 0.7], [1240, 48, 0.54], [330, 44, 0.54], [-60, 46, 0.62], [1840, 46, 0.62]].map(([x, y, k], i) => g('class="hanger"', `<g transform="translate(${x} ${y}) scale(${k} ${-k})">${clusterOf(40 + i, DEEP)}</g>`)).join(''));
  s += ceiling(9, 18, 86, 84, '#0e0918', '#140d24', '#2a1c48') + wide(-4, 14, PAGE);
  s += g('id="ho-worms"', (() => { const r = rng(71); let w = ''; for (let i = 0; i < 26; i++) { const x = 240 + r() * 1100, y = 44 + r() * 40, l = 10 + r() * 26; w += rect(x, y, 1.4, l, '#5f8fae', 'opacity=".5"') + rect(x - 1.2, y + l, 4, 4, '#bff0ff'); } return w; })());
  // Floor in steps; the lake lies in the near one and holds the light.
  s += hill(31, 352, 18, 430, '#1b122c', 120) + hill(33, 366, 14, 430, '#120c1f', 90);
  s += poly('470 384 560 374 760 370 960 371 1090 376 1160 386 1080 398 860 404 640 402 520 396', '#5b3f8a') + poly('482 385 566 377 760 373 956 374 1082 379 1146 387 1072 396 858 401 646 399 528 394', '#1d1338')
    + g('id="ho-lake"', [[640, 382, 46], [968, 384, 50], [780, 380, 60], [860, 391, 40], [720, 393, 34], [1040, 390, 26], [580, 389, 22]].map(([x, y, w], i) => g(`class="gleam" style="animation-delay:${-i * 1.1}s"`, poly([[x - w, y], [x - w * 0.3, y - 2.4], [x + w, y - 0.6], [x + w * 0.4, y + 2.4]], i % 2 ? '#7a50c4' : '#a67be6'))).join(''));
  s += camp();
  s += SPOT.map(([x, k], i) => g('class="cluster"', move(x, 372 + (k > 0.8 ? 2 : -8), `<g class="cs">${clusterOf(7 + i, k > 0.8 ? VIOLET : DEEP)}</g>`, k))).join('');
  // The core: a great geode in the back wall, that opens at the bottom of the shaft.
  s += [[196, 404, 0.62], [1240, 402, 0.8], [1370, 406, 0.66], [420, 408, 0.5], [1600, 404, 0.8], [40, 406, 0.7]].map(([x, y, k]) => g('class="geode"', move(x, y, geode(ROSE), k))).join('');
  const r = rng(91);
  s += '<g class="glints">';
  for (let i = 0; i < 14; i++) s += `<rect class="gl" x="${f0(180 + r() * 1200)}" y="${f0(110 + r() * 240)}" width="4" height="4" fill="#efe4ff" style="animation-delay:${n(-i * 0.8)}s;animation-duration:${6 + (i % 4)}s"/>`;
  s += '</g>';
  // The shaft, a notch for each chamber: a timbered bore with a cage on a rope.
  s += rect(COL_X - 10, TOP - 14, 44, span + 28, '#040208') + rect(COL_X - 10, TOP - 14, 3, span + 28, '#7a50c4');
  s += rect(COL_X, TOP, 24, span, '#1a1229') + rect(COL_X + 18, TOP, 6, span, '#120c1e');
  s += `<rect id="ho-fill" x="${COL_X}" y="${BOT}" width="24" height="0" fill="#a67be6"/><rect id="ho-fill2" x="${COL_X}" y="${BOT}" width="7" height="0" fill="#e2d0ff"/>`;
  s += rect(COL_X - 15, TOP - 18, 54, 7, '#2c1f42') + poly([[COL_X - 14, BOT + 12], [COL_X + 38, BOT + 12], [COL_X + 30, BOT + 26], [COL_X - 6, BOT + 26]], '#2c1f42') + poly([[COL_X + 12, BOT + 4], [COL_X + 24, BOT + 15], [COL_X + 12, BOT + 38], [COL_X, BOT + 15]], '#a67be6') + poly([[COL_X + 12, BOT + 4], [COL_X, BOT + 15], [COL_X + 12, BOT + 38]], '#e2d0ff');
  chambers.forEach(() => { s += `<g class="tick"><rect x="${COL_X + 26}" y="-1" width="11" height="2"/><text class="r" x="${COL_X + 44}" y="5"></text></g>`; });
  s += poly([...edge(53, 419, 11, 70), [X1, 426], [X0, 426]], PAGE);

  const sc = stage('ho-scene', s);
  const clusters = sc.qa('.cluster').map((el) => ({ el, cs: el.querySelector('.cs') }));
  const glow = sc.q('#ho-glow'), lake = sc.q('#ho-lake'), geodes = sc.qa('.geode'), hangers = sc.qa('.hanger'), worms = sc.q('#ho-worms');
  const fill = sc.q('#ho-fill'), fill2 = sc.q('#ho-fill2');
  const ticks = sc.qa('.tick').map((el) => ({ el, text: el.querySelector('text') }));

  return {
    el: sc.el,
    update(c, d, pos, max) {
      attr(glow, 'opacity', c.open ? (0.25 + 0.75 * pos).toFixed(2) : '0.1');
      attr(lake, 'opacity', c.open ? (0.2 + 0.7 * pos).toFixed(2) : '0.1');
      const many = c.open ? Math.min(SPOT.length, 1 + Math.floor(d.facets / 2)) : 0;
      const k = (0.4 + 0.72 * pos).toFixed(2);
      clusters.forEach((x, i) => { showSvg(x.el, i < many); if (i < many) attr(x.cs, 'transform', `scale(${k})`); });
      showFirst(hangers, Math.floor(many / 2));
      showSvg(worms, !!c.nodes && !!c.nodes.worms);
      showFirst(geodes, c.totalGeodes.gt(0) ? Math.min(6, 1 + Math.floor(dec(c.totalGeodes) / 2.5)) : 0);
      for (const el of [fill, fill2]) { attr(el, 'y', f0(BOT - pos * span)); attr(el, 'height', f0(pos * span)); }
      ticks.forEach((t, i) => {
        const on = i < max && i <= c.bestChambers;
        showSvg(t.el, on);
        if (!on) return;
        attr(t.el, 'transform', `translate(0 ${f0(BOT - ((i + 1) / max) * span)})`);
        setClass(t.el, 'lit', i < d.chambers);
        setText(t.text, short(chambers[i].crystal));
      });
    },
  };
}
