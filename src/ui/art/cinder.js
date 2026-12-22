// Cinder: a smithy at night. The furnace is the only light, so everything in
// the room is lit on the side that faces it. Page colour #0a0807.
import { setText, setClass } from '../dom.js';
import { attr, showSvg, dec, f0 } from '../scene.js';
import { X0, X1, poly, rect, circ, path, line, g, move, wide, rim, boxPath, ovalPath, sorter, mix, edge, stage, showFirst, rng } from './kit.js';

const PAGE = '#0a0807';
const DARK = '#070504';
const EDGE = '#7a4020';
const CX = 800, CY = 296;

/** A wall of separate bricks, warmer toward the fire. */
function wall(y1, cx, cy, reach, seed = 3) {
  const r = rng(seed);
  const base = sorter();
  const lit = [[], [], []];
  for (let row = 0, y = 0; y < y1; row++, y += 26) {
    for (let x = X0 - (row % 2) * 34; x < X1; x += 68) {
      const d = Math.hypot(x + 33 - cx, (y + 12 - cy) * 1.15) / reach;
      const tone = Math.round(r() * 3) / 3;
      const near = Math.max(0, Math.round((1 - d) * 5) / 5);
      base.put(mix(mix('#120c09', '#1b120d', tone), '#3a2115', near * 0.75), [x, y, 65, 23]);
      const k = d < 0.42 ? 0 : d < 0.68 ? 1 : d < 0.98 ? 2 : -1;
      if (k >= 0 && r() > 0.12) lit[k].push([x, y, 65, 23]);
    }
  }
  return base.draw(boxPath) + g('class="heat"', [0.2, 0.12, 0.06].map((o, i) => path(boxPath(lit[i]), 'var(--f2)', `opacity="${o}"`)).join(''));
}

/** Cobbles, larger toward the front and warm where the fire falls on them. */
function cobbles() {
  const r = rng(7);
  const s = sorter(), tops = sorter();
  for (const [y, rx, ry, k] of [[343, 21, 7, 0], [358, 27, 10, 1], [380, 35, 13, 0], [407, 45, 17, 1]]) {
    for (let x = X0 + k * rx; x < X1; x += rx * 2 + 4) {
      const px = x + (r() - 0.5) * 6, py = y + (r() - 0.5) * 4, sx = rx * (0.88 + r() * 0.14);
      const near = Math.round(Math.max(0, 1 - Math.hypot(px - CX, (py - 340) * 2) / 430) * 4) / 4;
      const t = Math.round(r() * 2) / 2;
      s.put(mix(mix('#140d0a', '#1d130e', t), '#4a2513', near * 0.8), [px, py, sx, ry]);
      tops.put(mix(mix('#241710', '#2c1d15', t), '#8a4a22', near * 0.7), [px + (CX - px) * 0.012, py - ry * 0.32, sx * 0.62, ry * 0.42]);
    }
  }
  return wide(334, 86, '#070504') + s.draw(ovalPath) + tops.draw(ovalPath) + wide(332, 4, '#2a1912');
}

/** Tools on a rail, their lit side toward the furnace at their right. */
function tools() {
  const hang = {
    hammer: (c) => rect(-3, 0, 6, 74, c) + poly('-20 74 16 74 22 80 22 94 -20 94', c),
    tongs: (c) => path('M-9 0L-3 52L-16 98L-10 100L1 58L12 100L18 98L5 52L11 0L6 0L1 44L-4 0Z', c),
    poker: (c) => rect(-2.5, 0, 5, 104, c) + path('M-2.5 104V96H12V88H17V104Z', c) + circ(0, -2, 6, c),
    ladle: (c) => rect(-2.5, 0, 5, 78, c) + path('M-19 78H19Q17 102 0 102Q-17 102 -19 78Z', c),
    file: (c) => poly('-5 0 5 0 5 22 9 22 7 88 0 98 -7 88 -9 22 -5 22', c),
  };
  let s = rim((c) => rect(150, 112, 262, 8, c), '#160e0a', '#5a3018', 0, -2);
  [['tongs', 176], ['hammer', 226], ['file', 276], ['ladle', 328], ['poker', 382]].forEach(([k, x]) => { s += move(x, 116, rim(hang[k], DARK, EDGE, 2.5)); });
  return s;
}

const LOGS = [];
for (let row = 0; row < 5; row++) for (let i = 0; i < 6 - row; i++) LOGS.push([128 + row * 13 + i * 26, 322 - row * 22]);

function woodpile() {
  return LOGS.map(([x, y], i) => g(`class="log" data-i="${i}"`,
    circ(x + 2.5, y, 12.5, '#a2511f') + circ(x, y, 12.5, i % 3 ? '#2e1c12' : '#382215') + circ(x, y, 8.5, i % 2 ? '#6b4326' : '#5c3a22') + circ(x + 1, y, 4.5, '#7d5230') + rect(x - 8, y - 0.8, 7, 1.6, '#3a2314'))).join('');
}

/** The bellows: two boards, folds of leather, and a pipe into the furnace. */
function bellows() {
  const folds = [0, 1, 2, 3].map((i) => poly([[470 + i * 13, 300 - 31 + i * 6.5], [483 + i * 13, 300 - 24 + i * 6.5], [483 + i * 13, 300 + 24 - i * 6.5], [470 + i * 13, 300 + 31 - i * 6.5]], i % 2 ? '#3d2416' : '#2a180f')).join('');
  return g('id="cd-bellows"',
    rect(540, 312, 7, 24, DARK) + rect(478, 326, 7, 10, DARK)
    + rim((c) => poly('560 293 634 296 634 304 560 307', c), '#241711', EDGE, 0, -2)
    + g('class="pump"', folds + poly('522 279 562 294 562 306 522 321', '#1d110b')
      + rim((c) => poly('444 262 456 258 566 292 566 298 456 270', c), '#1b110c', '#a2511f', 0, -2.5) + poly('456 330 566 302 566 308 456 342', '#120b08')
      + rect(430, 257, 22, 7, '#1b110c')));
}

function anvil() {
  return rim((c) => poly('352 336 356 308 424 308 430 336', c), '#1c120c', '#6a3a20', 2.5)
    + rect(354, 316, 73, 4, '#0c0806')
    + rim((c) => poly('368 308 374 294 380 290 380 284 362 280 330 270 330 262 440 262 440 278 412 284 406 290 412 308', c), DARK, '#c9672a', 2.5, -1.5);
}

/** The furnace: courses of stone, an arch of wedges, iron straps, a stack through the roof. */
function furnace() {
  const r = rng(19);
  let s = '';
  // Stack, tapering up out of the picture.
  s += rim((c) => poly('738 152 762 0 838 0 862 152', c), '#0d0806', '#8a4520', -3);
  const st = sorter();
  for (let y = 4, row = 0; y < 150; y += 18, row++) {
    const half = 37 + (y / 152) * 24;
    for (let i = -1; i < 3; i++) {
      const w = half * 0.66, x0 = 800 - half + 3 + (i + (row % 2 ? 0.5 : 0)) * w, a = Math.max(800 - half + 3, x0), b = Math.min(800 + half - 3, x0 + w - 3);
      if (b - a > 5) st.put(r() > 0.5 ? '#1a100b' : '#150d09', [a, y, b - a, 15]);
    }
  }
  s += st.draw(boxPath);
  s += rim((c) => rect(748, 92, 104, 11, c), '#24160f', '#a2511f', -2, -2);
  // The damper: a plate in the stack that turns with the setting.
  s += circ(800, 122, 15, '#060403') + g('id="cd-damper"', rect(-14, -3, 28, 6, '#8a4a22') + circ(0, 0, 4, '#c97a3a'));
  // Shoulders and body.
  s += rim((c) => poly('630 340 630 180 690 152 910 152 970 180 970 340', c), '#0b0705', '#b0561f', -3) + rim((c) => poly('964 340 964 182 970 180 970 340', c), '#0b0705', '#b0561f', 3);
  s += poly('630 180 690 152 910 152 970 180', '#2b1a12') + poly('630 180 690 152 700 152 646 180', '#5a2f18');
  const body = sorter();
  for (let y = 186, row = 0; y < 336; y += 22, row++) {
    for (let x = 634 - (row % 2) * 24; x < 966; x += 48) {
      const a = Math.max(634, x), b = Math.min(966, x + 45);
      if (b - a < 6) continue;
      const d = Math.hypot((a + b) / 2 - 800, y + 10 - 280) / 180;
      body.put(mix('#3a1f13', r() > 0.5 ? '#170e0a' : '#130b08', Math.round(Math.min(1, d) * 4) / 4), [a, y, b - a, 19]);
    }
  }
  s += body.draw(boxPath);
  // Straps with rivets.
  for (const x of [652, 936]) { s += rect(x, 180, 12, 160, '#050303'); for (let y = 192; y < 336; y += 26) s += rect(x + 4, y, 4, 4, '#7a4020'); }
  // The arch: wedge stones with a lit inner edge.
  const wedge = [];
  for (let i = 0; i < 11; i++) {
    const a0 = Math.PI + (i / 11) * Math.PI + 0.025, a1 = Math.PI + ((i + 1) / 11) * Math.PI - 0.025;
    const pt = (a, rr) => [800 + Math.cos(a) * rr, 262 + Math.sin(a) * rr * 0.82];
    wedge.push(poly([pt(a0, 72), pt(a1, 72), pt(a1, 98), pt(a0, 98)], i % 2 ? '#3a2317' : '#46291a') + poly([pt(a0, 72), pt(a1, 72), pt(a1, 76), pt(a0, 76)], 'var(--f2)', 'class="heat"'));
  }
  for (const [x, lx] of [[702, 727], [872, 870]]) for (let k = 0; k < 4; k++) wedge.push(rect(x, 263 + k * 19.5, 26, 17, k % 2 ? '#46291a' : '#3a2317') + rect(lx, 263 + k * 19.5, 3, 17, 'var(--f2)', 'class="heat"'));
  s += wedge.join('');
  s += '<path class="mouth" d="M730 340V262Q730 206 800 204Q870 206 870 262V340Z"/>';
  return s;
}

function fire() {
  const f = (cls, fill, pts) => g(`class="${cls}"`, pts.map((p) => poly(p, fill)).join(''));
  let s = '<g clip-path="url(#cd-mouth)">';
  s += g('class="coals"', rect(730, 324, 140, 18, '#2a0f07') + [[734, 318, 24, 12], [760, 314, 28, 14], [790, 318, 24, 12], [816, 314, 28, 14], [844, 319, 24, 12]].map(([x, y, w, hh], i) => poly([[x, y + hh], [x + 3, y + 3], [x + w * 0.5, y], [x + w - 2, y + 4], [x + w, y + hh]], i % 2 ? '#7a2a0e' : '#a23a10')).join(''));
  s += '<g id="cd-flames" class="flames" transform="translate(800 340) scale(1 .4) translate(-800 -340)">';
  s += f('f1', 'var(--f1)', ['732 340 736 292 746 304 752 262 764 282 772 226 786 262 796 214 808 258 822 220 830 268 844 244 850 294 862 270 868 340']);
  s += f('f2', 'var(--f2)', ['746 340 752 306 762 314 772 262 784 292 798 238 810 288 826 256 834 306 846 290 854 340']);
  s += f('f3', 'var(--f3)', ['764 340 770 312 780 318 790 276 800 304 812 272 820 312 830 302 838 340']);
  s += f('f4', 'var(--f4)', ['782 340 787 318 794 324 801 296 809 322 814 314 820 340']);
  return s + '</g>' + [742, 766, 790, 814, 838, 858].map((x) => rect(x - 2, 300, 4, 42, '#050303')).join('') + rect(730, 306, 140, 4, '#050303') + '</g>';
}

// Eight pieces of glass, each its own shape, all lit from the left.
const VESSELS = [
  (a, b) => poly('-12 0 -13 -26 -5 -34 -5 -46 5 -46 5 -34 13 -26 12 0', a) + poly('-9 -2 -10 -25 -4 -31 -4 -2', b),
  (a, b) => path('M-4 -44H4V-24A15 15 0 1 1 -4 -24Z', a) + path('M-4 -44H-1V-22A12 12 0 0 0 -9 -2A15 15 0 0 1 -4 -24Z', b),
  (a, b) => poly('-10 0 -10 -36 -13 -40 13 -40 10 -36 10 0', a) + rect(-7, -34, 5, 31, b),
  (a, b) => poly('-16 0 -4 -30 -4 -42 4 -42 4 -30 16 0', a) + poly('-12 -2 -2 -28 -2 -40 -4 -42 -4 -30 -16 0', b),
];
const vessel = (i, x, y) => g(`class="bottle" data-i="${i}"`, move(x, y, VESSELS[i % 4]('#3f9c93', '#c9fff5') + rect(-11, -7, 22, 7, '#2c6f68')));

function shelves() {
  let s = '';
  for (const y of [142, 214]) {
    s += rim((c) => rect(1282, y, 214, 8, c), '#150d09', '#7a4020', -2, -2);
    for (const x of [1300, 1470]) s += poly([[x, y + 8], [x + 8, y + 8], [x + 8, y + 26]], '#150d09');
  }
  for (let i = 0; i < 8; i++) s += vessel(i, 1310 + (i % 4) * 51, i < 4 ? 214 : 142);
  return s;
}

/** Barrel, bucket and coal along the right wall. */
function stores() {
  let s = rim((c) => path('M1296 336Q1284 300 1296 264H1352Q1364 300 1352 336Z', c), '#160e0a', '#a2511f', -3);
  for (const y of [276, 318]) s += rect(1291, y, 66, 5, '#050403');
  s += line('M1312 266Q1304 300 1312 334M1336 266Q1344 300 1336 334', '#241610', 2);
  s += rim((c) => poly('1398 336 1390 296 1440 296 1432 336', c), '#0f0a07', '#7a4020', -2.5) + line('M1392 297Q1415 262 1438 297', '#2a1a12', 3);
  s += poly('1394 297 1404 286 1414 291 1424 283 1436 297', '#22150f') + poly('1404 286 1414 291 1409 297 1397 297', '#4a2a18');
  s += rim((c) => poly('1468 336 1484 306 1504 312 1522 288 1546 300 1564 316 1580 336', c), '#0c0806', '#5a3018', -2.5, -1);
  s += poly('1484 306 1504 312 1496 336 1474 336', '#1b110c') + poly('1522 288 1546 300 1530 324 1512 312', '#20140e');
  return s;
}

function timbers() {
  let s = '';
  for (const [x, side] of [[56, 1], [1590, -1], [-420, 1], [2010, -1]]) {
    s += rim((c) => rect(x - 17, 0, 34, 338, c), '#0f0a07', '#4a2816', 3 * side);
    s += rim((c) => poly([[x, 96], [x, 72], [x + 74 * side, 14], [x + 98 * side, 14]], c), '#0f0a07', '#3a2013', 0, 3);
    s += rect(x - 23, 322, 46, 16, '#120b08');
  }
  // The roof beam closes the picture off at the top.
  s += wide(-6, 26, PAGE) + wide(20, 3, '#2a1810');
  for (let x = X0 + 40; x < X1; x += 128) if (Math.abs(x - 800) > 70) s += rect(x, 18, 24, 14, PAGE) + rect(x, 32, 24, 2, '#3a2114');
  // Chains.
  for (const [x, len] of [[478, 84], [1010, 58], [1240, 104]]) {
    for (let y = 20; y < 20 + len; y += 11) s += rect(x - 2.5, y, 5, 8, '#1f140e') + rect(x + (x < 800 ? 1.5 : -2.5), y, 1.5, 8, '#8a4a22');
    s += line(`M${x} ${20 + len}V${30 + len}Q${x} ${42 + len} ${x - 10} ${40 + len}`, '#4a2a18', 4);
  }
  return s;
}

/** The fire's colour, 0 to 5: orange, red, yellow, white, blue, violet. */
export function fireStage(c, d) {
  const t = c.lit ? d.temp : 0;
  return t >= 18000 ? 5 : t >= 7500 ? 4 : t >= 2200 ? 3 : t >= 1300 ? 2 : t >= 800 ? 1 : 0;
}

/** Builds the forge. ign is Cinder's list of ignition points; label writes a temperature. */
export function forge(ign, label) {
  const COL_X = 1120, TOP = 40, BOT = 322, span = BOT - TOP;
  let s = '<defs><clipPath id="cd-mouth"><path d="M730 340V262Q730 206 800 204Q870 206 870 262V340Z"/></clipPath></defs>';
  s += wide(0, 420, PAGE) + wall(334, CX, CY, 560);
  s += g('class="heat halo" fill="var(--f2)"', [[352, 0.05], [250, 0.07], [166, 0.09]].map(([r, o]) => circ(CX, CY - 20, r, 'var(--f2)', `opacity="${o}"`)).join(''));
  s += tools() + shelves() + cobbles();
  // Light spilling out over the floor, in two steps.
  s += g('class="heat"', poly('712 342 888 342 1010 420 590 420', 'var(--f1)', 'opacity=".13"') + poly('738 342 862 342 930 420 670 420', 'var(--f2)', 'opacity=".16"'));
  s += woodpile() + anvil() + furnace() + fire() + bellows();
  s += rim((c) => poly('712 340 888 340 896 350 704 350', c), '#1a100b', '#c9672a', 0, -2);
  s += stores();
  // Ash raked out beside the furnace, and the rake that did it.
  s += rim((c) => path('M1084 336L1066 214L1071 213L1092 336Z', c), '#1f140e', '#8a4a22', -2) + poly('1052 206 1084 201 1085 208 1053 213', '#2a1b13');
  s += `<g id="cd-ash">${poly('-66 0 -50 -26 -30 -40 -8 -62 14 -44 38 -30 60 0', '#544c44') + poly('-66 0 -50 -26 -30 -40 -8 -62 -14 -34 -26 -16 -30 0', '#8a8074') + poly('-8 -62 14 -44 4 -30 -14 -34', '#756c62') + poly('14 0 24 -20 38 -30 60 0', '#3f3933')}</g>`;
  // Smoke under the roof and sparks from the mouth.
  s += '<g class="smoke">' + [0, 1, 2, 3].map((i) => g(`class="pf" style="animation-delay:${-i * 3.5}s"`, poly(`${846 + i * 5} 66 ${862 + i * 5} 46 ${896 + i * 5} 40 ${924 + i * 5} 50 ${918 + i * 5} 66 ${884 + i * 5} 74`, '#2b211b'))).join('') + '</g>';
  const dx = [-54, 22, -18, 46, -32, 30, 8, -24, 60, -44];
  s += '<g class="embers">' + dx.map((v, i) => g(`class="em" style="--dx:${v}px;animation-delay:${-i * 0.9}s;animation-duration:${7 + (i % 4)}s"`, rect(756 + i * 9.5, 224 - (i % 3) * 9, i % 3 ? 4 : 6, i % 3 ? 4 : 6, i % 2 ? 'var(--f3)' : 'var(--f2)'))).join('') + '</g>';
  // The column of heat: a tube in an iron frame, a notch for every ignition point.
  s += rect(COL_X - 9, TOP - 14, 42, span + 28, '#050303') + rect(COL_X - 9, TOP - 14, 3, span + 28, '#a2511f');
  s += rect(COL_X, TOP, 24, span, '#1c120d') + rect(COL_X + 18, TOP, 6, span, '#140c09');
  s += `<rect id="cd-fill" x="${COL_X}" y="${BOT}" width="24" height="0" fill="var(--f2)"/><rect id="cd-fill2" x="${COL_X}" y="${BOT}" width="7" height="0" fill="var(--f3)"/><rect id="cd-cap" x="${COL_X}" y="${BOT}" width="24" height="4" fill="#fff0cf"/>`;
  s += circ(COL_X + 12, BOT + 13, 21, '#050303') + circ(COL_X + 12, BOT + 13, 14, 'var(--f1)', 'class="bulb"') + circ(COL_X + 8, BOT + 9, 4.5, 'var(--f3)', 'class="bulb"');
  s += rect(COL_X - 14, TOP - 18, 52, 7, '#24160f');
  s += `<g id="cd-marker"><polygon points="${COL_X - 13} -7 ${COL_X - 13} 7 ${COL_X - 4} 0" fill="#fff0cf"/><text id="cd-now" class="w" x="${COL_X - 19}" y="5" style="text-anchor:end"></text></g>`;
  for (let i = 0; i < ign.length; i++) s += `<g class="tick"><rect x="${COL_X + 26}" y="-1" width="11" height="2"/><text class="r" x="${COL_X + 44}" y="5"></text></g>`;
  s += timbers();
  // The floor breaks up into the page.
  s += poly([...edge(41, 419, 12, 46), [X1, 424], [X0, 424]], PAGE);

  const sc = stage('cd-scene', s);
  const flames = sc.q('#cd-flames'), heat = sc.qa('.heat'), ash = sc.q('#cd-ash');
  const fill = sc.q('#cd-fill'), fill2 = sc.q('#cd-fill2'), cap = sc.q('#cd-cap'), marker = sc.q('#cd-marker'), now = sc.q('#cd-now');
  const bottles = sc.qa('.bottle'), logs = sc.qa('.log'), bel = sc.q('#cd-bellows'), damper = sc.q('#cd-damper');
  const ticks = sc.qa('.tick').map((el) => ({ el, text: el.querySelector('text') }));

  return {
    el: sc.el,
    /** pos: 0 to 1 up the column. n: how many points this player can have. */
    update(c, d, pos, max) {
      setClass(sc.el, 'lit', c.lit);
      const t = d.temp;
      attr(sc.el, 'data-stage', fireStage(c, d));
      attr(flames, 'transform', `translate(800 340) scale(${(0.86 + 0.2 * pos).toFixed(2)} ${(0.34 + 0.66 * pos).toFixed(2)}) translate(-800 -340)`);
      const glow = c.lit ? (0.35 + 0.65 * pos).toFixed(2) : '0';
      heat.forEach((el) => attr(el, 'opacity', glow));
      const top = BOT - pos * span;
      for (const el of [fill, fill2]) { attr(el, 'y', f0(top)); attr(el, 'height', f0(pos * span)); }
      attr(cap, 'y', f0(Math.min(BOT - 4, top))); showSvg(cap, c.lit);
      attr(marker, 'transform', `translate(0 ${f0(top)})`); showSvg(marker, c.lit);
      setText(now, c.lit ? label(t) : '');
      ticks.forEach((k, i) => {
        const on = i < max && i <= c.bestPoints;
        showSvg(k.el, on);
        if (!on) return;
        attr(k.el, 'transform', `translate(0 ${f0(BOT - ((i + 1) / max) * span)})`);
        setClass(k.el, 'lit', i < d.points);
        setText(k.text, label(ign[i].temp));
      });
      showSvg(ash, c.ash.gt(0));
      if (c.ash.gt(0)) attr(ash, 'transform', `translate(1034 340) scale(${(0.35 + 0.65 * Math.min(1, dec(c.ash) / 10)).toFixed(2)})`);
      showFirst(bottles, c.totalGlass.gt(0) ? Math.min(8, 1 + Math.floor(dec(c.totalGlass) / 1.5)) : 0);
      showFirst(logs, c.lit ? Math.min(LOGS.length, c.feeds.kindling) : 3);
      showSvg(bel, !!c.seen.bellows);
      attr(damper, 'transform', `translate(800 122) rotate(${f0(c.damper * 40)})`);
    },
  };
}
