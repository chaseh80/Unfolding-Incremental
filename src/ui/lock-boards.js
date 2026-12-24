// The boards of the locks on Nova's tree (src/locks), each shown as one more
// tab on its world's page. The world itself carries on in the other tabs.
// Look is in css/locks.css, which takes its colours from the world's page.
import { h, setText, setShown, setClass, setGlow, setDisabled } from './dom.js';
import { format, formatMult, D } from '../core/num.js';
import { glyph } from './art/glyphs.js';
import { pine, broad, birch } from './art/grove.js';
import { move } from './art/kit.js';
import { partIcon } from './clockwork-view.js';
import { GEARS } from '../worlds/clockwork.js';
import * as nova from '../nova.js';
import { BOARDS } from '../locks/index.js';
import { askGiveUp } from './lock.js';

const NAME = { tidewater: 'Tidewater', grove: 'Grove', clockwork: 'Clockwork', hollow: 'Hollow', stormfront: 'Stormfront' };
const long = (x) => `×${x.toLocaleString('en-US')}`;
const ten = (p) => (p <= 0 ? '0' : format(D(10).pow(p), 1));
const svg = (box, body) => { const el = h('span', { class: 'lk-pic' }); el.innerHTML = `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`; return el; };

/** A row of the moves made so far. */
function history() {
  const el = h('div', { class: 'lk-strikes' });
  let drawn = -1;
  return { el, set(rows) {
    if (drawn === rows.length) return;
    drawn = rows.length;
    el.replaceChildren(...rows.map(([name, amount], i) => h('div', {}, h('span', {}, String(i + 1)), h('b', {}, name), h('span', {}, amount))));
  } };
}
const big = (x) => format(D(x), 1);
const round = (x) => x.toExponential(0).replace('+', '');

// --- Tidewater: ten tides, all the salt into one thing before each ---------------------

function tideBoard(play) {
  const { RULES, look, preview } = BOARDS.tidewater;
  const NAMES = { channel: 'Channels', pan: 'Salt pans', pool: 'Pools', moon: 'Moon' };
  const PIC = { channel: 'cutter', pan: 'raker', pool: 'digger', moon: 'watcher' };
  const TEXT = {
    channel: `Each lets in [+${RULES.channel}] brine a second.`,
    pan: `Each dries [+${RULES.pan}] brine a second.`,
    pool: `Each makes the pools hold [${RULES.pool}×] as much.`,
    moon: `Each level lets in and dries [${RULES.moon}×] as much.`,
  };
  // The three things a tide depends on, on one scale. The shortest decides it.
  const bars = [['fill', 'Comes in'], ['dry', 'Can dry'], ['pool', 'Pools hold']].map(([id, name]) => {
    const bar = h('i');
    const v = h('b');
    return { id, bar, v, el: h('div', { class: 'lk-way' }, h('span', {}, name), h('div', { class: 'lk-meter' }, bar), v) };
  });
  const made = h('p', { class: 'desc' });
  const cards = Object.keys(NAMES).map((id) => {
    const text = h('span', { class: 'text' });
    setGlow(text, TEXT[id]);
    const now = h('span', { class: 'need' });
    const cost = h('span', { class: 'cost' });
    return { id, now, cost, el: h('button', { class: 'upgrade', onclick: () => play('build', id) }, glyph('tidewater', PIC[id]), h('span', { class: 'name' }, NAMES[id]), text, now, cost) };
  });
  const past = history();
  return {
    el: h('div', {}, bars.map((b) => b.el), made, h('div', { class: 'grid' }, cards.map((k) => k.el)), past.el),
    goal: `Leave ${round(RULES.goal)} salt in a single tide. All your salt goes into one thing before each tide. The sluice is stuck half open.`,
    status: (b) => `Tides left: [${b.max - b.log.length} of ${b.max}]. Best tide: [${big(b.best)}].`,
    lost: (b) => `Out of tides. The best left ${big(b.best)} salt.`,
    update(b, over) {
      const v = look(b);
      const top = Math.log10(Math.max(v.fill, v.dry, v.pool)) * 1.08;
      for (const k of bars) {
        k.bar.style.width = `${(Math.log10(v[k.id]) / top) * 100}%`;
        setText(k.v, big(v[k.id]));
        setClass(k.el, 'least', v[k.id] === v.least);
      }
      setGlow(made, `Salt in hand: [${big(b.salt)}]. Kelp multiplies the next tide by [${format(v.kelp, 0)}]${v.line > 1 ? `, strandlines by [${format(v.line, 1)}]` : ''}.`);
      for (const k of cards) {
        const p = preview(b, k.id);
        setClass(k.el, 'can', !over);
        setClass(k.el, 'cant', over);
        setText(k.now, `${b.built[k.id]} built${over ? '' : `, +${p.bought}`}`);
        setText(k.cost, over ? '' : `Next tide: ${big(p.tide)}`);
      }
      past.set(b.log.map((l) => [NAMES[l.id], big(l.salt)]));
    },
  };
}

// --- Grove: ten seasons ---------------------------------------------------------------

const KINDS = [pine, broad, birch];
/** One small tree. The same place in the row always grows the same kind. */
function tree(place) {
  const kind = KINDS[((place * 7 + 3) % 5) % 3];
  return svg('0 0 40 60', move(20, 58, kind(['#2c5a30', '#3a6b32', '#2f5f3c'][place % 3], ['#a9cf6a', '#c9d977', '#9cc774'][place % 3], place + 1), 0.26 + ((place * 5) % 4) * 0.035));
}

function groveBoard(play) {
  const { RULES, look, preview } = BOARDS.grove;
  const NAMES = { roots: 'Roots', canopy: 'Canopy', seed: 'Seed', fell: 'Fell' };
  const PIC = { roots: 'taproot', canopy: 'broadleaf', seed: 'mast', fell: 'dead' };
  const TEXT = {
    roots: `Each level makes [${RULES.room}×] the room, and slows the forest by 20%.`,
    canopy: `Each level makes the forest grow [${RULES.canopy}×] as fast.`,
    seed: 'Sets seed. It does nothing until you fell.',
    fell: 'Back to one tree. The seed set makes all sap from then on richer.',
  };
  const wood = h('div', { class: 'lk-wood' });
  let standing = -1;
  const made = h('p', { class: 'desc' });
  const kept = h('p', { class: 'desc' });
  const cards = Object.keys(NAMES).map((id) => {
    const text = h('span', { class: 'text' });
    setGlow(text, TEXT[id]);
    const now = h('span', { class: 'need' });
    const cost = h('span', { class: 'cost' });
    return { id, now, cost, el: h('button', { class: 'upgrade', onclick: () => play('season', id) }, glyph('grove', PIC[id]), h('span', { class: 'name' }, NAMES[id]), text, now, cost) };
  });
  const past = history();
  return {
    el: h('div', {}, wood, made, kept, h('div', { class: 'grid' }, cards.map((k) => k.el)), past.el),
    goal: `Grow a forest of ${round(RULES.goal)} trees. Each season all the sap goes one way, or you fell the forest.`,
    status: (b) => `Seasons left: [${b.max - b.log.length} of ${b.max}]. Biggest forest: [${big(b.ever)}].`,
    lost: (b) => `Out of seasons. The biggest forest had ${big(b.ever)} trees.`,
    update(b, over) {
      const v = look(b);
      // One tree in the picture for every power of ten.
      const many = 1 + Math.floor(Math.log10(Math.max(1, b.trees)));
      if (many !== standing) {
        if (many < standing) wood.replaceChildren();
        for (let i = wood.children.length; i < many; i++) wood.append(tree(i));
        while (wood.children.length > many) wood.lastChild.remove();
        standing = many;
      }
      setGlow(made, `Trees: [${big(b.trees)}] of ${big(v.room)} room. The forest is [${format(v.full * 100, v.full < 0.1 ? 2 : 0)}%] full.`);
      setGlow(kept, `Seed set: [${big(b.seed)}]. Felling so far multiplies sap by [${big(1 + b.seeds)}].`);
      for (const k of cards) {
        const can = !over && (k.id !== 'fell' || b.seed > 0);
        setClass(k.el, 'can', can);
        setClass(k.el, 'cant', !can);
        if (k.id === 'roots' || k.id === 'canopy') {
          const p = over ? null : preview(b, k.id);
          setText(k.now, `Level ${v[k.id]}${p ? ` → ${p.now[k.id]}` : ''}`);
          setText(k.cost, p ? `Trees after: ${big(p.trees)}` : '');
        } else if (k.id === 'seed') {
          const p = over ? null : preview(b, 'seed');
          setText(k.now, p ? `+${big(p.seed - b.seed)} seed` : '');
          setText(k.cost, p ? `Trees after: ${big(p.trees)}` : '');
        } else {
          setText(k.now, b.seed > 0 ? `Sap ×${big((1 + b.seeds + b.seed) / (1 + b.seeds))}` : 'No seed set yet');
          setText(k.cost, can ? 'Trees after: 1' : '');
        }
      }
      past.set(b.log.map((l) => [NAMES[l.way], big(l.trees)]));
    },
  };
}

// --- Clockwork: one train, read both ways ------------------------------------------

function clockBoard(play) {
  const { RULES, look } = BOARDS.clockwork;
  const gear = (id) => GEARS.find((g) => g.id === id);
  const rule = (id) => (id === 'pinion' ? 'Copies the gear before it.' : gear(id).rule(RULES.strength[id] || 0, RULES.idler)
    .replace('to its right', 'after it'));
  const grab = (el, piece) => {
    el.draggable = true;
    el.addEventListener('dragstart', (e) => { const p = piece(); if (p < 0) e.preventDefault(); else e.dataTransfer.setData('text/plain', String(p)); });
  };
  let sel = 0;
  let board = null;
  const sockets = Array.from({ length: RULES.sockets }, (_, i) => {
    const pic = h('span', { class: 'lk-gear' });
    const name = h('b');
    const there = h('span', { class: 'there' });
    const back = h('span', { class: 'back' });
    const el = h('button', { class: 'lk-socket', onclick: () => { sel = i; play(); } }, pic, name, there, back);
    el.addEventListener('dragover', (e) => e.preventDefault());
    el.addEventListener('drop', (e) => { e.preventDefault(); const p = Number(e.dataTransfer.getData('text/plain')); sel = i; play('put', i, p); });
    grab(el, () => board.train[i]);
    return { el, pic, name, there, back, id: null };
  });
  const tray = RULES.tray.map((id, p) => {
    const where = h('span', { class: 'cost' });
    const el = h('button', { class: 'upgrade lk-part', onclick: () => {
      if (!play('put', sel, p)) return;
      const empty = board.train.indexOf(-1);
      if (empty >= 0) sel = empty;
      play();
    } }, h('span', { class: 'lk-gear' }, partIcon(id)), h('span', { class: 'name' }, gear(id).name), h('span', { class: 'text' }, rule(id)), where);
    grab(el, () => p);
    return { el, where };
  });
  const ways = ['Forwards', 'Backwards'].map((name) => { const v = h('b'); const bar = h('i'); return { el: h('div', { class: 'lk-way' }, h('span', {}, name), h('div', { class: 'lk-meter' }, bar), v), v, bar }; });
  const out = h('button', { class: 'act', onclick: () => play('take', sel) }, 'Take this gear out');
  const clear = h('button', { class: 'act', onclick: () => { sel = 0; play('clear'); } }, 'Empty the train');
  return {
    el: h('div', {}, ways.map((w) => w.el), h('div', { class: 'lk-train' }, sockets.map((s) => s.el)), h('div', { class: 'row' }, out, clear), h('div', { class: 'grid' }, tray.map((t) => t.el))),
    goal: (b) => `Build a train worth ${long(b.goal)} both ways: left to right, and right to left.`,
    status: () => 'Pick a socket, then a gear for it. Gears can also be dragged.',
    lost: () => '',
    update(b, over) {
      board = b;
      const v = look(b);
      [v.forwards, v.backwards].forEach((x, i) => {
        setText(ways[i].v, formatMult(x));
        ways[i].bar.style.width = `${Math.max(0, Math.min(1, Math.log10(x) / Math.log10(b.goal))) * 100}%`;
        setClass(ways[i].el, 'met', x >= b.goal);
      });
      const worth = (run, i) => (run.stopped[i] ? 'stopped' : `×${format(Math.pow(run.mult[i], run.power[i]), 0)}`);
      sockets.forEach((s, i) => {
        const id = b.train[i] < 0 ? '' : RULES.tray[b.train[i]];
        if (s.id !== id) { s.id = id; s.pic.replaceChildren(partIcon(id || 'empty')); setText(s.name, id ? gear(id).name : 'Empty'); }
        setText(s.there, id ? `→ ${worth(v.there, i)}` : '');
        setText(s.back, id ? `← ${worth(v.back, RULES.sockets - 1 - i)}` : '');
        setClass(s.el, 'sel', i === sel && !over);
        setClass(s.el, 'empty', !id);
      });
      tray.forEach((t, p) => {
        const at = b.train.indexOf(p);
        setClass(t.el, 'owned', at >= 0);
        setClass(t.el, 'can', at < 0 && !over);
        setText(t.where, at >= 0 ? `In socket ${at + 1}` : '');
      });
      setDisabled(out, over || b.train[sel] < 0);
      setDisabled(clear, over);
    },
  };
}

// --- Hollow: a lattice on a fixed number of facets -----------------------------------

function hollowBoard(play) {
  const { LATTICE, TEXT, RULES, nodeState, look } = BOARDS.hollow;
  const cards = LATTICE.map((n) => {
    const text = h('span', { class: 'text' });
    setGlow(text, TEXT[n.id]);
    const value = h('span', { class: 'need' });
    const cost = h('span', { class: 'cost' });
    const el = h('button', { class: 'upgrade node', onclick: () => play('carve', n.id) }, glyph('hollow', n.id), h('span', { class: 'name' }, n.name), text, value, cost);
    return { n, el, value, cost };
  });
  const row = (ok, cls = '') => h('div', { class: `lattice-row ${cls}` }, cards.filter((k) => ok(k.n)).map((k) => k.el));
  const total = h('b');
  const bar = h('i');
  const undo = h('button', { class: 'act', onclick: () => play('undo') }, 'Take back the last');
  const clear = h('button', { class: 'act', onclick: () => play('clear') }, 'Clear the lattice');
  return {
    el: h('div', {}, h('div', { class: 'lk-way' }, h('span', {}, 'Lattice'), h('div', { class: 'lk-meter' }, bar), total),
      h('div', { class: 'row' }, undo, clear),
      row((n) => n.row === 1, 'link'), row((n) => n.row === 2, 'link'), row((n) => n.bridge, 'bridges link'), row((n) => n.row === 3, 'link'), row((n) => n.row === 4, 'link'), row((n) => n.core, 'core')),
    goal: `Carve a lattice worth ${long(RULES.goal)}. Some nodes do something else here.`,
    status: (b) => { const v = look(b); return `Facets left: [${v.left} of ${b.facets}].`; },
    lost: () => '',
    update(b, over) {
      const v = look(b);
      setText(total, formatMult(v.total));
      bar.style.width = `${Math.min(1, Math.log10(Math.max(1, v.total)) / Math.log10(RULES.goal)) * 100}%`;
      for (const k of cards) {
        const st = nodeState(b, k.n.id);
        setClass(k.el, 'owned', !!st.owned);
        setClass(k.el, 'can', !!st.ok && !over);
        setClass(k.el, 'cant', !st.owned && !st.ok);
        setText(k.value, v.worth[k.n.id] ? formatMult(v.worth[k.n.id]) : '');
        setText(k.cost, st.owned ? 'Carved' : st.blocked ? st.why : `${k.n.cost} ${k.n.cost === 1 ? 'facet' : 'facets'}`);
      }
      setDisabled(undo, over || !b.order.length);
      setDisabled(clear, over || !b.order.length);
    },
  };
}

// --- Stormfront: ten strikes -----------------------------------------------------------

function stormBoard(play) {
  const { AIMS, RULES, look, worth } = BOARDS.stormfront;
  const say = (id, x) => (id === 'hollow' ? `+${format(x, 2)}` : `×${format(x, 2)}`);
  const cards = AIMS.map((a) => {
    const text = h('span', { class: 'text' });
    const now = h('span', { class: 'need' });
    const cost = h('span', { class: 'cost' });
    const el = h('button', { class: 'upgrade', onclick: () => play('strike', a.id) }, glyph('storm-lock', a.id), h('span', { class: 'name' }, a.name), text, now, cost);
    return { a, el, text, now, cost };
  });
  const size = h('b');
  const made = h('p', { class: 'desc' });
  const past = history();
  return {
    el: h('div', {}, h('div', { class: 'figure' }, size, h('small', {}, 'next strike')), made, h('div', { class: 'grid' }, cards.map((k) => k.el)), past.el),
    goal: `Land a strike of 1e${RULES.goal}. The cloud is always held to its breaking point, and what you strike makes the storm stronger.`,
    status: (b) => `Strikes left: [${b.max - b.log.length} of ${b.max}]. Biggest so far: [${ten(b.best)}].`,
    lost: (b) => `Out of strikes. The biggest was ${ten(b.best)}.`,
    update(b, over) {
      const v = look(b);
      setText(size, ten(v.size));
      setText(made, `Updrafts ${v.feeds.updraft}, anvils ${v.feeds.anvil}, forks ${v.feeds.fork}. Breaking point ${format(v.hold, 0)} seconds. Tension power ${format(v.power, 1)}.`);
      for (const k of cards) {
        const { id, what } = k.a;
        const rec = b.rec[id] || 0;
        setClass(k.el, 'can', !over);
        setClass(k.el, 'cant', over);
        if (id === 'ground') {
          setText(k.text, 'Pays thunder, which buys updrafts, anvils and forks.');
          setText(k.now, '');
          setText(k.cost, over ? '' : `+${ten(v.size + Math.log10(worth('tidewater', b.rec.tidewater || 0)))} thunder`);
          continue;
        }
        setGlow(k.text, `${what} [${say(id, worth(id, rec))}]`);
        setText(k.now, rec ? `Struck with ${ten(rec)}` : 'Never struck');
        setText(k.cost, over ? '' : v.size > rec ? `Strike it: ${say(id, worth(id, v.size))}` : 'No gain');
      }
      past.set(b.log.map((l) => [AIMS.find((x) => x.id === l.aim).name, ten(l.size)]));
    },
  };
}

const MAKE = { tidewater: tideBoard, grove: groveBoard, clockwork: clockBoard, hollow: hollowBoard, stormfront: stormBoard };

/** The tab a world's page adds for its lock. Call its update from the page's own. */
export function lockTab(game, world) {
  const N = () => game.state.nova;
  const shown = () => N().trial === world || N().won === world;
  const play = (...move) => { const ok = move.length > 0 && nova.play(game.state, ...move); update(); return ok; };
  const board = MAKE[world](play);
  const goal = h('p', { class: 'desc lk-goal' });
  const status = h('p', { class: 'desc lk-status' });
  const end = h('p', { class: 'lk-end' });
  const again = h('button', { class: 'act', onclick: () => { nova.startAgain(game.state); update(); } }, 'Start again');
  const quit = h('button', { class: 'act', onclick: () => askGiveUp(game, world) }, 'Give up');
  const leave = h('button', { class: 'act primary', onclick: () => { nova.leaveBoard(game.state); } }, 'Done');
  const panel = h('div', { class: `panel lk lk-${world}` }, h('h3', {}, `${NAME[world]}'s lock`), goal, status, end,
    board.el, h('div', { class: 'row lk-foot' }, again, quit, leave));
  function update() {
    if (!shown()) return;
    const b = N().board;
    const won = N().won === world;
    const lost = !won && BOARDS[world].lost(b);
    setText(goal, typeof board.goal === 'function' ? board.goal(b) : board.goal);
    setGlow(status, board.status(b));
    setShown(end, won || lost);
    setClass(end, 'won', won);
    setText(end, won ? `Beaten. ${NAME[world]} now plays itself. Set how on the Nova page.` : lost ? board.lost(b) : '');
    setShown(again, !won);
    setClass(again, 'primary', lost);
    setShown(quit, !won);
    setShown(leave, won);
    board.update(b, won || lost);
  }
  return { id: 'lock', label: 'Lock', panel, update, open: shown };
}
