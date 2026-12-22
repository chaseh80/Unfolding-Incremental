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

  const el = h('section', { class: 'nv', 'data-world': 'nova' }, strip,
    h('div', { class: 'panel' }, sc.el, box, upGroup));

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
    if (n.count < 1) return;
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
