// Tidewater: a night shore cut in half, so you see the sea, the beach and the
// ground under it. The moon is the only light, from the upper left. Page
// colour #060c11.
import { setText, setClass } from '../dom.js';
import { attr, showSvg, dec, f0 } from '../scene.js';
import { X0, X1, n, poly, rect, circ, ell, path, line, g, move, wide, rim, ovalPath, shapePath, sorter, mix, edge, hill, specks, stage, showFirst, rng } from './kit.js';

const PAGE = '#060c11';
const MX = 322, MY = 104;
const DARK = '#050a0f';
const EDGE = '#6fa3c0';

const slopeY = (x) => 372 - ((x - 380) * 110) / 720;
const TOP = [[X0, 398], [-300, 390], [-60, 394], [120, 388], [260, 386], [380, 372], [1000, 277], [1064, 252], [1600, 246], [1700, 226], [1840, 214], [X1, 220]];
const under = (dy, wobble, seed) => { const r = rng(seed); return TOP.map(([x, y]) => [x, y + dy + (r() - 0.5) * wobble]); };
const ground = (pts, fill) => poly([...pts, [X1, 424], [X0, 424]], fill);

/** Water from side to side with a scalloped crest, 60 to a wave. */
function swell(y, fill, light, cls) {
  const crest = `M${X0 - 120} ${y}${'q15 -8 30 0t30 0'.repeat(32)}`;
  return g(`class="wv ${cls}"`, path(`${crest}V${y + 200}H${X0 - 120}Z`, fill) + line(crest, light, 2.5));
}

const cloud = (x, y, k, fill, light, cls, s = '') => g(`class="${cls}"${s}`, move(x, y, poly('-150 0 -118 -14 -70 -12 -44 -30 14 -34 40 -20 92 -24 118 -8 168 -6 190 6 -130 10', light) + poly('-150 4 -112 -8 -66 -6 -40 -22 14 -26 40 -13 90 -16 116 -2 166 0 190 8 100 16 -60 18', fill), k));

function frond(x, tall, tone, i) {
  let left = '', right = '';
  for (let k = 0; k < 6; k++) {
    const y = -tall * (0.12 + k * 0.145), w = 15 - k * 1.5;
    left += `M0 ${n(y)}L${n(-w)} ${n(y - 13)}L${n(-w * 0.35)} ${n(y - 17)}Z`;
    right += `M0 ${n(y - 8)}L${n(w)} ${n(y - 21)}L${n(w * 0.35)} ${n(y - 25)}Z`;
  }
  return g(`class="kb" data-i="${i}"`, move(x, 392, g(`class="sway" style="animation-delay:${-i * 0.7}s"`, poly([[-3, 0], [-2, -tall], [2, -tall - 8], [4, 0]], tone) + path(left, mix(tone, '#9be0b0', 0.35)) + path(right, tone))));
}

function lighthouse() {
  const t = (c) => poly('-13 0 -8 -78 8 -78 13 0', c);
  return g('id="tw-light"',
    g('class="beam"', poly('0 -90 74 -101 74 -82', '#f6eec2', 'opacity=".1"') + poly('0 -90 132 -109 132 -76', '#f6eec2', 'opacity=".06"') + poly('0 -90 -240 -112 -240 -76', '#f6eec2', 'opacity=".06"'))
    + rim(t, '#122434', EDGE, 2.5) + poly('-11.3 -26 -10 -46 10 -46 11.3 -26', '#1e3a50') + rect(-12, -82, 24, 5, '#0b1822') + rect(-6, -98, 12, 16, '#ffe9a0') + poly('-10 -98 0 -110 10 -98', '#0b1822'));
}

function windpump() {
  const sail = (a) => `<g transform="rotate(${a})">${poly('-2 0 -2 -58 2 -58 2 0', '#0c1820')}${poly('2 -14 15 -18 15 -56 2 -58', '#22394a')}${poly('2 -14 15 -18 15 -22 2 -19', '#3f6680')}</g>`;
  return rim((c) => poly('-20 0 -10 -78 10 -78 20 0', c), '#0c1820', EDGE, -2.5) + poly('-13 -78 0 -94 13 -78', '#16283a')
    + rect(-5, -48, 10, 13, '#c9a57a') + g('class="sails"', move(0, -78, g('class="turn"', [0, 90, 180, 270].map(sail).join('') + circ(0, 0, 60, '#000', 'opacity="0"') + circ(0, 0, 4, EDGE))));
}

function hut() {
  return rim((c) => poly('0 0 0 -34 34 -56 96 -56 96 0', c), '#0c161e', EDGE, -2.5) + poly('-8 -32 34 -62 102 -62 102 -52 38 -52 0 -24', '#1b2f3e') + poly('-8 -32 34 -62 102 -62 102 -59 35 -58 -5 -29', '#4a7490')
    + rect(18, -24, 15, 24, '#081016') + rect(48, -34, 13, 13, '#ffd98a') + rect(66, -34, 13, 13, '#ffd98a') + rect(53.6, -34, 2, 13, '#0c161e') + rect(71.6, -34, 2, 13, '#0c161e') + rect(74, -76, 10, 16, '#0c161e');
}

function seal() {
  return rim((c) => path('M-34 0Q-30 -14 -8 -16Q8 -18 14 -30Q18 -40 27 -36L36 -30L27 -26Q28 -10 16 0Z', c), '#101d28', '#8fb8cf', 0, -2.5) + poly('-34 0 -48 -10 -44 0 -50 6 -32 4', '#101d28') + circ(26, -32, 1.8, '#dfeaf0');
}

function boat() {
  return g('class="boat"', rim((c) => poly('-52 -8 52 -8 38 10 -36 10', c), '#4a3420', '#c9a57a', 0, -2.5) + poly('-47 -2 47 -2 44 3 -44 3', '#33230f') + rect(-2, -58, 4, 52, '#6b4f30') + poly('4 -56 4 -14 34 -14', '#8fa6b4') + poly('4 -56 4 -14 13 -14', '#c6d6df') + poly('-4 -52 -4 -14 -24 -14', '#6b8296') + rect(-42, -22, 2, 15, '#6b4f30') + rect(-46, -30, 10, 9, '#ffd98a'));
}

const CORAL = ['#d0708a', '#c9a57a', '#8a86c8'];
function coral(i, x) {
  const c = CORAL[i % 3], l = mix(c, '#ffffff', 0.35);
  const shape = [
    ell(0, -13, 21, 15, c) + line('M-14 -18Q-4 -26 6 -18T18 -14M-16 -9Q-4 -16 8 -9T19 -6', l, 2),
    path('M-3 0L-3 -10L-24 -28L-14 -44L0 -34L14 -46L25 -27L3 -10L3 0Z', c) + line('M0 -8L-15 -34M0 -8L0 -31M0 -8L15 -35', l, 2),
    line('M0 0V-18M0 -18L-12 -30V-42M0 -14L12 -24V-40M0 -18V-46', c, 5) + line('M-13.5 -30V-42M-1.5 -18V-46M10.5 -24V-40', l, 1.6),
  ][i % 3];
  return g(`class="coral" data-i="${i}"`, move(x, 390, shape));
}

/** Things buried in the layers of the shore. */
function buried() {
  const r = rng(29);
  const stones = sorter();
  for (let i = 0; i < 90; i++) {
    const x = -200 + r() * 2200, top = x < 380 ? 392 : x < 1050 ? slopeY(x) : 246;
    const y = top + 26 + r() * Math.max(0, 392 - top);
    if (y < 412) stones.put(['#1c2b38', '#233544', '#16222d'][i % 3], [x, y, 4 + r() * 9, 3 + r() * 4]);
  }
  let s = stones.draw(ovalPath);
  // An ammonite, a fish, an anchor, a jar.
  let coil = 'M0 0';
  for (let i = 1; i < 40; i++) { const a = i * 0.42, rr = 1 + i * 0.52; coil += `L${n(Math.cos(a) * rr)} ${n(Math.sin(a) * rr)}`; }
  s += move(1016, 352, circ(0, 0, 23, '#1a2a37') + line(coil, '#5f7d90', 4));
  s += move(1292, 352, line('M-46 0H34M-34 -10V10M-24 -12V12M-14 -13V13M-4 -13V13M6 -11V11M16 -8V8', '#4d687a', 3) + poly('34 -9 52 0 34 9', '#4d687a') + poly('-46 0 -62 -11 -58 0 -62 11', '#4d687a') + circ(42, -2, 2, PAGE));
  s += move(1470, 338, `<g transform="rotate(24)">${line('M0 -30V24M-13 -20H13M-24 8Q-20 26 0 26Q20 26 24 8', '#3f5a6d', 5)}${circ(0, -35, 6, '#3f5a6d')}${circ(0, -35, 2.5, '#101a23')}</g>`);
  s += move(1140, 384, poly('-9 0 -15 -18 -7 -30 7 -30 15 -18 9 0', '#4f4030') + poly('-15 -18 -7 -30 -3 -30 -9 -18 -5 0 -9 0', '#7a6248') + rect(-9, -34, 18, 5, '#66523c'));
  s += move(560, 402, poly('-26 0 -20 -7 22 -10 28 -3 20 4', '#2a3d4c')) + move(1660, 330, poly('-22 0 -14 -16 8 -20 24 -6 14 8 -10 10', '#1f303e'));
  return s;
}

export function shore(lines, short) {
  let s = wide(0, 420, PAGE);
  // Night in cut layers, each a little lighter toward the horizon.
  s += hill(3, 74, 20, 430, '#081420', 210) + specks(11, 90, 12, 210, '#dfeaf0', 0.75) + hill(5, 142, 22, 430, '#0b1b2a', 240) + hill(8, 204, 18, 430, '#0f2436', 260) + hill(12, 254, 12, 430, '#143047', 300);
  s += g('id="tw-halos"', [[100, 0.045], [84, 0.055], [68, 0.07], [52, 0.09]].map(([r, o]) => circ(MX, MY, r, '#e6eef2', `opacity="${o}"`)).join(''));
  s += circ(MX, MY, 37, '#f2f6f7') + path(`M${MX + 12} ${MY - 35}A37 37 0 0 1 ${MX - 6} ${MY + 36.5}A44 44 0 0 0 ${MX + 12} ${MY - 35}Z`, '#cbd8de') + circ(MX - 12, MY - 10, 7.5, '#d5e0e4') + circ(MX + 5, MY + 13, 5, '#c0cfd6') + circ(MX + 3, MY - 19, 3.5, '#d5e0e4') + circ(MX - 17, MY + 11, 3, '#d5e0e4');
  s += cloud(640, 152, 0.95, '#16314a', '#3d6580', 'drift') + cloud(1200, 92, 1.15, '#11283c', '#2f5570', 'drift slow') + cloud(-190, 120, 1.1, '#11283c', '#2f5570', 'drift slow') + cloud(300, 164, 0.62, '#1a3850', '#6f9bb5', 'drift') + cloud(1830, 160, 1, '#16314a', '#3d6580', 'drift');
  // A headland across the bay.
  const far = '-480 262 -400 236 -300 226 -200 206 -80 200 -10 212 60 206 150 214 214 236 262 262 300 288 300 420 -480 420';
  s += poly(far, '#27495f', 'transform="translate(2 -2.5)"') + poly(far, '#0e2131') + poly('-480 300 -330 258 -160 250 30 262 150 288 190 420 -480 420', '#0b1a27');
  s += move(96, 212, lighthouse());
  s += poly('300 292 420 274 520 262 610 252 700 256 790 248 900 258 1040 262 1180 270 1180 420 300 420', '#122a3d');
  // The sea, with the moon broken up on it.
  s += '<g id="tw-sea">' + swell(274, '#4590b6', '#8cc7e2', 'w1') + swell(306, '#2f7398', '#4590b6', 'w2');
  s += [[300, 62], [313, 42], [326, 74], [340, 30], [353, 52], [367, 24]].map(([y, w], i) => g(`class="glade" style="animation-delay:${-i * 1.3}s"`, poly([[MX - w, y], [MX - w * 0.4, y - 3], [MX + w, y - 1], [MX + w * 0.5, y + 3]], '#e3f2f8', `opacity="${n(0.8 - i * 0.1)}"`))).join('');
  s += g('id="tw-boat"', move(222, 276, boat())) + swell(342, '#1f5676', '#2f7398', 'w3') + swell(378, '#183f59', '#1f5676', 'w1') + '</g>';
  // On the sea floor: rocks, kelp, coral, a few fish.
  s += '<g class="fish">' + [[90, 352, 1], [122, 361, 0.8], [66, 366, 0.7], [-150, 350, 1], [-184, 362, 0.8]].map(([x, y, k]) => move(x, y, path('M-13 0Q0 -9 14 0Q0 8 -13 0L-22 -6V6Z', '#9cc9de', 'opacity=".55"'), k)).join('') + '</g>';
  s += g('id="tw-seal" transform="translate(92 0)"', rim((c) => poly('-116 400 -102 330 -76 296 -40 284 6 288 34 322 52 400', c), '#0b1721', '#5f8ea8', 2.5, -2) + poly('-76 296 -40 284 -52 340 -84 372', '#172938') + move(-28, 289, seal()));
  const kx = [70, 112, 156, 214, 262, 306, 338, -140, -190, -250];
  s += kx.map((x, i) => frond(x, 56 + ((i * 37) % 34), i % 2 ? '#2f7a4c' : '#3f9460', i)).join('');
  s += [92, 180, 240, 288, 134, 326].map((x, i) => coral(i, x)).join('');
  // The shore in section: sand, clay, stone, each with its own edge.
  s += ground(under(-3, 0, 1), '#8fb8cf') + ground(TOP, '#33424c') + ground(under(9, 3, 2), '#222f39') + ground(under(27, 9, 3), '#18232c') + ground(under(58, 16, 4), '#101a22') + ground(under(98, 22, 5), '#0b131a');
  s += buried();
  // Beach stones and wrack along the slope.
  s += [[472, 7], [588, 5], [700, 8], [842, 6], [930, 9]].map(([x, w]) => ell(x, slopeY(x) - 1.5, w, w * 0.55, '#4d6373') + ell(x - 1.5, slopeY(x) - 3, w * 0.55, w * 0.25, '#93b4c6')).join('');
  // Behind the pools: the pump and the salter's hut.
  s += move(1118, 251, windpump()) + move(1676, 230, hut(), 1.05);
  s += g('id="tw-gate"', rim((c) => rect(1086, 214, 7, 44, c) + rect(1106, 214, 7, 44, c) + rect(1080, 208, 39, 7, c), '#3a2a1a', '#c9a57a', -2, -1.5) + rect(1093, 222, 13, 33, '#6b4f30') + [230, 238, 246].map((y) => rect(1093, y, 13, 1.6, '#3a2a1a')).join(''));
  lines.forEach((p, i) => { s += `<g class="peg" data-i="${i}">${rect(-2, -21, 3.4, 25, '#8c7355')}${rect(-2, -21, 1.2, 25, '#d0b48e')}<polygon class="flag" points="1.4 -21 16 -15.5 1.4 -10"/><text class="r" y="${i % 2 ? -46 : -28}" style="text-anchor:middle"></text></g>`; });
  // Pools cut into the shelf, lined with salt.
  for (let i = 0; i < 5; i++) {
    const x = 1164 + i * 62;
    s += `<g class="pool">${poly([[x - 3, 248], [x + 53, 248], [x + 45, 277], [x + 5, 277]], '#9db4c1')}${poly([[x, 248], [x + 50, 248], [x + 43, 274], [x + 7, 274]], '#060d13')}<rect class="brine" x="${x + 7}" y="274" width="36" height="0" fill="#4f9fc6"/><rect class="shinel" x="${x + 7}" y="274" width="36" height="2.5" fill="#bfe4f3"/></g>`;
  }
  const logAt = [[1008, 262, -9], [1022, 254, -9], [1016, 246, -5], [1030, 238, -7], [1024, 230, -3]];
  logAt.forEach(([x, y, a], i) => { s += `<g class="log"><g transform="translate(${x} ${y}) rotate(${a})">${rect(-32, -9, 64, 9, '#6b4f30')}${rect(-32, -9, 64, 2.5, '#c9a57a')}${rect(-32, -9, 6, 9, '#a5845c')}${rect(4 + i * 3, -6, 14, 1.6, '#4a3520')}${i % 2 ? poly('14 -9 20 -18 23 -17 20 -9', '#6b4f30') : ''}</g></g>`; });
  s += `<g id="tw-salt">${poly('-62 0 -44 -20 -22 -34 0 -52 20 -36 42 -24 66 0', '#b9cad4')}${poly('-62 0 -44 -20 -22 -34 0 -52 -8 -28 -26 -12 -24 0', '#ffffff')}${poly('0 -52 20 -36 14 -18 -8 -28', '#dbe6ec')}${poly('20 -36 42 -24 66 0 32 0 14 -18', '#96abb8')}</g>`;
  // Marram grass, then the ground runs out into the page.
  const r = rng(43), blades = [];
  for (const [x, y] of [[1066, 254], [1500, 248], [1626, 241], [1650, 238], [1800, 218], [1880, 217], [1960, 218], [2030, 220]]) for (let i = 0; i < 7; i++) { const b = x + i * 4, t = 12 + r() * 16, l = (r() - 0.3) * 16; blades.push([[b, y], [b + l, y - t], [b + 3, y]]); }
  s += path(shapePath(blades), '#3f5a4c') + poly([...edge(41, 419, 13, 60), [X1, 424], [X0, 424]], PAGE);

  const sc = stage('tw-scene', s);
  const sea = sc.q('#tw-sea'), gate = sc.q('#tw-gate'), halos = sc.qa('#tw-halos circle').reverse(), blade = sc.qa('.kb'), logs = sc.qa('.log'), salt = sc.q('#tw-salt');
  const pegs = sc.qa('.peg').map((el) => ({ el, text: el.querySelector('text') }));
  const pools = sc.qa('.pool').map((el) => ({ el, brine: el.querySelector('.brine'), top: el.querySelector('.shinel') }));
  const corals = sc.qa('.coral');
  const at = (id) => lines.findIndex((p) => p.id === id);
  const seen = [['#tw-boat', 'slipway'], ['#tw-seal', 'seal'], ['#tw-light', 'light']].map(([q, id]) => [sc.q(q), at(id)]);

  return {
    el: sc.el,
    /** level: 0 low water, 1 high. fill: how full the pools are. plots: open reef plots. */
    update(t, d, { level, fill, max, plots }) {
      sea.style.transform = `translateY(${f0((1 - level) * 62)}px)`;
      showSvg(gate, !t.open);
      setClass(sc.el, 'open', t.open);
      showFirst(halos, Math.min(4, t.feeds.moon));
      showFirst(blade, t.kelp > 0 ? Math.min(blade.length, 1 + Math.floor(Math.log10(t.kelp + 1) * 2.4)) : 0);
      showFirst(corals, plots);
      for (const [el, i] of seen) showSvg(el, t.bestLines > i);
      pegs.forEach((p, i) => {
        const on = i < max && i <= t.bestLines;
        showSvg(p.el, on);
        if (!on) return;
        const x = 440 + (i * 520) / Math.max(1, max - 1);
        attr(p.el, 'transform', `translate(${f0(x)} ${f0(slopeY(x))})`);
        setClass(p.el, 'lit', i < d.lines);
        setText(p.text, short(lines[i].salt));
      });
      const many = t.open ? Math.min(5, 1 + t.feeds.pool) : 0;
      pools.forEach((p, i) => {
        showSvg(p.el, i < many);
        if (i >= many) return;
        attr(p.brine, 'height', f0(fill * 23)); attr(p.brine, 'y', f0(274 - fill * 23));
        attr(p.top, 'y', f0(274 - fill * 23)); showSvg(p.top, fill > 0.05);
      });
      showFirst(logs, t.totalDriftwood.gt(0) ? Math.min(5, 1 + Math.floor(dec(t.totalDriftwood) / 2)) : 0);
      showSvg(salt, t.salt.gt(0));
      if (t.salt.gt(0)) attr(salt, 'transform', `translate(1556 250) scale(${(0.35 + 0.75 * Math.min(1, dec(t.salt) / 14)).toFixed(2)})`);
    },
  };
}
