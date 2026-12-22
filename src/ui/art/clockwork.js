// Clockwork: the inside of a great clock, brass on walnut, lit from the left.
// The train itself is HTML laid over the arbor (clockwork-view.js); this is
// the movement around it. Page colour #110c08.
import { setClass } from '../dom.js';
import { attr, showSvg, dec } from '../scene.js';
import { X0, X1, n, poly, rect, circ, ell, path, line, g, move, wide, rim, boxPath, edge, cog, stage, showFirst } from './kit.js';

const PAGE = '#110c08';
const SHADE = '#0a0604';
const BRASS = '#c29a44', LIT = '#f0d58a', DULL = '#a07c30';

/** Something that turns, with its shadow and its lit edge staying put. */
const turning = (body, t, rev, light = LIT, shade = SHADE) => {
  const spin = (inner) => g(`class="spin${rev ? ' rev' : ''}" style="--t:${t}s"`, inner);
  return move(5, 6, spin(path(body, shade, 'fill-rule="evenodd"'))) + move(-2.5, -0.5, spin(path(body, light, 'fill-rule="evenodd"')));
};

/** A wheel far back in the case: a cog with its spokes cut out. */
function farWheel(x, y, teeth, r, t, rev, tone, light, spokes = 5) {
  let d = cog(teeth, r, r * 0.9);
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * Math.PI * 2 + 0.13, a1 = ((i + 1) / spokes) * Math.PI * 2 - 0.13, o = r * 0.74, q = r * 0.3;
    const p = (a, rr) => `${n(Math.cos(a) * rr)} ${n(Math.sin(a) * rr)}`;
    d += `M${p(a0, o)}A${n(o)} ${n(o)} 0 0 1 ${p(a1, o)}L${p(a1 - 0.12, q)}A${n(q)} ${n(q)} 0 0 0 ${p(a0 + 0.12, q)}Z`;
  }
  const spin = (inner) => g(`class="spin${rev ? ' rev' : ''}" style="--t:${t}s"`, inner);
  return move(x, y, move(-2.5, -1, spin(path(d, light, 'fill-rule="evenodd"'))) + spin(path(d, tone, 'fill-rule="evenodd"')) + circ(0, 0, r * 0.12, light) + circ(0, 0, r * 0.07, PAGE));
}

const screw = (x, y, a, k = 1) => move(x, y, circ(1.5, 2, 9, SHADE) + circ(-1, -1, 9, '#b08c48') + circ(0, 0, 8.4, '#7d6238') + `<g transform="rotate(${a})">${rect(-7, -1.4, 14, 2.8, '#1a120a')}</g>`, k);
/** A pivot in its jewel: copper round it, a spark of light on it. */
const jewel = (x, y, k = 1) => move(x, y, circ(0, 0, 11, '#8a6a34') + circ(0, 0, 8, '#a04a30') + circ(-2.4, -2.6, 2.6, '#f0a888') + circ(0, 0, 2.2, SHADE), k);

function spiral(turns, r0, r1) {
  const pts = [];
  const many = turns * 22;
  for (let i = 0; i <= many; i++) { const t = i / many, a = t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t; pts.push(`${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`); }
  return `M${pts.join('L')}`;
}

/** The back plate: striped the way a good watch is, with a rim of studs. */
function plate() {
  const stripes = [];
  for (let x = X0 - 160; x < X1; x += 52) stripes.push([x, x + 26]);
  let s = wide(56, 306, '#1a120a') + stripes.map(([a, b]) => poly([[a + 110, 56], [b + 110, 56], [b, 362], [a, 362]], '#1f160c')).join('');
  return s;
}

/** Bridges: the cut plates that hold the wheels' upper pivots. */
function bridges() {
  const b = (d) => rim((c) => path(d, c), '#2b1f13', '#5f4928', -2.5, -2);
  let s = b('M262 236Q262 218 284 218H1316Q1338 218 1338 236V304Q1338 330 1312 330H288Q262 330 262 304Z');
  s += b('M262 130Q262 150 284 150H600Q628 150 636 132Q646 112 676 112H924Q954 112 964 132Q972 150 1000 150H1316Q1338 150 1338 130V92Q1338 74 1318 74H282Q262 74 262 92Z');
  return s;
}

function balance() {
  let screws = '';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.13; screws += `<g transform="rotate(${n(a * 180 / Math.PI)})">${rect(73, -4, 9, 8, LIT)}${rect(75, -4, 7, 8, DULL)}</g>`; }
  const wheel = (rimc, bar) => `<circle r="68" fill="none" stroke="${rimc}" stroke-width="11"/>` + rect(-64, -5, 128, 10, bar) + poly('-5 -64 5 -64 8 -10 8 10 5 64 -5 64 -8 10 -8 -10', bar);
  let s = circ(0, 0, 90, '#120c07') + line(spiral(6, 9, 50), '#a98a4c', 2);
  s += move(5, 6, g('class="rock"', wheel(SHADE, SHADE))) + move(-2.5, -0.5, g('class="rock"', wheel(LIT, LIT))) + g('class="rock"', screws + wheel(BRASS, BRASS) + circ(0, 0, 15, DULL));
  // The cock over it, with its index.
  s += rim((c) => path('M-17 -4Q-17 -22 0 -22Q17 -22 17 -4L13 34Q22 62 34 92L-34 92Q-22 62 -13 34Z', c), '#4a3720', '#c29a44', -2.5, -1.5) + screw(0, 74, 20, 0.8) + jewel(0, -4);
  return s;
}

function barrel() {
  let s = circ(0, 0, 92, '#120c07') + turning(cog(36, 88, 79), 120, false) + g('class="spin" style="--t:120s"', path(cog(36, 88, 79), BRASS) + circ(0, 0, 70, '#8a6a30') + circ(0, 0, 64, '#33240f') + line(spiral(5, 14, 58), SHADE, 9) + line(spiral(5, 14, 58), '#d9b45a', 4.5) + rect(-12, -12, 24, 24, LIT) + rect(-9.5, -9.5, 21, 21, BRASS));
  // The click that stops it running back.
  s += rim((c) => path('M96 -76Q106 -88 118 -78L112 -60L74 -40L70 -46L98 -64Z', c), '#4a3720', '#c29a44', -2, -2) + screw(106, -74, 60, 0.7);
  return s;
}

/** The pallet fork between the balance and the train. */
const fork = () => rim((c) => path('M-34 -5L-12 -8L-8 -44L-20 -50L-16 -58L6 -52L8 -8L30 -5V5L8 8L6 52L-16 58L-20 50L-8 44L-12 8L-34 5L-44 14L-48 9L-41 0L-48 -9L-44 -14Z', c), '#8a6a34', LIT, -2, -1.5) + rect(-24, -60, 9, 13, '#a04a30') + rect(-24, 47, 9, 13, '#a04a30') + jewel(0, 0, 0.8);

function bench() {
  let s = wide(362, 62, '#0d0804') + wide(358, 5, '#8a6a38') + wide(363, 7, '#2a1d10');
  for (let x = X0 + 60; x < X1; x += 214) s += rect(x, 370, 2.5, 50, '#1c130b');
  // Tools, laid out on the left.
  s += move(80, 396, poly('-30 -5 26 -9 78 -2 78 1 26 -2 -30 3', '#9a9080') + poly('-30 3 26 2 78 1 78 3 26 9 -30 9', '#5f584c') + rect(-34, -6, 8, 16, '#7d7466'));
  s += move(240, 396, rim((c) => rect(-46, -7, 44, 13, c), '#6a3220', '#c97a52', 0, -2) + rect(-2, -4, 8, 8, BRASS) + rect(6, -1.5, 52, 3, '#b0a690') + poly('58 -4 66 -3 66 3 58 4', '#b0a690'));
  s += move(372, 392, rim((c) => path('M-20 -14H20L14 14H-14Z', c), '#1f1710', '#5f4928', -2, -2) + ell(0, -14, 20, 6, '#3a2c1c') + ell(0, -14, 15, 4, '#8fa0a0') + ell(-4, -15, 6, 1.6, '#d6e2de'));
  s += move(470, 396, path(cog(14, 22, 17, 6), DULL, 'fill-rule="evenodd" transform="scale(1 .42) translate(3 8)"') + path(cog(14, 22, 17, 6), BRASS, 'fill-rule="evenodd" transform="scale(1 .42)"')) + move(530, 402, path(cog(9, 14, 10, 4), DULL, 'fill-rule="evenodd" transform="scale(1 .42) translate(2 7)"') + path(cog(9, 14, 10, 4), LIT, 'fill-rule="evenodd" transform="scale(1 .42)"'));
  // Springs on the right, in copper, one more for every few powers of ten.
  for (let i = 0; i < 8; i++) s += g('class="coil"', move(1072 + i * 60, 402, line(spiral(3.2, 3, 21), '#4a2414', 6, 'transform="translate(2 3) scale(1 .55)"') + line(spiral(3.2, 3, 21), '#d07a4a', 4, 'transform="scale(1 .55)"') + line('M21 5Q30 6 29 -3', '#d07a4a', 3)));
  return s;
}

/** Outside the usual width: hanging weights, and the pendulum of the case. */
function caseEnds() {
  let s = '';
  for (const [x, len, k] of [[-330, 170, 1], [-262, 104, 0.8], [1840, 120, 0.9], [1912, 190, 1]]) {
    for (let y = 56; y < 56 + len; y += 9) s += ell(x, y + 4, 3, 5, 'none', 'stroke="#6b5230" stroke-width="2"');
    s += move(x, 56 + len, rim((c) => rect(-19, 6, 38, 96, c), '#7d6238', LIT, -2.5) + rect(8, 6, 11, 96, '#54411f') + rect(-22, 2, 44, 7, BRASS) + rect(-22, 98, 44, 7, DULL) + poly('-10 105 10 105 0 120', DULL), k);
  }
  for (const x of [-130, 1728]) s += rim((c) => rect(x, 56, 44, 304, c), '#23180d', '#5f4928', -3) + rect(x + 8, 74, 4, 268, '#3a2a18') + rect(x + 30, 74, 4, 268, '#150e08') + rect(x - 8, 56, 60, 14, '#33260f') + rect(x - 8, 346, 60, 14, '#33260f');
  return s;
}

export function movement(count) {
  let s = wide(0, 420, PAGE) + plate();
  s += farWheel(66, 318, 26, 150, 140, false, '#291d11', '#463420') + farWheel(1548, 322, 28, 162, 160, true, '#291d11', '#463420', 6) + farWheel(392, 78, 18, 92, 90, true, '#241a0f', '#3d2e1c') + farWheel(1216, 74, 18, 90, 100, false, '#241a0f', '#3d2e1c', 4) + farWheel(800, 372, 22, 112, 110, false, '#241a0f', '#3d2e1c', 6) + farWheel(-250, 330, 24, 140, 150, true, '#291d11', '#463420') + farWheel(1880, 300, 24, 150, 150, false, '#291d11', '#463420');
  s += bridges() + caseEnds();
  // The arbor bar the train is threaded on.
  s += wide(160, 48, '#33261a') + wide(158, 4, '#7d6238') + wide(204, 4, '#1a120a');
  for (const [x, y, a] of [[290, 96, 30], [1310, 96, 70], [290, 304, 110], [1310, 304, 15], [24, 184, 35], [1576, 184, 35], [-80, 184, 60], [1700, 184, 20]]) s += screw(x, y, a);
  s += move(306, 184, g('class="tick-tock"', fork())) + move(180, 184, balance()) + move(1420, 184, barrel());
  // The rail along the top, carved, with a bell for each chime.
  s += wide(-6, 58, PAGE) + wide(20, 32, '#1f150c') + wide(20, 2.5, '#4a3622') + wide(50, 6, '#7d6238') + wide(56, 5, SHADE, 'opacity=".5"');
  const dent = []; for (let x = X0; x < X1; x += 20) dent.push([x, 41, 12, 7]);
  s += path(boxPath(dent), '#3a2a18') + '<text class="r" x="40" y="38">CHIMES</text>';
  for (let i = 0; i < count; i++) {
    const shell = 'M-17 52Q-13 44 -12 32Q-12 17 0 17Q12 17 12 32Q13 44 17 52Z';
    s += `<g class="bell">${rect(-2, 0, 4, 20, '#7d6238')}${rect(-7, 8, 14, 4, '#4a3622')}${move(4, 5, path(shell, SHADE, 'class="sh"'))}${path(shell, '', 'class="shell"')}${path('M-14.5 48Q-10.5 42 -9 32Q-8.5 22 -3 19Q-12 17 -12 32Q-13 44 -17 52Z', '', 'class="glint"')}${rect(-17, 49, 34, 3.5, '', 'class="lipb"')}${circ(0, 56, 4, '', 'class="clap"')}</g>`;
  }
  s += bench() + poly([...edge(41, 419, 5, 90), [X1, 426], [X0, 426]], PAGE);

  const sc = stage('cw-scene', s.replace(/fill="" /g, ''));
  const bells = sc.qa('.bell'), coils = sc.qa('.coil');
  return {
    el: sc.el,
    update(k, d, cap) {
      setClass(sc.el, 'running', k.wound);
      const many = Math.min(cap, count);
      // Fourteen bells still have to fit between the balance and the barrel.
      const gap = Math.min(92, 930 / Math.max(1, many - 1));
      bells.forEach((b, i) => {
        showSvg(b, i < many);
        if (i >= many) return;
        attr(b, 'transform', `translate(${(800 + (i - (many - 1) / 2) * gap).toFixed(0)} 56)`);
        setClass(b, 'lit', k.wound && i < d.chimes);
      });
      showFirst(coils, k.springs.gt(0) ? Math.min(8, 1 + Math.floor(dec(k.springs) / 2.5)) : 0);
    },
  };
}
