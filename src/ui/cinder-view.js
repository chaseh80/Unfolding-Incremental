// Everything you see while looking at Cinder.
import { h, setText, setGlow, setShown, setClass, setDisabled, confirmBox } from './dom.js';
import { ignitionBand, ashBand, glassBand, pieces } from './art/bands.js';
import { glyph } from './art/glyphs.js';
import { trialBar } from './lock.js';
import { onTrial } from '../worlds/links.js';
import { Decimal, format, formatInt, formatMult, formatTemp, formatTime } from '../core/num.js';
import { upgradeGrid, feedRow, subTabs, pointList, resetBox, breakdown, shineStat, dial, real, speedLabel } from './parts.js';
import { emberPile } from './pictures.js';
import { forge, fireStage } from './art/cinder.js';
import { attr, dec } from './scene.js';
import * as cinder from '../worlds/cinder.js';
import { paceMult } from '../worlds/links.js';

const heat = (x) => format(x, 1);
const whole = (x) => formatInt(x);
const IGN = cinder.IGNITIONS;
const indexOf = (id) => IGN.findIndex((p) => p.id === id);
const tempOf = (id) => IGN[indexOf(id)].temp;

export function buildCinder(game) {
  const S = () => game.state;
  const C = () => game.state.cinder;
  const pace = () => paceMult(game.state, 'cinder');

  function tryBurn() {
    const c = C();
    const d = cinder.calc(S());
    if (!d.canBurn || d.ashGain.lt(1)) return;
    if (c.burns === 0 && c.smelts === 0) {
      confirmBox({
        title: 'Burn down?',
        body: `Resets heat, kindling, bellows and flue. You get ${whole(d.ashGain)} ash.`,
        yes: 'Burn down',
        onYes: () => cinder.burnDown(S()),
      });
      return;
    }
    cinder.burnDown(S());
  }

  function trySmelt() {
    const c = C();
    const d = cinder.calc(S());
    if (!d.canSmelt || d.glassGain.lt(1)) return;
    if (c.smelts === 0) {
      confirmBox({
        title: 'Smelt?',
        body: `Resets the fire, ash and Ash upgrades. You get ${whole(d.glassGain)} glass.`,
        yes: 'Smelt',
        onYes: () => cinder.smelt(S()),
      });
      return;
    }
    cinder.smelt(S());
  }

  // --- Strip -------------------------------------------------------------

  const amount = h('b');
  const rate = h('b');
  const tempLine = h('b');
  const speedText = h('div', { class: 'cd-speed' });
  const strip = h('header', { class: 'cd-strip' },
    h('div', { class: 'cd-stat' }, amount, h('span', {}, 'heat')),
    h('div', { class: 'cd-stat' }, rate, h('span', {}, 'heat per second')),
    h('div', { class: 'cd-stat' }, tempLine, h('span', {}, 'temperature')),
    speedText);

  function updateStrip(c, d) {
    setText(amount, heat(c.heat));
    setText(rate, c.lit ? heat(real(d.rate, pace())) : '0');
    setText(tempLine, c.lit ? formatTemp(d.temp) : '-');
    setShown(speedText, pace() > 1);
    setText(speedText, speedLabel(pace()));
  }

  // --- The forge ---------------------------------------------------------
  // Drawn in art/cinder.js. The view only says how hot it is.

  const art = forge(IGN, formatTemp);
  const scene = art.el;

  // Where the heat sits on the column: whole notches passed, plus how far to the next.
  function colPos(c, d, n) {
    if (!c.lit) return 0;
    if (d.points >= n) return 1;
    const from = d.points > 0 ? IGN[d.points - 1].temp : cinder.BAL.tempBase;
    const next = IGN[d.points].temp;
    return (d.points + Math.min(1, Math.max(0, (d.temp - from) / (next - from)))) / n;
  }

  function updateScene(c, d) {
    const n = cinder.pointCap(S());
    art.update(c, d, colPos(c, d, n), n);
  }

  // The world's main control sits in the scene, under the furnace.
  const mainBtn = h('button', { class: 'act primary', onclick: () => { if (!C().lit) cinder.strike(S()); else tryBurn(); } });
  const mainKey = h('kbd', {}, 'B');
  const mainBar = h('div', { class: 'cd-bar' }, h('div', { class: 'row' }, mainBtn, mainKey));
  scene.append(mainBar);

  function updateMain(c, d) {
    if (!c.lit) {
      setText(mainBtn, 'Strike a spark');
      setDisabled(mainBtn, false);
      setShown(mainBar, true);
      setShown(mainKey, false);
      return;
    }
    const ready = d.canBurn && d.ashGain.gte(1);
    setShown(mainBar, !!c.seen.ash);
    setShown(mainKey, true);
    setText(mainBtn, ready ? `Burn down for ${whole(d.ashGain)} ash` : 'Burn down');
    setDisabled(mainBtn, !ready);
  }

  // --- Fire --------------------------------------------------------------

  const feeds = {};
  for (const id of ['kindling', 'bellows', 'flue']) {
    feeds[id] = feedRow({
      name: cinder.FEED_NAMES[id],
      onBuy: () => cinder.buyFeed(S(), id, false),
      onMax: () => cinder.buyFeed(S(), id, true),
    });
  }
  const buyAll = h('div', { class: 'row' },
    h('button', { class: 'act', onclick: () => cinder.feedAll(S()) }, 'Buy all'), h('kbd', {}, 'M'));

  const damper = dial({ min: -2, max: 2, onInput: (v) => cinder.setDamper(S(), v / 2) });
  const damperBox = h('div', { class: 'box' }, h('h3', {}, 'Damper'), damper.el);

  const embersText = h('p', { class: 'desc' });
  const pile = emberPile();
  const embersBox = h('div', { class: 'box' }, h('h3', {}, 'Embers'), pile.el, embersText);

  const ashBurn = resetBox({ title: 'Burn down', accent: 'ash-accent', onClick: tryBurn, hotkey: 'B' });

  function updateBurn(box, c, d) {
    const ready = d.canBurn && d.ashGain.gte(1);
    let text;
    if (ready) {
      const given = `Heat given off this burn: ${heat(c.burnHeat)}.`;
      const next = d.ashGain.lt(1000)
        ? ` Next ash at ${heat(d.ashGain.add(1).div(d.ashMult).pow(1 / cinder.BAL.ashRoot).mul(cinder.BAL.ashNeedsHeat))}.`
        : '';
      text = ['Resets heat, kindling, bellows and flue.', given + next];
    } else if (d.points <= indexOf('charcoal')) {
      text = [`Reach ${formatTemp(tempOf('charcoal'))} to burn down.`];
    } else {
      text = ['Not enough heat given off this burn.'];
    }
    box.set({ shown: !!c.seen.ash, text, label: ready ? `Burn down for ${whole(d.ashGain)} ash` : 'Burn down', ready });
  }

  const sources = breakdown('Heat sources', ['Kindling', 'Bellows', 'Ignition points', 'Ash', 'Embers', 'Glass', 'Other'], 'Heat per second');
  const shine = shineStat('cd', game);
  strip.insertBefore(shine.el, speedText);

  const feedBox = h('div', { class: 'box cd-feeds' }, h('h3', {}, 'Hearth'), Object.values(feeds).map((f) => f.el), buyAll);
  const firePanel = h('div', { class: 'panel' }, scene,
    h('div', { class: 'cd-layout' },
      h('div', { class: 'cd-col' }, feedBox, damperBox),
      h('div', { class: 'cd-col' }, embersBox, sources.el)));

  function updateFire(c, d) {
    updateScene(c, d);
    updateMain(c, d);
    setShown(feedBox, c.lit);
    const text = {
      kindling: `+${format(d.kindlingPower, d.kindlingPower < 10 && d.kindlingPower % 1 ? 1 : 0)} heat per second each.`,
      bellows: `×${format(Math.pow(d.bellowsBase, d.bellowsBoost), 2)} heat each.`,
      flue: `+${+(d.flueStrength * 100).toFixed(1)}% bellows strength each.`,
    };
    let anyManual = false;
    for (const id of Object.keys(feeds)) {
      const shown = c.lit && cinder.feedUnlocked(c, id);
      const free = cinder.feedIsFree(c, id);
      const cost = cinder.feedCost(c, id);
      if (shown && !free) anyManual = true;
      feeds[id].set({ shown, count: String(c.feeds[id]), text: text[id], free, cost: `${heat(cost)} heat`, affordable: c.heat.gte(cost) });
    }
    setShown(buyAll, c.lit && !!c.seen.bellows && anyManual);

    setShown(damperBox, c.lit && !!c.seen.ash);
    if (c.seen.ash) {
      damper.set({
        value: Math.round(c.damper * 2),
        text: `Heat ×${format(Math.pow(cinder.BAL.damperHeat, c.damper), 2)}. Ash gain ×${format(Math.pow(cinder.BAL.damperAsh, -c.damper), 2)}.`,
      });
    }

    setShown(embersBox, c.lit && !!c.seen.embers);
    if (c.seen.embers) pile.set(Math.log10(d.embers) / 3.5);
    if (c.seen.embers) setGlow(embersText, `Built up for ${formatTime(c.burnTime)}. [Multiplies heat by ${format(d.embers, 2)}.]`);

    const known = new Decimal(d.base).mul(d.bellowsMult).mul(d.ignitionMult).mul(d.ashBed).mul(d.embers).mul(d.glassHeat);
    const other = c.lit ? d.rate.div(known) : new Decimal(1);
    sources.set(c.lit && !!c.seen.bellows, [
      `${format(d.base, 0)} per second`,
      c.feeds.bellows > 0 ? formatMult(d.bellowsMult) : null,
      d.ignitionMult.gt(1) ? formatMult(d.ignitionMult) : null,
      d.ashBed.gt(1) ? formatMult(d.ashBed) : null,
      c.seen.embers ? formatMult(d.embers) : null,
      d.glassHeat.gt(1) ? formatMult(d.glassHeat) : null,
      other.gt(1.001) || other.lt(0.999) ? formatMult(other) : null,
    ], heat(real(d.rate, pace())));
  }

  // --- Ignition points ---------------------------------------------------

  const points = pointList(IGN, (p) => formatTemp(p.temp), 'cinder');
  // What the points with a formula come to.
  const pointWorth = (c) => {
    const peak = formatMult(c.peakTemp / 100);
    return { iron: formatMult(Math.pow(c.peakTemp / 1000, 2)), white: peak, fusion: peak };
  };
  const fires = ignitionBand(IGN.length);
  const ignitionPanel = h('div', { class: 'panel' }, fires.el,
    h('p', { class: 'desc' }, 'Every 100°C is 10× the heat per second. Lasts until you burn down.'),
    points.el);

  function updateIgnition(c, d) {
    fires.set(d.points);
    attr(fires.el, 'data-stage', fireStage(c, d));
    points.update(c.bestPoints, d.points, cinder.pointCap(S()), pointWorth(c));
  }

  // --- Ash ---------------------------------------------------------------

  const ashes = ashBand();

  const ashAmount = h('span');
  const ashText = h('p', { class: 'desc' });
  const shedText = h('p', { class: 'desc' });
  // During Cinder's lock a bought card is picked or taken out by clicking it.
  // A burning one is on now; its last line says what the next burn down changes.
  const picksText = h('p', { class: 'desc cd-picks' });
  function markPick(k, has) {
    const c = C();
    const on = onTrial(S(), 'cinder');
    const id = k.u.id;
    const free = cinder.LOCK_FREE.includes(id);
    const works = on && has && !!c.ashUp[id];
    const picked = on && c.picks.includes(id);
    const can = on && has && !free && (picked || c.picks.length < cinder.BAL.lock.slots);
    setGlow(k.text, on && k.u.lock ? k.u.lock : k.u.text);
    setClass(k.el, 'pick', can);
    setClass(k.el, 'burning', works && !free);
    setClass(k.el, 'off', on && has && !works);
    setClass(k.el, 'strong', on && !!k.u.lock);
    if (!on || !has) return;
    setText(k.cost, free ? 'Always on' : works ? (picked ? 'On' : 'Off after you burn down') : picked ? 'On after you burn down' : 'Off');
  }
  const ashGrid = upgradeGrid(cinder.ASH_UPGRADES, {
    owned: (id) => cinder.ownsAsh(S(), id),
    have: () => C().ash,
    buy: (id) => { if (!cinder.buyAshUpgrade(S(), id)) cinder.pickAsh(S(), id); },
    mark: markPick,
    unit: 'ash',
    seen: () => C().seen,
    shownKey: 'ashCards',
    art: 'cinder',
  });
  const ashPanel = h('div', { class: 'panel ash-accent' }, ashes.el,
    h('div', { class: 'figure' }, ashAmount, h('small', {}, 'ash')),
    ashText, shedText, ashBurn.el, picksText, ashGrid.el);

  function updateAsh(c, d) {
    ashes.set(Math.min(1, dec(c.ash) / 12));
    setText(ashAmount, whole(c.ash));
    const since = c.totalGlass.gt(0) ? ' since last smelt' : (c.folds > 0 ? ' this fold' : '');
    setGlow(ashText, `Raked ${whole(c.totalAsh)} ash${since}. [Multiplies heat by ${format(d.ashBed, 2)}.]`);
    const shedding = cinder.sheds(S());
    setShown(shedText, shedding);
    if (shedding) setText(shedText, `Gaining ${format(d.ashGain.mul(cinder.BAL.passiveAshPerSecond * pace()), 1)} ash per second.`);
    updateBurn(ashBurn, c, d);
    const lock = onTrial(S(), 'cinder');
    setShown(picksText, lock);
    if (lock) setGlow(picksText, `Upgrades picked: [${c.picks.length} of ${cinder.BAL.lock.slots}]. Click a bought one to pick it or take it out.`);
    ashGrid.update();
  }

  // --- Glass -------------------------------------------------------------

  const glassAmount = h('span');
  const glassText = h('p', { class: 'desc' });
  const glassPassive = h('p', { class: 'desc' });
  const smeltBox = resetBox({ title: 'Smelt', onClick: trySmelt });
  const mTiles = cinder.GLASS_MILESTONES.map((m) => h('div', { class: 'cd-tile' },
    h('span', { class: 'at' }, `${whole(m.need)} glass`), glyph('cinder', m.id), h('span', { class: 'text' }, m.text)));
  const milestones = {
    el: h('div', { class: 'box' }, h('h3', {}, 'Glass milestones'), h('div', { class: 'cd-tiles' }, mTiles)),
    set: (i, done) => setClass(mTiles[i], 'lit', done),
  };
  const glassGrid = upgradeGrid(cinder.GLASS_UPGRADES, {
    owned: (id) => !!C().glassUp[id],
    have: () => C().glass,
    buy: (id) => cinder.buyGlassUpgrade(S(), id),
    unit: 'glass',
    seen: () => C().seen,
    shownKey: 'glassCards',
    art: 'cinder',
  });
  const vessels = glassBand();
  const glassPanel = h('div', { class: 'panel glass-accent' }, vessels.el,
    h('div', { class: 'figure' }, glassAmount, h('small', {}, 'glass')),
    glassText, glassPassive, smeltBox.el, milestones.el, glassGrid.el);

  function updateGlass(c, d) {
    vessels.set(pieces(c.totalGlass, 0.7));
    setText(glassAmount, whole(c.glass));
    setGlow(glassText, c.totalGlass.gt(0)
      ? `Made ${whole(c.totalGlass)} glass${c.folds > 0 ? ' this fold' : ''}. [Multiplies heat by ${format(d.glassHeat, 2)}.]`
      : 'No glass yet.');
    const standing = !!S().atlas.nodes.c_glass;
    setShown(glassPassive, standing);
    if (standing) setText(glassPassive, `Gaining ${format(d.glassGain.mul(cinder.BAL.passiveGlassPerSecond * pace()), 1)} glass per second.`);

    const need = cinder.BAL.glassNeedsAsh;
    let missing = '';
    if (onTrial(S(), 'cinder')) missing = "No smelting during Cinder's lock.";
    else if (d.points <= indexOf('sand')) missing = `Reach ${formatTemp(tempOf('sand'))} this burn.`;
    else if (c.totalAsh.lt(need)) missing = `Need ${whole(need)} ash raked since last smelt. You have ${whole(c.totalAsh)}.`;
    const ready = d.canSmelt && d.glassGain.gte(1);
    smeltBox.set({
      text: ['Resets the fire, ash and Ash upgrades.', `Clearing for ${formatTime(c.smeltTime)}. [Multiplies glass gain by ${format(d.settle, 2)}.]`, missing],
      label: ready ? `Smelt for ${whole(d.glassGain)} glass` : 'Smelt',
      ready,
    });
    cinder.GLASS_MILESTONES.forEach((m, i) => milestones.set(i, cinder.milestoneReached(c, m.id)));
    glassGrid.update();
  }

  // --- Sub-tabs ----------------------------------------------------------

  const tabs = subTabs([
    { id: 'fire', label: 'Fire', panel: firePanel, update: updateFire, open: () => true },
    { id: 'ignition', label: 'Ignition points', panel: ignitionPanel, update: updateIgnition, open: (c) => c.bestPoints >= 1 },
    { id: 'ash', label: 'Ash', panel: ashPanel, update: updateAsh, open: (c) => !!c.seen.ash },
    { id: 'glass', label: 'Glass', panel: glassPanel, update: updateGlass, open: (c) => !!c.seen.glass },
  ], {
    current: () => S().ui.cinderTab,
    choose: (id) => { S().ui.cinderTab = id; },
    visited: () => C().seen,
  });
  const trial = trialBar(game);
  const el = h('section', { class: 'cd', 'data-world': 'cinder' }, strip, trial.el, tabs.nav, tabs.panels);

  function update() {
    const c = C();
    const d = cinder.calc(S());
    updateStrip(c, d);
    trial.update();
    shine.set(d.shine, c.pending, pace());
    tabs.update((tab) => tab.open(c)).update(c, d);
  }

  function key(k) {
    if (k === 'm') cinder.feedAll(S());
    if (k === 'b') tryBurn();
  }

  return { el, update, key };
}
