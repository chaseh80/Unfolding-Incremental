// The Nova tab: the reset above Eclipse, and what stardust buys for good.
// The scene is one star, which swells as the stars charted near thirty and
// burns white once a Nova is possible. The Nova itself is the button in the
// scene. The tree that stardust also buys is on the Observatory page. Look is in
// css/worlds/nova.css.
import { h, setText, setShown, setClass, confirmBox } from './dom.js';
import { glyph } from './art/glyphs.js';
import { formatInt, formatTime } from '../core/num.js';
import { attr, mainBar } from './scene.js';
import { novaStar } from './art/layers.js';
import * as nova from '../nova.js';
import * as obs from '../observatory.js';
import { LOCKS } from '../sky.js';
import { tryLock, WORLD_NAME } from './lock.js';
import { WORLD_COLOUR } from './scene.js';

const whole = (x) => formatInt(x);
export function buildNova(game) {
  const S = () => game.state;
  const N = () => game.state.nova;

  function tryNova() {
    const s = S();
    if (!nova.ready(s)) return;
    confirmBox({
      title: 'Nova?',
      body: `Resets every world, the Atlas, Eclipse and the Observatory. You get ${whole(nova.gain(s))} stardust. Everything bought with stardust is kept.`,
      yes: 'Nova',
      onYes: () => game.nova(),
    });
  }

  const dustAmount = h('b');
  const countText = h('b');
  const strip = h('header', { class: 'nv-strip' },
    h('div', { class: 'nv-stat' }, dustAmount, h('span', {}, 'stardust')),
    h('div', { class: 'nv-stat' }, countText, h('span', {}, 'Novas')));

  const sc = novaStar();
  const burst = sc.q('#nv-burst');
  const core = sc.q('#nv-core');
  const main = mainBar('nv', tryNova);
  sc.el.append(main.el);

  const starsText = h('p', { class: 'desc' });
  const timeText = h('p', { class: 'note' });
  const giftText = h('p', { class: 'desc' });
  const box = h('div', { class: 'box' }, starsText, giftText, timeText);

  // Stardust upgrades: tiles, kept for good.
  const ups = nova.UPGRADES.map((u) => {
    const price = h('span', { class: 'cost' });
    const level = h('span', { class: 'need' });
    const el = h('button', { class: 'upgrade', onclick: () => nova.buyUp(S(), u.id) },
      glyph('nova', u.id), h('span', { class: 'name' }, u.name), h('span', { class: 'text' }, u.text), level, price);
    return { u, el, price, level };
  });
  const upGroup = h('div', { class: 'group' }, h('h3', {}, 'Stardust upgrades'), h('div', { class: 'grid' }, ups.map((k) => k.el)));

  // Worlds that play themselves: a tile for each lock on the tree, so they are
  // easy to find from here.
  const AUTO = {
    cinder: 'Feeds the fire, works the damper, burns down, smelts and buys upgrades.',
    tidewater: 'Sets the tides, buys everything and lets storms in.',
    grove: 'Splits the sap, lets seed and fire fall, and buys upgrades.',
    clockwork: 'Arranges the train, levels gears, rewinds and buys upgrades.',
    hollow: 'Carves the lattice, collapses and buys upgrades.',
    stormfront: 'Strikes the mast, lets the front pass and buys upgrades. Strikes you aim are let go for you.',
  };
  const autos = LOCKS.map((lock) => {
    const name = WORLD_NAME[lock.world];
    const what = AUTO[lock.world];
    const state = h('span', { class: 'need' });
    const begin = h('button', { class: 'act small primary', onclick: () => tryLock(game, lock.world) }, 'Begin');
    const on = h('input', { type: 'checkbox', onchange: () => nova.setAuto(S(), lock.world, 'on', on.checked) });
    const at = h('select', { onchange: () => nova.setAuto(S(), lock.world, 'at', Number(at.value)) },
      nova.BAL.autoChoices.map((n) => h('option', { value: String(n) }, `${n}×`)));
    const hold = 'hold' in N().auto[lock.world] ? h('select', { onchange: () => nova.setAuto(S(), lock.world, 'hold', Number(hold.value)) },
      nova.BAL.holdChoices.map((n) => h('option', { value: String(n) }, `${n}× breaking point`))) : null;
    const dials = h('div', { class: 'nv-auto' }, h('label', { class: 'check' }, on, 'On'), h('label', { class: 'check' }, 'Resets at a gain of ', at),
      hold ? h('label', { class: 'check' }, 'Holds yours for ', hold) : null);
    const el = h('div', { class: 'upgrade nv-lock', style: `--accent: ${WORLD_COLOUR[lock.world]}; --deep: color-mix(in srgb, ${WORLD_COLOUR[lock.world]} 40%, #000)` },
      glyph('nova', 'lock'), h('span', { class: 'name' }, name), h('span', { class: 'text' }, what), state, begin, dials);
    return { lock, el, state, begin, on, at, hold, dials };
  });
  const autoGroup = h('div', { class: 'group' }, h('h3', {}, 'Worlds that play themselves'), h('div', { class: 'grid' }, autos.map((k) => k.el)));

  const el = h('section', { class: 'nv', 'data-world': 'nova' }, strip,
    h('div', { class: 'panel' }, sc.el, box, autoGroup, upGroup));

  function update() {
    const s = S();
    const n = N();
    const stars = obs.totalStars(s);
    setText(dustAmount, whole(n.dust));
    setText(countText, whole(n.count));
    const ready = nova.ready(s);
    const gain = nova.gain(s);
    main.set({ label: ready ? `Nova for ${whole(gain)} stardust` : `Nova at ${nova.BAL.opensAt} stars`, enabled: ready, hotkey: false });

    // The star swells toward thirty stars and burns white past it.
    const f = Math.min(1, stars / nova.BAL.opensAt);
    attr(burst, 'style', `--f:${f.toFixed(2)}`);
    attr(sc.el, 'style', `--day:${f.toFixed(2)}`);
    attr(core, 'r', (12 + f * 18).toFixed(1));
    setClass(sc.el, 'ready', ready);

    const depth = nova.depth(s);
    let line = `${stars} stars charted this run.`;
    if (ready) line += ` Stardust ×${nova.BAL.dustGrowth} for each star past ${nova.BAL.opensAt}.`;
    if (depth > stars) line += ` Corona found since the last star counts as ${(depth - stars).toFixed(1)} more stars.`;
    setText(starsText, line);
    setText(giftText, n.count > 0 ? 'You always own Totality.' : 'After your first Nova, you always own Totality.');
    let times = `This Nova: ${formatTime(n.time)}.`;
    if (n.count > 0) times += ` Last: ${formatTime(n.lastTime)}.`;
    setText(timeText, times);

    setShown(upGroup, n.count > 0);
    setShown(autoGroup, n.count > 0);
    if (n.count < 1) return;
    for (const k of autos) {
      const w = k.lock.world;
      const beaten = !!n.beaten[w];
      const has = !!n.nodes[k.lock.id];
      setClass(k.el, 'owned', beaten);
      setClass(k.el, 'can', !beaten && has);
      setClass(k.el, 'cant', !beaten && !has);
      setShown(k.state, !beaten);
      setText(k.state, n.trial === w ? 'Lock in progress.' : !has ? 'Take its lock on the tree, in the Observatory.' : nova.worldOpen(s, w) ? 'Beat its lock to earn this.' : `Unlock ${WORLD_NAME[w]} first.`);
      setShown(k.begin, nova.canTry(s, w));
      setShown(k.dials, beaten);
      if (!beaten) continue;
      const a = n.auto[w];
      if (k.on.checked !== a.on) k.on.checked = a.on;
      if (document.activeElement !== k.at && Number(k.at.value) !== a.at) k.at.value = String(a.at);
      if (k.hold && document.activeElement !== k.hold && Number(k.hold.value) !== a.hold) k.hold.value = String(a.hold);
    }
    for (const k of ups) {
      const lv = n.up[k.u.id] || 0;
      const owned = !k.u.grow && lv > 0;
      const can = nova.canBuyUp(s, k.u.id);
      setShown(k.level, !!k.u.grow);
      if (k.u.grow) setText(k.level, `Level ${lv}`);
      setText(k.price, owned ? 'Bought' : `${whole(nova.upCost(n, k.u.id))} stardust`);
      setClass(k.el, 'owned', owned);
      setClass(k.el, 'can', can);
      setClass(k.el, 'cant', !owned && !can);
    }
  }

  return { el, update, key() {} };
}
