// Small pictures that sit in a box and grow with what the box is about.
// Each returns { el, set(f) }, f from 0 (nothing yet) to 1 (full).
import { h, setClass } from './dom.js';
import { rng } from './scene.js';

function picture(cls, w, hgt, body) {
  const el = h('div', { class: 'picture ' + cls, 'aria-hidden': 'true' });
  el.innerHTML = `<svg viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}">${body}</svg>`;
  const parts = [...el.querySelectorAll('.p')];
  let last = -1;
  return {
    el,
    set(f) {
      const step = Math.round(Math.max(0, Math.min(1, f || 0)) * 100);
      if (step === last) return;
      last = step;
      el.style.setProperty('--f', (step / 100).toFixed(2));
      // One part at the least, so the picture is never empty.
      const on = Math.max(1, Math.round(parts.length * step / 100));
      parts.forEach((p, i) => setClass(p, 'on', i < on));
    },
  };
}

/** A heap of coals. More of them glow as the embers build up. */
export function emberPile() {
  const r = rng(7);
  const coals = [];
  for (const [n, y, span] of [[9, 56, 176], [7, 44, 132], [5, 33, 90], [3, 23, 48]]) {
    for (let i = 0; i < n; i++) {
      const cx = 110 + (n > 1 ? (i / (n - 1) - 0.5) * span : 0) + (r() - 0.5) * 6;
      const pts = [];
      const sides = 6 + Math.floor(r() * 2);
      const turn = r() * 6;
      for (let k = 0; k < sides; k++) {
        const a = turn + k / sides * Math.PI * 2;
        const size = 10 + r() * 4;
        pts.push(`${(cx + Math.cos(a) * size * 1.15).toFixed(1)},${(y + Math.sin(a) * size * 0.8).toFixed(1)}`);
      }
      coals.push({ d: Math.hypot(cx - 110, (y - 56) * 1.6), s: `<polygon class="p coal" style="--d:${(r() * 3).toFixed(1)}s" points="${pts.join(' ')}"/>` });
    }
  }
  // The middle of the heap takes first.
  coals.sort((a, b) => a.d - b.d);
  return picture('embers', 220, 72, `<ellipse class="glow" cx="110" cy="48" rx="104" ry="24"/>${coals.map((c) => c.s).join('')}`);
}

/** Kelp on the sea floor. More fronds stand up as it grows. */
export function kelpBed() {
  const r = rng(11);
  const order = [5, 3, 7, 1, 9, 4, 6, 2, 8, 0, 10];
  const fronds = order.map((i) => {
    const x = 20 + i * 18 + (r() - 0.5) * 6;
    const tall = 34 + r() * 24;
    let d = `M${x.toFixed(1)} 68`;
    for (let k = 1; k <= 4; k++) d += ` Q${(x + (k % 2 ? 7 : -7)).toFixed(1)} ${(68 - tall * (k - 0.5) / 4).toFixed(1)} ${x.toFixed(1)} ${(68 - tall * k / 4).toFixed(1)}`;
    let leaves = '';
    for (let k = 1; k <= 4; k++) {
      const y = 68 - tall * k / 4.4;
      const side = k % 2 ? 1 : -1;
      leaves += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${side * 7} -6 ${side * 11} -1 q${-side * 5} 4 ${-side * 11} 1z"/>`;
    }
    return `<g class="p frond"><path class="stem" d="${d}"/>${leaves}</g>`;
  });
  return picture('kelp', 220, 72, `${fronds.join('')}<path class="floor" d="M4 69 H216"/>`);
}

/** A cut trunk. It gains rings as the forest ages. */
export function treeRings() {
  const r = rng(5);
  let body = '';
  const rings = 9;
  for (let k = 0; k < rings; k++) {
    const size = 4 + k * 3.7;
    const pts = [];
    for (let a = 0; a < 26; a++) {
      const t = a / 26 * Math.PI * 2;
      const w = size * (1 + 0.05 * Math.sin(t * 3 + 1) + 0.025 * Math.sin(t * 7 + r() * 0.4));
      pts.push(`${(60 + Math.cos(t) * w * 1.3).toFixed(1)},${(38 + Math.sin(t) * w).toFixed(1)}`);
    }
    body += `<polygon class="p ring" points="${pts.join(' ')}"/>`;
  }
  return picture('rings', 120, 76, body);
}
