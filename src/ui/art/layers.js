// The layers above the worlds: the Atlas, Eclipse, the Observatory and Nova.
import { setClass } from '../dom.js';
import { showSvg, dec, WORLD_COLOUR as COLOUR, makeScene } from '../scene.js';
import { X0, X1, FULL, n, poly, rect, circ, ell, path, line, g, move, wide, rim, mix, edge, hill, cog, star, specks, stage, showFirst, rng } from './kit.js';
import { shard, VIOLET } from './hollow.js';
import { pine } from './grove.js';

export const IDS = ['cinder', 'tidewater', 'grove', 'clockwork', 'hollow', 'stormfront'];

const wave = (y, from, to, w = 16, a = 5) => { let d = `M${from} ${y}`; for (let x = from; x < to; x += w) d += `q${w / 4} ${-a} ${w / 2} 0t${w / 2} 0`; return d; };

/** Each world as a small cut-paper picture, about 60 across, centred on 0 0. */
const FACE = {
  cinder: () => rect(-34, -34, 68, 68, '#1c0f0a') + rect(-34, 18, 68, 18, '#0c0706') + poly('-20 20 -17 0 -10 8 -4 -22 4 -4 10 -14 14 4 18 -4 20 20', '#e8501a') + poly('-13 20 -10 5 -5 10 -1 -10 5 4 9 0 13 20', '#ff9a2e') + poly('-6 20 -3 8 1 2 5 12 7 20', '#ffe08a'),
  tidewater: () => rect(-34, -34, 68, 68, '#0c1d2c') + circ(8, -11, 10, '#e9f0f3') + path(`${wave(6, -40, 40)}V40H-40Z`, '#4590b6') + path(`${wave(15, -46, 40)}V40H-46Z`, '#2b6a8c') + path(`${wave(24, -40, 40)}V40H-40Z`, '#183f59'),
  grove: () => rect(-34, -34, 68, 68, '#22361d') + circ(10, 0, 12, '#f2dd8c') + poly('-34 14 -10 6 14 12 34 6 34 36 -34 36', '#16261a') + move(-7, 26, pine('#0a130b', '#93ad48', 2), 0.36) + poly('-34 24 0 21 34 25 34 36 -34 36', '#0a130b'),
  clockwork: () => rect(-34, -34, 68, 68, '#21160c') + path(cog(12, 24, 19), '#c29a44') + circ(0, 0, 12, '#8a6a30') + circ(0, 0, 4, '#21160c') + move(24, 24, path(cog(9, 15, 11), '#7d6238')) + [0, 1, 2, 3, 4].map((i) => circ(Math.cos(i * 1.257) * 14.5, Math.sin(i * 1.257) * 14.5, 2.6, '#21160c')).join(''),
  hollow: () => rect(-34, -34, 68, 68, '#170f28') + poly('-34 -34 34 -34 34 -24 20 -14 12 -26 -4 -12 -14 -26 -26 -16 -34 -24', '#0c0814') + move(0, 24, shard(-14, 7, 26, -6, VIOLET) + shard(13, 7, 30, 7, VIOLET) + shard(0, 9, 44, 1, VIOLET)) + rect(-34, 22, 68, 14, '#0c0814'),
  stormfront: () => rect(-34, -34, 68, 68, '#232c52') + poly('-34 -34 34 -34 34 -8 22 -2 10 -8 -4 0 -16 -8 -26 -3 -34 -9', '#3a4a78') + poly('2 -6 -9 12 -1 11 -6 28 11 6 3 7 10 -6', '#eef4ff') + rect(-34, 25, 68, 12, '#0f1630'),
};

let clips = 0;
/** A world's face in a round frame. */
export function medal(id, r = 34) {
  const c = `md${clips += 1}`;
  return `<defs><clipPath id="${c}"><circle r="31"/></clipPath></defs>` + g(`class="medal"${r !== 34 ? ` transform="scale(${r / 34})"` : ''}`, circ(3, 4, 34, '#050508') + circ(0, 0, 34, COLOUR[id]) + `<g clip-path="url(#${c})">${FACE[id]()}</g>`);
}

/** The strip at the head of a world's own tab in the Atlas and Eclipse. */
export function worldBand(id, page) {
  const c = COLOUR[id];
  let s = '';
  for (const side of [-1, 1]) {
    s += rect(side < 0 ? 800 - 420 : 800 + 70, 94, 350, 2, mix(page, c, 0.55));
    for (let i = 0; i < 6; i++) s += poly(star(800 + side * (110 + i * 58), 95, i % 2 ? 5 : 9, i % 2 ? 1.6 : 2.4), mix(page, c, 0.95 - i * 0.13));
  }
  s += circ(800, 95, 66, mix(page, c, 0.1)) + circ(800, 95, 56, mix(page, c, 0.2)) + move(800, 95, medal(id, 45));
  return makeScene('band crest', `<svg viewBox="0 0 1600 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`).el;
}

// --- The Atlas ---------------------------------------------------------------
// A map folded like an accordion. Each world is a panel; one you have not
// opened is still in shadow. A world's own routes show while its emblem is pointed at.

export const NODE_X = (i) => 1600 * (i + 0.5) / 6;
export const NODE_Y = (i) => 176 - 56 * Math.sin(Math.PI * (i + 0.5) / 6);
const ROUTES = {
  r_drift: [[1, 0]], r_sun: [[0, 1]], r_ash: [[0, 2]], r_mist: [[1, 2]], r_timber: [[2, 0], [2, 1]], r_parts: [[0, 3]],
  r_works: [[3, 1], [3, 2]], r_crystal: [[4, 0], [4, 2], [4, 3]], r_front: [[0, 5], [2, 5], [4, 5]],
};

export function atlasChart() {
  const W = 1600 / 6;
  const fold = (i) => (i % 2 ? [38, 372] : [16, 394]);
  let s = '';
  const outline = [];
  for (let i = 0; i <= 6; i++) outline.push([i * W, fold(i)[0]]);
  for (let i = 6; i >= 0; i--) outline.push([i * W, fold(i)[1]]);
  s += `<defs><clipPath id="atl-map">${poly(outline, '#fff')}</clipPath></defs>`;
  s += poly(outline.map(([x, y]) => [x + 7, y + 8]), '#050508');
  IDS.forEach((id, i) => {
    const [t0, b0] = fold(i), [t1, b1] = fold(i + 1);
    const p = [[i * W, t0], [(i + 1) * W, t1], [(i + 1) * W, b1], [i * W, b0]];
    s += g(`class="panel-dark"`, poly(p, i % 2 ? '#0c0d13' : '#0e1017')) + g(`class="page" data-w="${id}"`, poly(p, mix(i % 2 ? '#11131c' : '#181b27', COLOUR[id], i % 2 ? 0.05 : 0.075)));
  });
  s += '<g clip-path="url(#atl-map)">';
  // A few stars and nothing else: ruled lines here fought with the worlds.
  const r = rng(11);
  for (let i = 0; i < 80; i++) { const x = r() * 1600, y = r() * 400, big = r() > 0.86; if (y > 212 && y < 350) continue; s += big ? poly(star(x, y, 5, 1.3), '#8a8d9c') : circ(x, y, 1.3, '#5a5d6e'); }
  s += '</g>';
  // Creases: a lit edge on one side of every fold, shade on the other.
  for (let i = 1; i < 6; i++) { const [t, b] = fold(i); s += rect(i * W - 1, t, 1.6, b - t, i % 2 ? '#050508' : '#3a3e50'); }
  s += line(`M${outline.slice(0, 7).map((p) => p.map(n).join(' ')).join('L')}`, '#5a5e72', 2);
  // Routes: an arc from the world that gives to the one that gets.
  const arcs = [];
  for (const [id, list] of Object.entries(ROUTES)) for (const [a, b] of list) {
    const d = Math.abs(a - b), dir = Math.sign(b - a), x1 = NODE_X(a) + dir * 24, x2 = NODE_X(b) - dir * 24;
    const y1 = NODE_Y(a) - 34, y2 = NODE_Y(b) - 34, top = Math.min(y1, y2) - 22 - d * 17 - (dir > 0 ? 9 : 0);
    const ang = Math.atan2(y2 - top, x2 - (x1 + x2) / 2);
    const tip = [[x2, y2], [x2 - Math.cos(ang - 0.4) * 11, y2 - Math.sin(ang - 0.4) * 11], [x2 - Math.cos(ang + 0.4) * 11, y2 - Math.sin(ang + 0.4) * 11]];
    arcs.push(g(`class="route" data-r="${id}" data-a="${a}" data-b="${b}"`, line(`M${n(x1)} ${n(y1)}Q${n((x1 + x2) / 2)} ${n(top)} ${n(x2)} ${n(y2)}`, COLOUR[IDS[a]], 2, 'stroke-dasharray="7 6" opacity=".75"') + poly(tip, COLOUR[IDS[a]], 'opacity=".9"')));
  }
  for (let i = 0; i < 5; i++) s += `<line class="seg" x1="${n(NODE_X(i))}" y1="${n(NODE_Y(i))}" x2="${n(NODE_X(i + 1))}" y2="${n(NODE_Y(i + 1))}"/>`;
  s += arcs.join('');
  IDS.forEach((id, i) => {
    const c = COLOUR[id];
    s += move(NODE_X(i), NODE_Y(i), circ(0, 0, 22, 'none', 'class="unseen"')
      + g('class="node"', circ(0, 0, 48, c, 'class="halo"') + poly(star(0, 0, 58, 13), c, 'class="spike"') + poly(star(0, 0, 45, 15, 4, -Math.PI / 4), c, 'class="spike soft"') + medal(id, 33) + circ(0, 0, 31, '#0a0b10', 'class="dimmer"')));
  });
  const sc = stage('atl-scene', s);
  const pick = (q) => sc.qa(q);
  const nodes = pick('.node'), unseen = pick('.unseen'), pages = pick('.page'), segs = pick('.seg'), routes = pick('.route');
  /** Shows the routes to and from one world, or none. */
  const point = (at) => routes.forEach((el) => setClass(el, 'show', at !== null && (Number(el.dataset.a) === at || Number(el.dataset.b) === at)));
  nodes.forEach((el, i) => { el.addEventListener('mouseenter', () => point(i)); el.addEventListener('mouseleave', () => point(null)); });
  return {
    el: sc.el,
    /** open and shining: one flag for each world. owned(id): whether a route is yours. */
    update(open, shining, owned) {
      open.forEach((on, i) => {
        showSvg(nodes[i], on); showSvg(unseen[i], !on); showSvg(pages[i], on);
        setClass(nodes[i], 'shining', on && shining[i]);
        if (i > 0) setClass(segs[i - 1], 'open', on);
      });
      routes.forEach((el) => showSvg(el, owned(el.dataset.r)));
    },
  };
}

// --- Eclipse -----------------------------------------------------------------
// A black sun over the six worlds. Each world's silhouette has a light in it
// that burns while that world is shining.

const LAND = {
  cinder: [150, (c) => poly('-62 0 -62 -30 -40 -46 -14 -46 -14 -30 0 -30 0 -92 24 -92 24 -30 58 -30 58 0', c) + rect(-3, -96, 30, 6, c), rect(-46, -22, 12, 22, 'var(--on)') + rect(34, -20, 10, 10, 'var(--on)')],
  tidewater: [330, (c) => poly('-70 0 -56 -12 -20 -20 26 -18 60 -6 72 0', c) + poly('-9 -18 -5 -82 7 -82 11 -18', c) + rect(-8, -86, 18, 5, c) + poly('-6 -96 1 -104 8 -96', c), rect(-4, -96, 10, 11, 'var(--on)')],
  grove: [520, (c) => [[-46, 0.5], [-20, 0.76], [12, 0.56], [38, 0.7], [62, 0.44]].map(([x, k]) => move(x, 2, poly('-34 -20 -12 -52 -24 -50 -7 -86 -14 -84 0 -128 14 -84 7 -86 24 -50 12 -52 34 -20 5 -20 5 0 -5 0 -5 -20', c), k)).join(''), circ(-3, -14, 3, 'var(--on)') + circ(26, -10, 2.5, 'var(--on)') + circ(-34, -9, 2.5, 'var(--on)')],
  clockwork: [1082, (c) => poly('-22 0 -22 -84 -28 -84 0 -112 28 -84 22 -84 22 0', c) + rect(-54, -34, 34, 34, c) + poly('-58 -34 -37 -50 -18 -34', c), circ(0, -66, 12, 'var(--on)') + line('M0 -66V-74M0 -66L6 -62', '#040305', 2)],
  hollow: [1270, (c) => poly('-66 0 -58 -34 -44 -46 -34 -30 -26 0', c) + poly('-34 0 -24 -78 -6 -108 10 -70 16 0', c) + poly('8 0 16 -46 32 -66 44 -40 50 0', c) + poly('44 0 52 -22 62 -28 72 0', c), poly('-6 -108 10 -70 16 0 2 0 -4 -66', 'var(--on)', 'opacity=".55"') + poly('32 -66 44 -40 50 0 38 0 30 -38', 'var(--on)', 'opacity=".55"')],
  stormfront: [1452, (c) => line('M-20 0L-2 -124M20 0L2 -124M-20 0L15 -34L-11 -62L7 -92M20 0L-15 -34L11 -62L-7 -92M-15 -34H15M-11 -62H11M-7 -92H7M0 -124V-140', c, 3.4), poly(star(0, -142, 14, 3), 'var(--on)')],
};

export function eclipseSky(ringSizes, many) {
  const PAGE = '#040305', cx = 800, cy = 170;
  const r = rng(5);
  let s = wide(0, 420, PAGE) + specks(9, 150, 4, 330, '#a08a78', 0.7);
  s += ell(cx, cy, 640, 164, '#0a0506') + ell(cx, cy, 440, 166, '#110807') + ell(cx, cy, 290, 167, '#190c08');
  for (const [x, y, q, c] of [[506, 236, 4, '#ffe0b0'], [1112, 86, 5, '#f0c0a0'], [1246, 190, 3, '#c8d0f0'], [388, 110, 3, '#f0d0a0']]) s += circ(x, y, q * 2.4, c, 'opacity=".12"') + poly(star(x, y, q * 2, q * 0.5), c) + circ(x, y, q * 0.8, c);
  // Streamers, round the disc by the golden angle so any number looks even.
  for (let i = 0; i < many; i++) {
    const a = ((i * 137.508) % 360) * Math.PI / 180, len = Math.min(110 + r() * 170, Math.sin(a) < 0 ? 84 / -Math.sin(a) : 999), w = 0.05 + r() * 0.05, bend = (r() - 0.5) * 0.22;
    const p = (ang, q) => [cx + Math.cos(ang) * q, cy + Math.sin(ang) * q];
    s += g('class="ray"', poly([p(a - w, 78), p(a - w * 0.5 + bend * 0.5, 80 + len * 0.55), p(a + bend, 80 + len), p(a + w * 0.4 + bend * 0.4, 80 + len * 0.5), p(a + w, 78)], i % 2 ? '#3a1c0e' : '#2a140b') + poly([p(a - w, 78), p(a - w * 0.5 + bend * 0.5, 80 + len * 0.55), p(a + bend, 80 + len), p(a, 78)], i % 2 ? '#5a2c14' : '#41200f'));
  }
  // The corona: rings with a torn edge, each a shade cooler.
  const tone = ['#ffcf8a', '#e08a38', '#9a4c1c', '#5a2a12', '#33170d', '#1c0e09', '#140a07'];
  s += ringSizes.map((q, i) => {
    const k = rng(60 + i), pts = [];
    for (let j = 0; j < 56; j++) { const a = (j / 56) * Math.PI * 2, d = Math.min(q * (1 + (i ? (j % 2 ? 1 : -0.5) * k() * (0.02 + i * 0.012) : 0)), Math.sin(a) < 0 ? 166 / -Math.sin(a) : 999); pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
    return g('class="ring"', poly(pts, tone[i]));
  }).reverse().join('');
  // Prominences: loops of fire standing off the limb.
  for (const [deg, k] of [[-118, 1], [38, 0.8], [168, 0.9], [96, 0.6]]) s += `<g class="flare" transform="translate(${cx} ${cy}) rotate(${deg}) translate(0 -78) scale(${k})">${line('M-13 3Q-18 -24 1 -24Q17 -23 11 3', '#ff8a5a', 5)}${line('M-13 3Q-18 -24 1 -24', '#ffd9a8', 2)}</g>`;
  s += circ(cx + 4, cy + 5, 80, '#1a0a04') + circ(cx, cy, 80, '#000') + circ(cx - 22, cy + 18, 15, '#070506') + circ(cx + 26, cy - 14, 10, '#070506') + circ(cx + 8, cy + 38, 8, '#070506') + circ(cx - 30, cy - 26, 7, '#070506') + circ(cx + 40, cy + 22, 5, '#070506');
  const lim = -35 * Math.PI / 180, gx = cx + Math.cos(lim) * 80, gy = cy + Math.sin(lim) * 80;
  s += line(`M${n(cx + Math.cos(-1.4) * 80)} ${n(cy + Math.sin(-1.4) * 80)}A80 80 0 0 1 ${n(cx + Math.cos(0.17) * 80)} ${n(cy + Math.sin(0.17) * 80)}`, '#ffe0b0', 3, 'opacity=".7"') + circ(gx, gy, 17, '#ffcf8a', 'opacity=".3"') + poly(star(gx, gy, 30, 5), '#fff3dc') + circ(gx, gy, 7, '#fff');
  // The land underneath, warm only where it faces the ring.
  s += hill(3, 306, 34, 424, '#120907', 190) + hill(4, 336, 30, 424, '#1e0f09', 170) + hill(5, 362, 22, 424, '#2c150b', 130);
  s += IDS.map((id) => { const [x, body, lamp] = LAND[id]; return g(`class="land" data-w="${id}" style="--c:${COLOUR[id]}"`, move(x, 372, rim(body, '#020102', '#b0622a', x < 800 ? 2.5 : -2.5, -1) + lamp)); }).join('');
  s += poly([...edge(15, 374, 5, 60), [X1, 424], [X0, 424]], '#8a4a20') + poly([...edge(15, 376.5, 5, 60), [X1, 424], [X0, 424]], '#030203') + poly([...edge(41, 419, 12, 60), [X1, 428], [X0, 428]], PAGE);
  const sc = stage('ec-scene', s);
  const rings = sc.qa('.ring').reverse(), rays = sc.qa('.ray'), flares = sc.qa('.flare'), land = sc.qa('.land');
  return {
    el: sc.el,
    /** f: how far the corona has grown, 0 to 1. lit: which worlds are shining. */
    update(f, lit) {
      showFirst(rings, 2 + Math.round(f * (rings.length - 2)));
      showFirst(rays, 6 + Math.round(f * (rays.length - 6)));
      showFirst(flares, Math.round(f * flares.length));
      land.forEach((el, i) => setClass(el, 'lit', !!lit[i]));
    },
  };
}

// --- The Observatory ------------------------------------------------------------

// The figure each constellation is named after, about 180 across and centred on
// 0 0. `stars` are its eight stars in the order they are charted, set on the
// figure's own corners and joints, and `links` join them, so the lines trace
// the drawing. Move one and the other has to follow.
const fig = (d, extra) => path(d, 'var(--fig)', extra);
const CONSTELLATION = {
  // The Kiln: round the wall, over the chimney, and up into the mouth.
  cinder: {
    art: fig('M-72 66V4Q-66 -44 -22 -60V-84H18V-60Q64 -44 70 4V66H42Q38 14 0 4Q-38 14 -44 66Z'),
    stars: [[-71, 64], [-65, -14], [-22, -60], [-2, -82], [18, -60], [63, -14], [69, 64], [0, 5]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
  },
  // The Heron: bill, head, neck, back and tail, then down one leg.
  tidewater: {
    art: fig('M-90 -42L-44 -56Q-32 -70 -16 -60Q-4 -50 -12 -32Q-22 -14 -12 -4Q14 -18 44 -4L88 26L48 24Q34 40 18 40L20 70H30V76H6V70H13L9 40Q-28 36 -38 8Q-42 -14 -30 -36Q-26 -46 -36 -46Z'),
    stars: [[-88, -42], [-24, -56], [-27, -14], [24, -9], [86, 25], [14, 39], [17, 72], [-32, 18]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 2]],
  },
  // The Stag: muzzle to brow, an antler each side, then the ears.
  grove: {
    art: fig('M-14 72L-24 24L-42 8L-62 10L-46 -8L-20 -8L-26 -26L-52 -34L-64 -62L-55 -63L-46 -44L-33 -38L-39 -76L-29 -78L-20 -36L-10 -14H10L20 -36L29 -78L39 -76L33 -38L46 -44L55 -63L64 -62L52 -34L26 -26L20 -8L46 -8L62 10L42 8L24 24L14 72Z'),
    stars: [[0, 68], [0, -10], [-29, -34], [-34, -76], [29, -34], [34, -76], [-58, 7], [58, 7]],
    links: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6], [1, 7]],
  },
  // The Pendulum: the beam, the rod, and round the bob.
  clockwork: {
    art: fig('M-58 -92H12V-78H-58ZM-28 -82L-18 -86L18 -6L9 -2Z') + circ(28, 31, 35, 'var(--fig)'),
    stars: [[-56, -85], [-23, -85], [10, -85], [-4, -43], [14, 0], [-3, 45], [42, 63], [59, 17]],
    links: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 4]],
  },
  // The Lantern: the case, and then the flame inside it.
  hollow: {
    art: fig('M-8 -86H8V-74Q32 -66 44 -40V-32H36V48H48V66H-48V48H-36V-32H-44V-40Q-32 -66 -8 -74ZM-27 -26V46H27V-26Z', 'fill-rule="evenodd"') + fig('M0 -16Q20 8 16 26Q10 38 0 38Q-10 38 -16 26Q-20 8 0 -16Z'),
    stars: [[0, -83], [-43, -37], [-47, 64], [47, 64], [43, -37], [0, -14], [-15, 26], [15, 26]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 4], [5, 6], [6, 7], [7, 5]],
  },
  // The Anvil: from the tip of the horn, all the way round.
  stormfront: {
    art: fig('M-92 -34L-44 -46H84V-16Q48 -12 38 8Q36 32 62 48V64H-40V48Q-12 32 -14 8Q-48 2 -92 -34Z'),
    stars: [[-90, -34], [-44, -45], [83, -45], [83, -17], [38, 8], [61, 63], [-39, 63], [-14, 8]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
  },
};
const FIG_Y = 122, FIG_K = 1.08;
/** A constellation's stars where they stand in the scene, and which of them are joined. */
export function constellation(id, x) {
  const { stars, links } = CONSTELLATION[id];
  return { stars: stars.map(([a, b]) => [x + a * FIG_K, FIG_Y + b * FIG_K]), links };
}

/** The backdrop the constellations are drawn on, and the ground the telescopes stand on. */
export const nightSky = (at) => wide(0, 420, '#060813')
  + hill(3, 172, 34, 424, '#080b1a', 230) + hill(4, 244, 30, 424, '#0b1024', 250) + hill(6, 312, 22, 424, '#101736', 260)
  // The Milky Way, in torn strips.
  + poly('-480 250 -200 204 60 176 330 116 620 92 900 44 1200 30 1500 -4 2080 -4 2080 60 1560 84 1240 110 960 132 700 176 380 208 90 258 -200 290 -480 330', '#0c1128')
  + poly('-480 276 -160 236 120 204 420 150 720 122 980 78 1300 58 1700 24 2080 14 2080 34 1660 56 1290 88 1000 106 740 148 440 182 150 232 -150 262 -480 304', '#121938')
  + specks(23, 260, 4, 330, '#7a82a8', 0.8)
  + IDS.map((id, i) => g(`class="figure" data-w="${id}"`, move(at(i), FIG_Y, CONSTELLATION[id].art, FIG_K))).join('');

export function skyline() {
  let s = hill(11, 350, 22, 424, '#0d1430', 170) + hill(13, 372, 18, 424, '#070b1c', 140);
  // The dome, its slit open, and the keeper's house beside it.
  s += move(1010, 384, rim((c) => path('M-44 0V-26A44 40 0 0 1 44 -26V0Z', c), '#0f1734', '#a89c58', -2.5, -1) + path('M-44 -26A44 40 0 0 1 44 -26Z', '#1a2450') + path('M-44 -26A44 40 0 0 1 -14 -64L-8 -26Z', '#2b3870') + poly('6 -65 18 -61 24 -26 8 -26', '#03040a') + rect(-46, -28, 92, 4, '#a89c58') + rect(-8, -16, 12, 16, '#f2e3a0') + rect(52, -20, 40, 20, '#0a1026') + poly('48 -20 72 -34 96 -20', '#1a2450') + rect(66, -13, 9, 8, '#f2e3a0'));
  s += [[556, 0.34], [580, 0.42], [604, 0.3], [1180, 0.36], [1206, 0.46], [1238, 0.32], [300, 0.36], [326, 0.3], [-100, 0.4], [1760, 0.44]].map(([x, k]) => move(x, 392, poly('-34 -20 -12 -52 -24 -50 -7 -86 -14 -84 0 -128 14 -84 7 -86 24 -50 12 -52 34 -20 5 -20 5 0 -5 0 -5 -20', '#050817'), k)).join('');
  return s + poly([...edge(17, 398, 7, 80), [X1, 424], [X0, 424]], '#1c2644') + poly([...edge(17, 400.5, 7, 80), [X1, 424], [X0, 424]], '#03040a');
}
export const skyFoot = () => poly([...edge(41, 419, 11, 70), [X1, 428], [X0, 428]], '#060813');

/** Torn bands of colour for the tall sky the tree grows in. */
export const deepSky = (h) => rect(X0, 0, FULL, h, '#020208')
  + hill(5, 210, 60, h + 4, '#03040c', 260) + hill(7, 420, 60, h + 4, '#050712', 260) + hill(9, 610, 50, h + 4, '#060813', 260)
  + poly('-480 150 -200 96 80 128 360 52 640 104 900 58 1180 96 1440 40 1720 84 2080 30 2080 150 1700 196 1420 150 1160 214 900 172 620 226 340 176 60 238 -220 206 -480 262', '#060615')
  + poly('-480 184 -180 132 100 162 380 90 650 136 910 92 1190 128 1450 78 1720 116 2080 66 2080 112 1710 158 1430 120 1170 176 905 138 630 190 350 142 70 200 -200 172 -480 224', '#0a0a1d')
  + specks(77, 620, 4, h - 10, '#6a7098', 0.55);

// --- Nova -----------------------------------------------------------------------
// One star over six small worlds. It swells as stars are charted (--f).

export function novaStar() {
  const PAGE = '#05030a', cx = 800, cy = 186;
  const r = rng(41);
  const p = (a, q) => [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  const burst = (many, r0, r1, seed, fill, cls) => { const k = rng(seed), pts = []; for (let i = 0; i < many; i++) { const a = (i / many) * Math.PI * 2; pts.push(p(a, i % 2 ? r0 * (0.95 + k() * 0.1) : r1 * (0.86 + k() * 0.28))); } return poly(pts, fill, `class="${cls}"`); };
  let s = wide(0, 420, PAGE);
  // Old light drifting behind.
  s += poly('-480 150 -160 86 120 120 380 60 640 100 900 40 1240 84 1520 30 2080 80 2080 210 1660 176 1340 232 1020 196 700 262 360 220 60 270 -220 226 -480 280', '#090512') + poly('-480 190 -120 128 180 162 420 110 700 148 980 92 1280 130 1580 84 2080 130 2080 172 1620 140 1300 188 1000 152 700 210 380 176 80 220 -160 182 -480 236', '#0f081c');
  s += specks(13, 240, 4, 400, '#8a7aa8', 0.7);
  s += `<g id="nv-burst">${burst(44, 150, 178, 3, '', 'shell s3')}${burst(36, 112, 138, 5, '', 'shell s2')}${burst(28, 78, 100, 7, '', 'shell s1')}`;
  s += '<g class="rays">';
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2 + (r() - 0.5) * 0.12, len = Math.min(1 + r() * 0.8, Math.sin(a) < 0 ? 0.84 / -Math.sin(a) : 9), w = 0.05 + r() * 0.04; s += poly([p(a - w, 30), p(a, 40 + 160 * len), p(a, 30)], '', `class="ray ${i % 2 ? 'b' : 'a'} lit"`) + poly([p(a, 30), p(a, 40 + 160 * len), p(a + w, 30)], '', `class="ray ${i % 2 ? 'b' : 'a'}"`); }
  s += '</g><g class="shards">';
  for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, q = 108 + r() * 92, z = 3 + r() * 6; const [x, y] = p(a, q); s += poly([[x - z, y], [x, y - z * 1.5], [x + z * 0.8, y + z * 0.4]], '', 'class="bit"'); }
  s += `</g>${burst(20, 40, 56, 9, '', 'core-halo')}<circle class="core" id="nv-core" cx="${cx}" cy="${cy}" r="20"/></g>`;
  // The six worlds, each lit on the side that faces the star.
  [[118, 262, 21], [286, 150, 17], [452, 296, 24], [1150, 292, 22], [1318, 146, 19], [1486, 256, 23]].forEach(([x, y, q], i) => {
    const c = COLOUR[IDS[i]], side = x < cx ? 1 : -1;
    s += g('class="orb"', circ(x, y, q, mix(PAGE, c, 0.24)) + path(`M${x} ${y - q}A${q} ${q} 0 0 ${side > 0 ? 1 : 0} ${x} ${y + q}A${n(q * 1.5)} ${n(q * 1.5)} 0 0 ${side > 0 ? 0 : 1} ${x} ${y - q}Z`, c, 'class="day"') + (i === 4 ? line(`M${x - q * 1.7} ${y + 5}Q${x} ${y + 15} ${x + q * 1.7} ${y - 5}`, mix(PAGE, c, 0.7), 2.5) : ''));
  });
  s += poly([...edge(41, 419, 10, 80), [X1, 428], [X0, 428]], PAGE);
  return stage('nv-scene', s.replace(/fill="" /g, ''));
}
export { dec };
