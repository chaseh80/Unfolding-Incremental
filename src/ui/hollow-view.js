// Everything you see while looking at Hollow.
import { h, setText, setGlow, setShown, setClass, setDisabled, confirmBox } from './dom.js';
import { chambersBand, geodesBand, pieces } from './art/bands.js';
import { glyph } from './art/glyphs.js';
import { format, formatInt, formatMult, formatTime } from '../core/num.js';
import { upgradeGrid, subTabs, pointList, resetBox, breakdown, shineStat, real, speedLabel } from './parts.js';
import { dec, mainBar } from './scene.js';
import { cave } from './art/hollow.js';
import * as hollow from '../worlds/hollow.js';
import { paceMult } from '../worlds/links.js';
import { lockTab } from './lock-boards.js';

const amount = (x) => format(x, 1);
const whole = (x) => formatInt(x);

export function buildHollow(game) {
  const S = () => game.state;
  const pace = () => paceMult(game.state, 'hollow');
  const H = () => game.state.hollow;

  function tryCollapse() {
    const c = H();
    const d = hollow.calc(S());
    if (!d.canCollapse || d.geodeGain.lt(1)) return;
    if (c.collapses === 0) {
      confirmBox({
        title: 'Collapse?',
        body: `Resets crystal, facets and the lattice. You get ${whole(d.geodeGain)} geodes.`,
        yes: 'Collapse',
        onYes: () => hollow.collapse(S()),
      });
      return;
    }
    hollow.collapse(S());
  }

  function tryDissolve() {
    if (H().order.length === 0) return;
    confirmBox({
      title: 'Dissolve the lattice?',
      body: S().eclipse.up.h_keep ? 'Refunds all facets.' : 'Refunds all facets. Crystal resets to 0.',
      yes: 'Dissolve',
      onYes: () => hollow.dissolve(S()),
    });
  }

  // --- Strip -------------------------------------------------------------

  const crystalAmount = h('b');
  const rate = h('b');
  const facetStat = h('b');
  const speedText = h('div', { class: 'ho-speed' });
  const strip = h('header', { class: 'ho-strip' },
    h('div', { class: 'ho-stat' }, crystalAmount, h('span', {}, 'crystal')),
    h('div', { class: 'ho-stat' }, rate, h('span', {}, 'crystal per second')),
    h('div', { class: 'ho-stat' }, facetStat, h('span', {}, 'facets')),
    speedText);

  function updateStrip(c, d) {
    setText(crystalAmount, amount(c.crystal));
    setText(rate, c.open ? amount(real(d.rate, pace())) : '0');
    setText(facetStat, c.open ? `${d.unspent} / ${d.facets}` : '-');
    setShown(speedText, pace() > 1);
    setText(speedText, speedLabel(pace()));
  }

  // --- The cave ----------------------------------------------------------
  // Faceted rock, a ceiling of stalactites, crystal clusters that grow as the
  // crystal does, geodes on the floor, and a shaft down the right with a notch
  // for each chamber. Drawn once; after that only sizes and counts move.

  const CH = hollow.CHAMBERS;
  const short = (n) => {
    if (n < 1e4) return n.toLocaleString('en-US');
    const e = Math.floor(Math.log10(n));
    return `${+(n / 10 ** e).toFixed(1)}e${e}`;
  };
  // The drawing is in art/hollow.js.
  const art = cave(CH, short);
  const scene = art.el;

  function updateScene(c, d) {
    const n = hollow.chamberCap(S());
    let pos = 0;
    if (c.open && c.crystal.gt(1)) {
      if (d.chambers >= n) pos = 1;
      else {
        const from = d.chambers > 0 ? Math.log10(CH[d.chambers - 1].crystal) : 0;
        const next = Math.log10(CH[d.chambers].crystal);
        pos = (d.chambers + Math.min(1, Math.max(0, (dec(c.crystal) - from) / (next - from)))) / n;
      }
    }
    art.update(c, d, pos, n);
  }

  // The main control: break through, then the facet you can buy. Once facets
  // are bought for you it becomes the collapse.
  const main = mainBar('ho', () => {
    const c = H();
    if (!c.open) hollow.breakThrough(S());
    else if (!c.geodeUp.miner) hollow.buyFacet(S(), false);
    else tryCollapse();
  }, 'M');
  scene.append(main.el);

  function updateMain(c, d) {
    if (!c.open) { main.set({ label: 'Break through', hotkey: false }); return; }
    if (!c.geodeUp.miner) {
      const cost = hollow.facetCost(c);
      main.set({ label: `Buy a facet for ${amount(cost)} crystal`, enabled: c.crystal.gte(cost), hotkey: true });
      return;
    }
    const ready = d.canCollapse && d.geodeGain.gte(1);
    main.set({ shown: !!c.seen.collapse, label: ready ? `Collapse for ${whole(d.geodeGain)} geodes` : 'Collapse', enabled: ready, hotkey: false });
  }

  // --- Cave --------------------------------------------------------------

  const facetText = h('p', { class: 'desc' });
  const facetMax = h('button', { class: 'act', onclick: () => hollow.buyFacet(S(), true) }, 'Buy as many as you can');
  const facetAuto = h('span', { class: 'auto' }, 'Automatic');
  const facetBox = h('div', { class: 'box' }, h('h3', {}, 'Facets'), facetText,
    h('div', { class: 'row', style: 'margin-top: 8px' }, facetMax, facetAuto));

  const cards = {};
  const makeCard = (n) => {
    const state = h('span', { class: 'cost' });
    const value = h('span', { class: 'need' });
    const el = h('button', { class: 'upgrade node', onclick: () => hollow.buyNode(S(), n.id) },
      glyph('hollow', n.id), h('span', { class: 'name' }, n.name), h('span', { class: 'text' }, n.text), value, state);
    cards[n.id] = { n, el, state, value };
    return el;
  };
  const rowOf = (r, link = false) => h('div', { class: 'lattice-row' + (link ? ' link' : '') }, hollow.NODES.filter((n) => n.row === r).map(makeCard));
  const row1 = rowOf(1, true);
  const row2 = rowOf(2, true);
  const bridges = h('div', { class: 'lattice-row bridges link' }, hollow.NODES.filter((n) => n.bridge).map(makeCard));
  const row3 = rowOf(3, true);
  const row4 = rowOf(4, true);
  const row5 = rowOf(5);
  const core = h('div', { class: 'lattice-row core' }, hollow.NODES.filter((n) => n.core).map(makeCard));
  const dissolveNote = h('p', { class: 'note' });
  const dissolveBtn = h('button', { class: 'act', onclick: tryDissolve }, 'Dissolve');
  const latticeBox = h('div', { class: 'box' }, h('h3', {}, 'Lattice'),
    row1, row2, bridges, row3, row4, row5, core,
    h('div', { class: 'row' }, dissolveBtn),
    dissolveNote);

  function updateLattice(c, d) {
    setText(dissolveNote, S().eclipse.up.h_keep ? 'Refunds all facets.' : 'Refunds all facets. Crystal resets to 0.');
    setShown(row2, !!c.seen.row2);
    setShown(bridges, !!c.seen.bridges);
    setShown(row3, !!c.seen.row3);
    setShown(row4, !!c.seen.row4);
    setShown(row5, !!c.seen.row5);
    setShown(core, !!c.seen.core);
    for (const id of Object.keys(cards)) {
      const k = cards[id];
      const st = hollow.nodeState(S(), id);
      setClass(k.el, 'owned', !!st.owned);
      setClass(k.el, 'can', !!st.ok);
      setClass(k.el, 'cant', !st.owned && !st.ok);
      const cost = hollow.nodeCost(c, id);
      const price = cost === 0 ? 'Free' : `${cost} facet${cost === 1 ? '' : 's'}`;
      setText(k.state, st.owned ? 'Grown' : (st.blocked ? 'Unavailable' : price));
      const worth = d.worth[id] !== undefined ? d.worth[id] : d.light[id];
      setShown(k.value, !!st.owned && worth !== undefined);
      if (st.owned && worth !== undefined) setText(k.value, formatMult(worth));
    }
    setDisabled(dissolveBtn, c.order.length === 0);
  }

  const caveCollapse = resetBox({ title: 'Collapse', accent: 'geode-accent', onClick: tryCollapse, hotkey: 'B' });
  const geodeCollapse = resetBox({ title: 'Collapse', accent: 'geode-accent', onClick: tryCollapse, hotkey: 'B' });

  function updateCollapse(box, c, d) {
    const ready = d.canCollapse && d.geodeGain.gte(1);
    const hall = hollow.CHAMBERS.find((p) => p.id === 'hall');
    let text;
    if (d.chambers <= hollow.CHAMBERS.indexOf(hall)) text = [`Needs ${hall.name} (${whole(hall.crystal)} crystal).`];
    else if (ready) text = ['Resets crystal, facets and the lattice.', `Crystal grown this collapse: ${amount(c.grown)}.`];
    else text = [`Crystal grown this collapse: ${amount(c.grown)} of ${whole(hollow.BAL.geodeNeedsCrystal)} needed.`];
    if (c.seen.collapse) text[2] = `Pressure building for ${formatTime(c.collapseTime)}. [Multiplies geode gain by ${format(d.pressure, 2)}.]`;
    box.set({ shown: !!c.seen.collapse, text, label: ready ? `Collapse for ${whole(d.geodeGain)} geodes` : 'Collapse', ready });
  }

  const sources = breakdown('Crystal sources', ['Lattice', 'Facets', 'Geodes', 'Chambers', 'Other'], 'Crystal per second');
  const shine = shineStat('ho', game);
  strip.insertBefore(shine.el, speedText);

  const cavePanel = h('div', { class: 'panel crystal-accent' }, scene,
    facetBox, latticeBox, caveCollapse.el, sources.el);

  function updateCave(c, d) {
    updateScene(c, d);
    updateMain(c, d);
    setShown(facetBox, c.open);
    setShown(latticeBox, c.open && d.facets > 0);
    if (c.open) {
      setText(facetText, `${d.unspent} unspent of ${d.facets}. Each facet doubles crystal.`);
      const auto = !!c.geodeUp.miner;
      setShown(facetMax, !auto);
      setShown(facetAuto, auto);
      if (!auto) setDisabled(facetMax, c.crystal.lt(hollow.facetCost(c)));
      if (d.facets > 0) updateLattice(c, d);
    }
    updateCollapse(caveCollapse, c, d);
    sources.set(c.open, [
      d.lattice.gt(1.001) || d.lattice.lt(0.999) ? formatMult(d.lattice) : null,
      d.facets > 0 ? formatMult(d.facetMult) : null,
      d.geodeBed.gt(1) ? formatMult(d.geodeBed) : null,
      d.chamberMult > 1 ? formatMult(d.chamberMult) : null,
      d.other.gt(1.001) ? formatMult(d.other) : null,
    ], amount(real(d.rate, pace())));
  }

  // --- Chambers ----------------------------------------------------------

  const chambers = pointList(hollow.CHAMBERS, (p) => `${whole(p.crystal)} crystal`, 'hollow');
  const way = chambersBand(CH.length);
  const chambersPanel = h('div', { class: 'panel' }, way.el,
    h('p', { class: 'desc' }, 'Reached when you hold that much crystal. Lasts until collapse.'),
    chambers.el);

  // --- Geodes ------------------------------------------------------------

  const geodeAmount = h('span');
  const geodeText = h('p', { class: 'desc' });
  const fallText = h('p', { class: 'desc' });
  const geodeGrid = upgradeGrid(hollow.GEODE_UPGRADES, {
    owned: (id) => !!H().geodeUp[id],
    have: () => H().geodes,
    buy: (id) => hollow.buyGeodeUpgrade(S(), id),
    unit: 'geodes',
    seen: () => H().seen,
    shownKey: 'geodeCards',
    art: 'hollow',
    note: (u) => hollow.needText(u),
    blocked: (u) => !hollow.needMet(S(), u),
  });
  const ledge = geodesBand();
  const geodePanel = h('div', { class: 'panel geode-accent' }, ledge.el,
    h('div', { class: 'figure' }, geodeAmount, h('small', {}, 'geodes')),
    geodeText, fallText, geodeCollapse.el, geodeGrid.el);

  function updateGeodes(c, d) {
    ledge.set(pieces(c.totalGeodes, 1.5));
    setText(geodeAmount, whole(c.geodes));
    setGlow(geodeText, `Found ${whole(c.totalGeodes)} geodes${c.folds > 0 ? ' this fold' : ''}. [Multiplies crystal by ${format(d.geodeBed, 2)}.]`);
    const falling = !!S().atlas.nodes.h_geode;
    setShown(fallText, falling);
    if (falling) setText(fallText, `Gaining ${format(d.geodeGain.mul(hollow.BAL.passiveGeodePerSecond * pace()), 1)} geodes per second.`);
    updateCollapse(geodeCollapse, c, d);
    geodeGrid.update();
  }

  // --- Sub-tabs ----------------------------------------------------------

  const lock = lockTab(game, 'hollow');
  const tabs = subTabs([
    { id: 'cave', label: 'Cave', panel: cavePanel, update: updateCave, open: () => true },
    { id: 'chambers', label: 'Chambers', panel: chambersPanel, update: (c, d) => { way.set(d.chambers); chambers.update(c.bestChambers, d.chambers, hollow.chamberCap(S())); }, open: (c) => c.bestChambers >= 1 },
    { id: 'geodes', label: 'Geodes', panel: geodePanel, update: updateGeodes, open: (c) => !!c.seen.collapse },
    lock,
  ], {
    current: () => S().ui.hollowTab,
    choose: (id) => { S().ui.hollowTab = id; },
    visited: () => H().seen,
  });
  const el = h('section', { class: 'ho', 'data-world': 'hollow' }, strip, tabs.nav, tabs.panels);

  function update() {
    const c = H();
    const d = hollow.calc(S());
    updateStrip(c, d);
    shine.set(d.shine, c.pending, pace());
    tabs.update((tab) => tab.open(c)).update(c, d);
  }

  function key(k) {
    if (k === 'm') hollow.buyFacet(S(), true);
    if (k === 'b') tryCollapse();
  }

  return { el, update, key };
}
