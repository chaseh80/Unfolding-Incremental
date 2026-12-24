// The sky above the Observatory's constellations: Nova's tree. It appears at
// thirty stars, faint and out of reach, and can be bought into from the first
// Nova on. Drawn bottom to top, from one start over the constellations.
// Nodes come from src/sky.js. Look is in css/worlds/observatory.css.
import { h, setText, setShown, setClass } from './dom.js';
import { formatInt } from '../core/num.js';
import { makeScene, WORLD_COLOUR } from './scene.js';
import { deepSky } from './art/layers.js';
import * as nova from '../nova.js';
import { tryLock } from './lock.js';
import { NODES, NODE, NAMES, WHEEL, START, SKY_W, SKY_H, nodeText } from '../sky.js';

const whole = (x) => formatInt(x);
const SPIKE = (r) => `M0 ${-r} L${r * 0.18} ${-r * 0.18} L${r} 0 L${r * 0.18} ${r * 0.18} L0 ${r} L${-r * 0.18} ${r * 0.18} L${-r} 0 L${-r * 0.18} ${-r * 0.18} Z`;

// A padlock, for a lock that has not been beaten.
const LOCK = '<path class="bow" d="M-6 -2V-7A6 6 0 0 1 6 -7V-2"/><path class="body" d="M-9 -2H9V11H-9Z"/><path class="hole" d="M-1.5 2H1.5V7H-1.5Z"/>';

function treeSvg() {
  const links = [];
  for (const n of NODES) {
    for (const l of n.links) {
      if (l === START) continue;
      const { x, y } = NODE[l];
      links.push(`<line class="link" data-a="${n.id}" data-b="${l}" x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${n.x}" y2="${n.y}"/>`);
    }
  }
  // Each world's wheel, with its way in, has the world's colour and its name under it.
  const home = {};
  for (const [w, ids] of Object.entries(WHEEL)) for (const id of ids) home[id] = w;
  for (const n of NODES) if (n.effect.worlds && n.effect.worlds.length === 1) home[n.id] = n.effect.worlds[0];
  const names = Object.entries(WHEEL).map(([w, ids]) => {
    const { x, y } = NODE[ids[ids.length - 1]];
    return `<text class="world" x="${x}" y="${y + 112}" style="--c:${WORLD_COLOUR[w]}">${NAMES[w]}</text>`;
  }).join('');
  const nodes = NODES.map((n) => {
    const w = n.world || home[n.id];
    const size = { travel: 5.5, notable: 10, lock: 12 }[n.kind];
    const shape = n.kind === 'lock' ? LOCK
      : (n.kind === 'notable' ? `<circle class="ring" r="${size + 9}"/><path class="spike" d="${SPIKE(size * 1.9)}"/>` : '') + `<circle class="dot" r="${size}"/>`;
    return `<g class="node ${n.kind}${w ? ' of' : ''}" data-id="${n.id}" transform="translate(${n.x} ${n.y})"${w ? ` style="--c:${WORLD_COLOUR[w]}"` : ''}><circle class="hit" r="${size + 12}"/><circle class="halo" r="${size + 7}"/>${shape}</g>`;
  }).join('');
  return `<svg viewBox="0 0 ${SKY_W} ${SKY_H}" preserveAspectRatio="xMidYMid meet">
  ${deepSky(SKY_H)}
  <path class="start" transform="translate(800 ${SKY_H - 22})" d="${SPIKE(9)}"/>
  <g class="top"><circle class="top-halo" cx="800" cy="58" r="34"/><path class="top-spike" transform="translate(800 58)" d="${SPIKE(30)}"/><circle class="top-dot" cx="800" cy="58" r="7"/></g>
  ${links.join('')}
  ${names}
  ${nodes}
</svg>`;
}

export function buildSky(game) {
  const S = () => game.state;
  const N = () => game.state.nova;

  const sc = makeScene('ob-tree', treeSvg());
  const nodeEls = Object.fromEntries(sc.qa('.node').map((g) => [g.dataset.id, g]));
  const linkEls = sc.qa('.link');

  // One line under the sky says what the node under the pointer does.
  const infoName = h('b');
  const infoText = h('span', { class: 'text' });
  const infoCost = h('span', { class: 'cost' });
  const info = h('div', { class: 'ob-treeinfo' }, infoName, infoText, infoCost);
  let hover = null;
  for (const [id, g] of Object.entries(nodeEls)) {
    g.addEventListener('mouseenter', () => { hover = id; update(); });
    g.addEventListener('mouseleave', () => { if (hover === id) hover = null; update(); });
    g.addEventListener('click', () => { if (!nova.takePath(S(), id) && NODE[id].kind === 'lock') tryLock(game, NODE[id].world); update(); });
  }

  const respec = h('button', { class: 'act ob-respec', onclick: () => { nova.setRespec(S(), !N().respec); update(); } });

  const el = h('div', { class: 'ob-sky' }, sc.el, info, h('div', { class: 'row' }, respec));

  function update() {
    const s = S();
    const n = N();
    const open = n.count > 0 || nova.ready(s);
    setShown(el, open);
    if (!open) return;
    const live = n.count > 0;
    setClass(sc.el, 'live', live);
    // Pointing at a star lights the cheapest way to it. A click takes all of it.
    const path = live && hover ? nova.pathTo(s, hover) : null;
    const way = new Set(path ? path.ids : []);
    const enough = !!path && n.dust.gte(path.cost);
    setClass(sc.el, 'short', !!path && !enough);
    for (const [id, g] of Object.entries(nodeEls)) {
      setClass(g, 'way', way.has(id));
      const owned = (n.nodes[id] || 0) > 0;
      setClass(g, 'owned', owned);
      setClass(g, 'open', live && nova.reachable(s, id));
      setClass(g, 'can', live && (nova.canTake(s, id) || (NODE[id].kind === 'lock' && nova.canTry(s, NODE[id].world))));
      if (NODE[id].kind === 'lock') {
        setClass(g, 'beaten', !!n.beaten[NODE[id].world]);
        setClass(g, 'trying', n.trial === NODE[id].world);
      }
    }
    for (const l of linkEls) {
      const a = (n.nodes[l.dataset.a] || 0) > 0;
      const b = (n.nodes[l.dataset.b] || 0) > 0;
      setClass(l, 'lit', a && b);
      setClass(l, 'way', way.has(l.dataset.a) && (b || way.has(l.dataset.b)));
    }

    setShown(respec, live);
    setShown(info, live);
    if (!live) return;
    setText(respec, n.respec ? 'The tree is refunded at the next Nova' : 'Refund the tree at the next Nova');
    setClass(respec, 'primary', n.respec);
    if (hover) {
      const node = NODE[hover];
      setText(infoName, node.name || 'A star');
      setText(infoText, nodeText(node));
      let state = 'Taken.';
      if (node.kind === 'lock' && n.beaten[node.world]) state = 'Beaten.';
      else if (node.kind === 'lock' && n.trial === node.world) state = 'In progress.';
      else if (node.kind === 'lock') state = 'Click to begin.';
      if (path) {
        const many = path.ids.length;
        state = `${many > 1 ? `${many} stars, ` : ''}${whole(path.cost)} stardust${enough ? '' : `. You have ${whole(n.dust)}`}.`;
      }
      setText(infoCost, state);
    } else {
      setText(infoName, 'Prices');
      setText(infoText, 'A small star costs 1, a lock 2, a big star 3.');
      setText(infoCost, '');
    }
  }

  return { el, update };
}
