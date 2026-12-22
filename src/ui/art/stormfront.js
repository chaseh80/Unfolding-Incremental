// Stormfront: open country under a thunderhead. The moon is low on the left
// and every shape carries its light on that side. Drawn at 0 to 1600 and
// placed by the view. Page colour #060a12.
import { X0, X1, FULL, n, poly, rect, circ, path, line, g, move, wide, rim, shapePath, edge, hill, specks, rng } from './kit.js';

const PAGE = '#060a12';
export const GROUND = 300;

/** A cloud deck: a flat top with round bellies hung under it, each lit on its left cheek. */
function deck(seed, base, lobe, bell, tone, face, light, cls, fillClass) {
  const r = rng(seed);
  const body = [], cheeks = [], rims = [];
  for (let x = X0 - 80; x < X1 + 80;) {
    const w = lobe * (0.55 + r() * 0.75), q = w / 2, cx = x + q;
    const y = base + bell * Math.max(0, 1 - ((cx - 800) / 720) ** 2), t = w * (0.26 + r() * 0.12);
    const arc = (k, from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => { const a = Math.PI - (from + (to - from) * (i / steps)) * Math.PI; return [cx + Math.cos(a) * q * k, y + Math.sin(a) * t * k]; });
    body.push([[x, -8], ...arc(1, 0, 1, 8), [x + w, -8]]);
    cheeks.push([...arc(1, 0, 0.62, 5), ...arc(0.62, 0, 0.55, 4).reverse()]);
    rims.push([...arc(1, 0, 0.66, 5), ...arc(1, 0, 0.62, 5).reverse().map(([a, b]) => [a + 2, b - 3])]);
    x += w * 0.78;
  }
  return g(`class="${cls}"`, `<path class="${fillClass}" d="${shapePath(body)}" fill="${tone}"/>` + path(shapePath(cheeks), face) + path(shapePath(rims), light));
}

function range(seed, y, tall, step, tone, light, snow) {
  const r = rng(seed), a = [], b = [], c = [];
  for (let x = X0 - 80; x < X1; x += step * (0.6 + r() * 0.6)) {
    const t = tall * (0.45 + r() * 0.7), w = step * (0.8 + r() * 0.4), px = x + w * (0.4 + r() * 0.2);
    a.push([[x, y], [px, y - t], [x + w, y]]);
    b.push([[x, y], [px, y - t], [px + w * 0.06, y - t * 0.45], [px - w * 0.08, y]]);
    if (snow && t > tall * 0.7) { const l = (q) => [px - (px - x) * q, y - t * (1 - q)], m = (q) => [px + (x + w - px) * q, y - t * (1 - q)]; c.push([l(0.3), [px, y - t], m(0.26), [px + w * 0.08, y - t * 0.8], [px + w * 0.02, y - t * 0.68], [px - w * 0.06, y - t * 0.8]]); }
  }
  return path(shapePath(a), tone) + path(shapePath(b), light) + (snow ? path(shapePath(c), snow) : '');
}

const farm = () => rim((c) => poly('0 0 0 -20 14 -32 44 -32 58 -20 58 0', c) + poly('64 0 64 -38 74 -46 84 -38 84 0', c), '#0f1630', '#7f95d6') + rect(10, -14, 7, 8, '#f0c85a') + rect(23, -14, 7, 8, '#f0c85a') + rect(40, -12, 9, 12, '#1d2a5c');

/** Poles and wires marching off across the fields. */
function wires() {
  const at = [[-420, 1], [-236, 0.96], [-70, 0.92], [90, 0.88], [1470, 0.88], [1624, 0.94], [1800, 1], [1990, 1.05]];
  let s = '';
  for (const [x, k] of at) s += move(x, GROUND, rim((c) => rect(-2, -92, 4, 92, c) + rect(-15, -84, 30, 4, c) + rect(-11, -74, 22, 3.5, c), '#0b1024', '#7f95d6', -2) + [-13, 11].map((q) => rect(q, -88, 3, 4, '#9db6ee')).join(''), k);
  for (let i = 1; i < at.length; i++) {
    if (at[i][0] === 1470) continue;
    const [a, ka] = at[i - 1], [b, kb] = at[i];
    for (const q of [-12, 12]) s += line(`M${a + q * ka} ${n(GROUND - 88 * ka)}Q${(a + b) / 2} ${n(GROUND - 58 * ka)} ${b + q * kb} ${n(GROUND - 88 * kb)}`, '#0b1024', 1.6);
  }
  return s;
}

function wheat(seed, y, tall, gap, stalk, ear, cls) {
  const r = rng(seed), a = [], b = [];
  for (let x = X0; x < X1; x += gap * (0.6 + r() * 0.8)) {
    const t = tall * (0.6 + r() * 0.6), l = 5 + r() * 8;
    a.push([[x, y], [x + l, y - t], [x + l + 1.4, y - t], [x + 2, y]]);
    b.push([[x + l - 1.6, y - t], [x + l + 1, y - t - 8], [x + l + 4, y - t - 1], [x + l + 1.4, y - t + 4]]);
  }
  return g(`class="${cls}"`, path(shapePath(a), stalk) + path(shapePath(b), ear));
}

/** Fulgurite: glass the lightning left in the sand, branching down. */
export function fulgurite(seed, len, tones = ['#7a6636', '#e8d9b0']) {
  const r = rng(seed), a = [], b = [];
  const grow = (x, y, dir, l, w, deep) => {
    let px = x, py = y, pw = w;
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const nx = px + Math.sin(dir + (r() - 0.5) * 1.1) * (l / steps), ny = py + Math.cos(dir) * (l / steps), nw = Math.max(1.4, pw * 0.76);
      a.push([[px - pw, py], [px + pw, py], [nx + nw, ny], [nx - nw, ny]]);
      b.push([[px - pw, py], [px - pw * 0.2, py], [nx - nw * 0.2, ny], [nx - nw, ny]]);
      if (deep > 0 && i > 0) grow(nx, ny, dir + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.4), l * 0.42, nw * 0.7, deep - 1);
      px = nx; py = ny; pw = nw;
    }
  };
  grow(0, 0, 0, len, 5.5, 2);
  return path(shapePath(a), tones[0]) + path(shapePath(b), tones[1]);
}

export const GLASS_AT = [[150, 60], [1450, 62], [66, 54], [1532, 58], [-60, 66], [1660, 60], [-230, 58], [1850, 66]];

export function backdrop(height, moving) {
  let s = `<defs><pattern id="sf-rain" width="26" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><path d="M4 2V20M17 14V26M10 38V60M22 46V56" stroke="#cfdcff" stroke-opacity=".2" stroke-width="1.6"/>${moving ? '<animateTransform attributeName="patternTransform" type="translate" values="0 0;0 64" dur="1.6s" repeatCount="indefinite" additive="sum"/>' : ''}</pattern></defs>`;
  s += wide(0, height, PAGE) + hill(3, 34, 10, 310, '#101628', 200) + hill(4, 74, 16, 310, '#1a2140', 220) + hill(6, 128, 20, 310, '#232c52', 240) + hill(8, 184, 18, 310, '#2f3a66', 230) + hill(10, 232, 14, 310, '#3d4b7a', 240) + hill(12, 268, 10, 310, '#50619a', 260);
  s += specks(17, 90, 16, 190, '#cfdcff', 0.6);
  s += [[84, 0.06], [66, 0.1], [51, 0.16]].map(([r, o]) => circ(115, 128, r, '#dfe8fa', `opacity="${o}"`)).join('') + circ(115, 128, 37, '#e6eefc') + path('M127 93A37 37 0 0 1 109 164.5A46 46 0 0 0 127 93Z', '#b9c8ea') + circ(104, 120, 7, '#cfdbf2') + circ(118, 142, 5, '#c0cfec') + circ(112, 106, 3.4, '#cfdbf2');
  s += range(4, 304, 104, 150, '#364472', '#465896', '#8c9cd2') + range(9, 304, 58, 104, '#2a3562', '#42548e') + hill(14, 286, 14, 306, '#1f2850', 120);
  s += move(-150, 297, farm()) + move(1392, 298, farm(), 0.84) + wires();
  s += g('class="weather"', deck(2, 40, 120, 0, '#3a4a78', '#455890', '#6f84bf', 'd1', 'cb') + deck(8, 20, 140, 14, '#2c3962', '#364678', '#52669f', 'd2', 'cm') + deck(5, 2, 165, 58, '#1c2548', '#25305c', '#3d4f8a', 'd3', 'cf') + rect(X0, 56, FULL, GROUND - 56, 'url(#sf-rain)'));
  s += wheat(21, GROUND + 2, 20, 9, '#141c3c', '#2c3a6e', 'crop');
  // The ground, cut open: turf, then sand darkening with depth.
  s += wide(GROUND, height - GROUND, '#1b2244') + poly([...edge(23, GROUND + 3, 4, 40), [X1, GROUND + 8], [X0, GROUND + 8]], '#7f95d6') + wide(GROUND + 4, 6, '#2b365e');
  s += poly([...edge(25, GROUND + 38, 6, 110), [X1, height], [X0, height]], '#171d3c') + poly([...edge(27, GROUND + 64, 6, 120), [X1, height], [X0, height]], '#121730');
  const r = rng(33), st = [];
  for (let i = 0; i < 70; i++) { const x = X0 + r() * FULL; if (x > 210 && x < 1390) continue; const y = GROUND + 16 + r() * 60; st.push([[x, y], [x + 4 + r() * 6, y - 2], [x + 8 + r() * 8, y + 1], [x + 4, y + 4]]); }
  s += path(shapePath(st), '#2b365e');
  GLASS_AT.forEach(([x, len], i) => { s += g('class="glass"', move(x, GROUND + 5, fulgurite(50 + i * 7, len))); });
  s += poly([...edge(41, height - 1, 8, 60), [X1, height + 6], [X0, height + 6]], PAGE);
  return s;
}
