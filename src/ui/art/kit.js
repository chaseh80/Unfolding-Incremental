// The drawing kit the scenes are cut from. Everything is a flat shape with a
// hard edge: no gradients, no blurs, no outlines. Depth comes from layers, and
// light from a second copy of a shape peeking out on the side that faces it.
import { h } from '../dom.js';
import { rng, makeScene } from '../scene.js';

// A scene is 1600 wide. On a wider window the paper carries on to both sides,
// so every backdrop is drawn from X0 to X1.
export const X0 = -480;
export const X1 = 2080;
export const FULL = X1 - X0;

export const n = (v) => String(Math.round(v * 10) / 10);
const at = (extra) => (extra ? ' ' + extra : '');

export const poly = (pts, fill, extra) => `<polygon points="${Array.isArray(pts) ? pts.map((p) => p.map(n).join(' ')).join(' ') : pts}" fill="${fill}"${at(extra)}/>`;
export const rect = (x, y, w, hh, fill, extra) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(hh)}" fill="${fill}"${at(extra)}/>`;
export const circ = (x, y, r, fill, extra) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${at(extra)}/>`;
export const ell = (x, y, rx, ry, fill, extra) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${at(extra)}/>`;
export const path = (d, fill, extra) => `<path d="${d}" fill="${fill}"${at(extra)}/>`;
export const line = (d, stroke, w = 2, extra) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${at(extra)}/>`;
export const g = (attrs, body) => `<g ${attrs}>${body}</g>`;
export const move = (x, y, body, k = 1, attrs = '') => `<g transform="translate(${n(x)} ${n(y)})${k !== 1 ? ` scale(${Math.round(k * 1000) / 1000})` : ''}"${at(attrs)}>${body}</g>`;
export const wide = (y, hh, fill, extra) => rect(X0, y, FULL, hh, fill, extra);

/** The same shape twice: a lit copy behind, shifted toward the light, and the shape itself. */
export const rim = (draw, base, light, dx = -2.5, dy = 0) => `<g transform="translate(${dx} ${dy})">${draw(light)}</g>${draw(base)}`;

/** Many small pieces of one colour as a single path. */
export const boxPath = (list) => list.map(([x, y, w, hh]) => `M${n(x)} ${n(y)}h${n(w)}v${n(hh)}h${n(-w)}z`).join('');
export const ovalPath = (list) => list.map(([x, y, rx, ry]) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0z`).join('');
export const shapePath = (list) => list.map((pts) => 'M' + pts.map((p) => p.map(n).join(' ')).join('L') + 'Z').join('');

/** Sorts pieces into one path per colour: put(colour, piece), then draw(toPath). */
export function sorter() {
  const bins = new Map();
  return {
    put(colour, piece) { if (!bins.has(colour)) bins.set(colour, []); bins.get(colour).push(piece); },
    draw: (toPath) => [...bins].map(([c, list]) => path(toPath(list), c)).join(''),
  };
}

const chan = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
/** A colour between two others. */
export function mix(a, b, t) {
  const f = Math.max(0, Math.min(1, t));
  return '#' + [0, 1, 2].map((i) => Math.round(chan(a, i) + (chan(b, i) - chan(a, i)) * f).toString(16).padStart(2, '0')).join('');
}

/** A faceted edge right across the page: points from X0 to X1 around height y. */
export function edge(seed, y, rough, step = 70) {
  const r = rng(seed);
  const pts = [[X0, y]];
  for (let x = X0 + step * 0.6; x < X1; x += step * (0.6 + r() * 0.8)) pts.push([x, y - r() * rough]);
  pts.push([X1, y]);
  return pts;
}
/** A hill, wood or bank: that edge, filled down to `to`. */
export const hill = (seed, y, rough, to, fill, step) => poly([...edge(seed, y, rough, step), [X1, to], [X0, to]], fill);
/** The same, hanging from above. */
export const hang = (seed, y, rough, from, fill, step) => poly([...edge(seed, y, -rough, step), [X1, from], [X0, from]], fill);

/** A cog with square teeth, centred on 0 0. */
export function cog(teeth, outer, inner, hole = 0) {
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    for (const [f, r] of [[0, inner], [0.24, inner], [0.3, outer], [0.66, outer], [0.72, inner]]) {
      const t = (i + f) * step;
      pts.push(`${n(Math.cos(t) * r)} ${n(Math.sin(t) * r)}`);
    }
  }
  return `M${pts.join('L')}Z${hole ? `M${hole} 0A${hole} ${hole} 0 1 0 ${-hole} 0A${hole} ${hole} 0 1 0 ${hole} 0Z` : ''}`;
}

/** A star with `points` tips. */
export function star(x, y, big, small, points = 4, turn = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = turn + (i / (points * 2)) * Math.PI * 2;
    const r = i % 2 ? small : big;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  return pts;
}

/** Specks of night sky as two paths, small and large, so hundreds cost nothing. */
export function specks(seed, count, y0, y1, fill, opacity = 0.6) {
  const r = rng(seed);
  const small = [], large = [];
  for (let i = 0; i < count; i++) {
    const s = r() > 0.82;
    (s ? large : small).push([X0 + r() * FULL, y0 + r() * (y1 - y0), s ? 3 : 2, s ? 3 : 2]);
  }
  return path(boxPath(small), fill, `opacity="${opacity * 0.6}"`) + path(boxPath(large), fill, `opacity="${opacity}"`);
}

const open = (hh) => `<svg viewBox="0 0 1600 ${hh}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;

/** A world's main scene, 1600 x 420. */
export const stage = (cls, body) => makeScene(`${cls} stage`, open(420) + body + '</svg>');

/** The strip of scenery at the head of a sub-tab, 1600 x 190. */
export const band = (cls, body) => makeScene(`band ${cls}`, open(190) + body + '</svg>');

/** Shows the first `count` of a list of pieces. */
export function showFirst(list, count) {
  if (list.__n === count) return;
  list.__n = count;
  list.forEach((el, i) => el.toggleAttribute('hidden', i >= count));
}

export { h, rng };
