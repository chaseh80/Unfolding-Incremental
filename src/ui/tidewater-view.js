// Everything you see while looking at Tidewater.
import { h, setText, setGlow, setShown, confirmBox } from './dom.js';
import { linesBand, driftBand, pieces } from './art/bands.js';
import { Decimal, format, formatInt, formatMult } from '../core/num.js';
import { upgradeGrid, feedRow, subTabs, pointList, resetBox, breakdown, shineStat, dial, real, speedLabel } from './parts.js';
import { mainBar } from './scene.js';
import { shore } from './art/tidewater.js';
import { kelpBed } from './pictures.js';
import * as tw from '../worlds/tidewater.js';
import { paceMult } from '../worlds/links.js';
import { lockTab } from './lock-boards.js';

const amount = (x) => format(x, 1);
const whole = (x) => formatInt(x);
const secs = (x) => (x < 10 ? x.toFixed(1) : Math.round(x).toString()) + 's';
const LINES = tw.STRANDLINES;

export function buildTidewater(game) {
  const S = () => game.state;
  const pace = () => paceMult(game.state, 'tidewater');
  const T = () => game.state.tidewater;

  /** What a storm resets, which upgrades change. */
  const stormResets = () => (S().eclipse.up.t_kelp ? 'salt, channels, salt pans, pools and moon'
    : S().tidewater.driftUp.holdfast ? 'salt, channels, salt pans, pools, moon and two thirds of the kelp'
      : 'salt, channels, salt pans, pools, moon and kelp');

  function tryStorm() {
    const t = T();
    const d = tw.calc(S());
    if (!d.canStorm || d.driftGain.lt(1)) return;
    if (t.storms === 0) {
      confirmBox({
        title: 'Storm?',
        body: `Resets ${stormResets()}. You get ${whole(d.driftGain)} driftwood.`,
        yes: 'Storm',
        onYes: () => tw.storm(S()),
      });
      return;
    }
    tw.storm(S());
  }

  // --- Strip -------------------------------------------------------------

  const saltAmount = h('b');
  const rate = h('b');
  const tideLine = h('b');
  const speedText = h('div', { class: 'tw-speed' });
  const strip = h('header', { class: 'tw-strip' },
    h('div', { class: 'tw-stat' }, saltAmount, h('span', {}, 'salt')),
    h('div', { class: 'tw-stat' }, rate, h('span', {}, 'salt per second')),
    h('div', { class: 'tw-stat' }, tideLine, h('span', {}, 'tide')),
    speedText);

  function updateStrip(t, d) {
    setText(saltAmount, amount(t.salt));
    setText(rate, t.open ? amount(real(d.income, pace())) : '0');
    if (!t.open) setText(tideLine, '-');
    else if (pace() / t.period > 0.6) setText(tideLine, `${format(pace() / t.period, 1)} a second`);
    else setText(tideLine, t.phase < d.high ? `In ${secs(d.high - t.phase)}` : `Out ${secs(t.period - t.phase)}`);
    setShown(speedText, pace() > 1);
    setText(speedText, speedLabel(pace()));
  }

  // --- The shore ---------------------------------------------------------
  // A cross-section: sea on the left, a beach climbing to a flat shelf of rock
  // pools on the right, a peg on the slope for each strandline. The water
  // rises and falls with the tide; pools fill with brine; salt banks up at the
  // far end. Drawn once; after that only heights, counts and classes move.

  const short = (n) => {
    if (n < 1e4) return n.toLocaleString('en-US');
    const e = Math.floor(Math.log10(n));
    return `${+(n / 10 ** e).toFixed(1)}e${e}`;
  };
  // The drawing is in art/tidewater.js.
  const art = shore(LINES, short);
  const scene = art.el;

  function updateScene(t, d) {
    // Water: in at high water, out at low water. A tide that cycles faster than
    // the eye can follow stays at half water and just keeps moving.
    const fast = t.open && pace() / t.period > 0.6;
    art.update(t, d, {
      level: !t.open ? 0 : fast ? 0.5 : (t.phase < d.high ? 1 : 0),
      fill: !t.open ? 0 : fast ? 0.5 : Math.min(1, t.brine.div(d.pool).toNumber()),
      max: tw.lineCap(S()),
      plots: tw.reefPlots(S()),
    });
  }

  // The world's main control sits in the scene.
  const main = mainBar('tw', () => { if (!T().open) tw.openSluice(S()); else tryStorm(); });
  scene.append(main.el);

  function updateMain(t, d) {
    if (!t.open) { main.set({ label: 'Open the sluice', hotkey: false }); return; }
    const ready = d.canStorm && d.driftGain.gte(1);
    main.set({ shown: !!t.seen.storm, label: ready ? `Storm for ${whole(d.driftGain)} driftwood` : 'Storm', enabled: ready });
  }

  // --- Shore -------------------------------------------------------------

  const tideText = h('p', { class: 'desc' });
  const tideHint = h('p', { class: 'note hint' });
  const gate = dial({ min: 10, max: 90, onInput: (v) => tw.setGate(S(), v / 100) });
  const period = dial({ min: tw.BAL.minPeriod, max: tw.BAL.maxPeriod, onInput: (v) => tw.setPeriod(S(), v) });
  const lastTide = h('p', { class: 'desc' });
  const tideBox = h('div', { class: 'box' },
    h('h3', {}, 'Tide settings'),
    tideText, tideHint, gate.el, period.el,
    h('p', { class: 'note' }, 'Changes apply at the next tide.'),
    lastTide);

  function updateTide(t, d) {
    const pct = (x) => (x >= 1 ? '100%' : Math.round(x * 100) + '%');
    const fillFrac = d.fill.mul(d.high).div(d.pool).toNumber();
    const dryFrac = d.dry.mul(d.low).div(d.pool).toNumber();
    setText(tideText, `High water: ${secs(d.high)}, fills ${pct(fillFrac)} of the pools. Low water: ${secs(d.low)}, dries ${pct(dryFrac)}. A tide leaves salt for the smaller of the two.`);
    const filled = Math.min(1, fillFrac);
    let hint;
    if (dryFrac < filled * 0.93) hint = 'Drying is the limit.';
    else if (fillFrac >= 1 && dryFrac >= 1) hint = 'Pools are the limit.';
    else if (filled < dryFrac * 0.93) hint = 'Filling is the limit.';
    else hint = 'Filling and drying match.';
    setText(tideHint, hint);

    const auto = !!t.driftUp.tables;
    const g = Math.round(t.nextGate * 100);
    gate.set({ value: g, disabled: auto, text: `High water: ${g}% of each tide${auto ? ' (set by tide tables)' : ''}.` });
    const p = Math.round(t.nextPeriod);
    period.set({ value: p, text: `Tide length: ${p} seconds.` });
    setText(lastTide, t.tides > 0 ? `Last tide: ${amount(t.lastTide)} salt. Best this calm: ${amount(t.bestTide)}.` : '');
  }

  const rows = {};
  for (const id of ['channel', 'pan', 'pool', 'moon']) {
    rows[id] = feedRow({
      name: tw.FEED_NAMES[id],
      onBuy: () => tw.buyFeed(S(), id, false),
      onMax: () => tw.buyFeed(S(), id, true),
    });
  }
  const buyAll = h('div', { class: 'row' },
    h('button', { class: 'act', onclick: () => tw.feedAll(S()) }, 'Buy all'), h('kbd', {}, 'M'));

  const kelpText = h('p', { class: 'desc' });
  const bed = kelpBed();
  const kelpBox = h('div', { class: 'box' }, h('h3', {}, 'Kelp'), bed.el, kelpText);

  // The reef, from the expansion. Planting is always done by hand.
  const plots = [];
  for (let i = 0; i < tw.REEF_PLOTS; i++) {
    const select = h('select', { onchange: () => tw.plantCoral(S(), i, select.value) },
      h('option', { value: '' }, 'Empty'), tw.CORALS.map((c) => h('option', { value: c.id }, c.name)));
    const worth = h('div', { class: 'worth' });
    plots.push({ select, worth, el: h('div', { class: 'tw-tile' }, h('div', { class: 'at' }, `Plot ${i + 1}`), select, worth) });
  }
  const reefBox = h('div', { class: 'box' }, h('h3', {}, 'Reef'),
    h('p', { class: 'desc' }, 'Coral grows by 1 every tide. Replanting a plot resets it.'),
    tw.CORALS.map((c) => h('p', { class: 'desc' }, `${c.name}: ${c.text}`)),
    h('div', { class: 'tw-tiles' }, plots.map((p) => p.el)));

  function updateReef(t) {
    const open = tw.reefPlots(S());
    setShown(reefBox, open > 0);
    plots.forEach((p, i) => {
      setShown(p.el, i < open);
      if (i >= open) return;
      if (document.activeElement !== p.select && p.select.value !== t.reef[i]) p.select.value = t.reef[i];
      setText(p.worth, t.reef[i] ? `Grown ${t.reefAge[i]} tides. ${formatMult(tw.coralWorth(t.reefAge[i]))}` : '');
    });
  }

  const driftStorm = resetBox({ title: 'Storm', accent: 'drift-accent', onClick: tryStorm, hotkey: 'B' });

  function updateStorm(box, t, d) {
    const ready = d.canStorm && d.driftGain.gte(1);
    const line = LINES.find((p) => p.id === 'storm');
    let text;
    if (ready) text = [`Resets ${stormResets()}.`, `Salt made this calm: ${amount(t.calmSalt)}.`];
    else if (d.lines <= LINES.indexOf(line)) text = [`Pass ${line.name} this calm to storm (${whole(line.salt)} salt in one tide).`];
    else text = ['Not enough salt made this calm.'];
    box.set({ shown: !!t.seen.storm, text, label: ready ? `Storm for ${whole(d.driftGain)} driftwood` : 'Storm', ready });
  }

  const worth = breakdown('Salt per brine', ['Kelp', 'Driftwood', 'Strandlines', 'Other'], 'Salt per brine');
  const shine = shineStat('tw', game);
  strip.insertBefore(shine.el, speedText);

  const feedBox = h('div', { class: 'box tw-feeds' }, h('h3', {}, 'Shore'), Object.values(rows).map((r) => r.el), buyAll);
  const shorePanel = h('div', { class: 'panel tide-accent' }, scene,
    h('div', { class: 'tw-layout' },
      h('div', { class: 'tw-col' }, tideBox, kelpBox, reefBox),
      h('div', { class: 'tw-col' }, feedBox, worth.el)));

  function updateShore(t, d) {
    updateReef(t);
    updateScene(t, d);
    updateMain(t, d);
    setShown(feedBox, t.open);
    setShown(tideBox, t.open);
    if (t.open) updateTide(t, d);

    const text = {
      channel: `+${amount(d.fill.div(1 + t.feeds.channel * tw.BAL.channelFill).mul(tw.BAL.channelFill))} brine per second each while the tide is in. Total ${amount(d.fill)}.`,
      pan: `Dries ${amount(d.dry.div(1 + t.feeds.pan * tw.BAL.panDry).mul(tw.BAL.panDry))} brine per second each while the tide is out. Total ${amount(d.dry)}.`,
      pool: `×2 capacity each. Holds ${amount(d.pool)} brine.`,
      moon: `×${d.moonStep} filling and drying each.`,
    };
    let anyManual = false;
    for (const id of Object.keys(rows)) {
      const shown = t.open && tw.feedUnlocked(t, id);
      const free = tw.feedIsFree(t, id);
      const cost = tw.feedCost(t, id);
      if (shown && !free) anyManual = true;
      rows[id].set({ shown, count: String(t.feeds[id]), text: text[id], free, cost: `${amount(cost)} salt`, affordable: t.salt.gte(cost) });
    }
    setShown(buyAll, t.open && anyManual);

    setShown(kelpBox, t.open && !!t.seen.kelp);
    if (t.seen.kelp) bed.set(Math.log10(t.kelp + 1) / 5);
    if (t.seen.kelp) setGlow(kelpText, `${t.kelp.toLocaleString('en-US')} tides of growth. [Multiplies salt by ${format(d.kelp, 2)}.]`);

    const known = new Decimal(d.kelp).mul(d.driftBed).mul(d.lineMult);
    const other = d.strength.div(known);
    worth.set(t.open && d.strength.gt(1.001), [
      t.seen.kelp ? formatMult(d.kelp) : null,
      d.driftBed.gt(1) ? formatMult(d.driftBed) : null,
      d.lineMult > 1 ? formatMult(d.lineMult) : null,
      other.gt(1.001) ? formatMult(other) : null,
    ], format(d.strength, 2));
  }

  // --- Strandlines -------------------------------------------------------

  const lines = pointList(LINES, (p) => `${whole(p.salt)} salt`, 'tidewater');
  const beach = linesBand(LINES.length);
  const linesPanel = h('div', { class: 'panel' }, beach.el,
    h('p', { class: 'desc' }, 'Passed when a single tide leaves that much salt. Lasts until you storm.'),
    lines.el);

  // --- Driftwood ---------------------------------------------------------

  const driftAmount = h('span');
  const driftText = h('p', { class: 'desc' });
  const washText = h('p', { class: 'desc' });
  const driftGrid = upgradeGrid(tw.DRIFT_UPGRADES, {
    owned: (id) => !!T().driftUp[id],
    have: () => T().driftwood,
    buy: (id) => tw.buyDriftUpgrade(S(), id),
    unit: 'driftwood',
    seen: () => T().seen,
    shownKey: 'driftCards',
    art: 'tidewater',
  });
  const washed = driftBand();
  const driftPanel = h('div', { class: 'panel drift-accent' }, washed.el,
    h('div', { class: 'figure' }, driftAmount, h('small', {}, 'driftwood')),
    driftText, washText, driftStorm.el, driftGrid.el);

  function updateDrift(t, d) {
    washed.set(pieces(t.totalDriftwood, 1.2));
    setText(driftAmount, whole(t.driftwood));
    setGlow(driftText, `Washed up ${whole(t.totalDriftwood)} driftwood${t.folds > 0 ? ' this fold' : ''}. [Multiplies salt by ${format(d.driftBed, 2)}.]`);
    const washing = !!S().atlas.nodes.t_storm;
    setShown(washText, washing);
    if (washing) setText(washText, `Gaining ${format(d.driftGain.mul(tw.BAL.passiveDriftPerSecond * pace()), 1)} driftwood per second.`);
    updateStorm(driftStorm, t, d);
    driftGrid.update();
  }

  // --- Sub-tabs ----------------------------------------------------------

  const lock = lockTab(game, 'tidewater');
  const tabs = subTabs([
    { id: 'shore', label: 'Shore', panel: shorePanel, update: updateShore, open: () => true },
    { id: 'lines', label: 'Strandlines', panel: linesPanel, update: (t, d) => { beach.set(d.lines); lines.update(t.bestLines, d.lines, tw.lineCap(S())); }, open: (t) => t.bestLines >= 1 },
    { id: 'drift', label: 'Driftwood', panel: driftPanel, update: updateDrift, open: (t) => !!t.seen.storm },
    lock,
  ], {
    current: () => S().ui.tidewaterTab,
    choose: (id) => { S().ui.tidewaterTab = id; },
    visited: () => T().seen,
  });
  const el = h('section', { class: 'tw', 'data-world': 'tidewater' }, strip, tabs.nav, tabs.panels);

  function update() {
    const t = T();
    const d = tw.calc(S());
    updateStrip(t, d);
    shine.set(d.shine, t.pending, pace());
    tabs.update((tab) => tab.open(t)).update(t, d);
  }

  function key(k) {
    if (k === 'm') tw.feedAll(S());
    if (k === 'b') tryStorm();
  }

  return { el, update, key };
}
