// Starts the game in the browser: loads the save, runs the clock, draws the
// current tab, and saves again.
import { newState, loadState, tick, catchUp, goNova } from '../game.js';
import { drain } from '../core/events.js';
import { serialize, fromExportString } from '../core/save.js';
import { formatTime } from '../core/num.js';
import { h, setClass, setShown, toast, textBox } from './dom.js';
import { addNote } from '../splits.js';
import { buildCinder } from './cinder-view.js';
import { buildTidewater } from './tidewater-view.js';
import { buildGrove } from './grove-view.js';
import { buildClockwork } from './clockwork-view.js';
import { buildHollow } from './hollow-view.js';
import { buildStormfront } from './stormfront-view.js';
import { buildAtlas } from './atlas-view.js';
import { buildEclipse } from './eclipse-view.js';
import { unlocked as eclipseUnlocked, shining, WORLDS } from '../eclipse.js';
import { buildObservatory } from './observatory-view.js';
import { unlocked as observatoryUnlocked } from '../observatory.js';
import { buildOptions } from './options-view.js';
import { buildNova } from './nova-view.js';
import { WORLD_NAME } from './lock.js';
import { ready as novaReady } from '../nova.js';
import { REDUCED } from './scene.js';

const SAVE_KEY = 'manifold.save';
const AWAY_THRESHOLD = 10; // seconds of absence before it counts as being away

// ?speed=20 runs the clock faster. It exists for testing and isn't linked anywhere.
const speed = Math.max(1, Number(new URLSearchParams(location.search).get('speed')) || 1);

const game = {
  state: null,
  save() {
    if (game.dev) return true; // a test save must never replace the real one
    try {
      game.state.lastSeen = Date.now();
      localStorage.setItem(SAVE_KEY, serialize(game.state));
      return true;
    } catch {
      return false;
    }
  },
  load(raw) {
    game.state = loadState(raw);
    game.state.lastSeen = Date.now();
    drain();
    game.save();
  },
  reset() {
    game.state = newState();
    drain();
    game.save();
  },
  nova() {
    if (!goNova(game.state)) return;
    game.save();
    render();
  },
};

function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function showEvents() {
  for (const e of drain()) {
    if (e.type === 'ignition') toast(e.name, e.text);
    if (e.type === 'end') toast('Cinder is shining', 'Fold it in the Atlas.');
    if (e.type === 'strandline') toast(e.name, e.text);
    if (e.type === 'stand') toast(e.name, e.text);
    if (e.type === 'chime') toast(e.name, e.text);
    if (e.type === 'chamber') toast(e.name, e.text);
    if (e.type === 'peal') toast(e.name, e.text);
    if (e.type === 'eclipse') toast('Eclipse', `+${e.gain.toString()} corona.`);
    if (e.type === 'star') toast(e.sky, `Star ${e.n} charted.`);
    if (e.type === 'lock') toast(`${WORLD_NAME[e.world]}'s lock is beaten`, `${e.world === 'cinder' ? 'Cinder starts over and now' : `${WORLD_NAME[e.world]} now`} plays itself. Set how on the Nova page.`);
    if (e.type === 'nova') whiteOut();
  }
}

// A Nova turns the whole page white for a moment.
function whiteOut() {
  if (REDUCED) return;
  const el = h('div', { class: 'nova-flash' });
  document.body.append(el);
  setTimeout(() => el.remove(), 3400);
}

function comeBack(seconds) {
  catchUp(game.state, seconds);
  drain();
  toast(`Away for ${formatTime(seconds)}.`);
}

// --- Boot ------------------------------------------------------------------

// ?devsave=sim/out/save.txt loads a save written by sim/snapshot.js instead of
// the stored one. Like ?speed, it exists for testing.
let saved = readSave();
const devSave = new URLSearchParams(location.search).get('devsave');
if (devSave) {
  try {
    saved = fromExportString(await (await fetch(devSave)).text());
    saved.lastSeen = Date.now();
    game.dev = true;
  } catch {
    // Fall back to the stored save.
  }
}
game.state = saved ? loadState(saved) : newState();
if (saved) {
  const away = (Date.now() - game.state.lastSeen) / 1000;
  if (away > AWAY_THRESHOLD && game.state.options.offline) comeBack(away);
}
game.state.lastSeen = Date.now();

const views = [
  { id: 'cinder', label: 'Cinder', view: buildCinder(game), open: () => true },
  { id: 'tidewater', label: 'Tidewater', view: buildTidewater(game), open: (s) => !!s.atlas.nodes.tidewater },
  { id: 'grove', label: 'Grove', view: buildGrove(game), open: (s) => !!s.atlas.nodes.grove },
  { id: 'clockwork', label: 'Clockwork', view: buildClockwork(game), open: (s) => !!s.atlas.nodes.clockwork },
  { id: 'hollow', label: 'Hollow', view: buildHollow(game), open: (s) => !!s.atlas.nodes.hollow },
  { id: 'stormfront', label: 'Stormfront', view: buildStormfront(game), open: (s) => !!s.atlas.nodes.stormfront },
  { id: 'atlas', label: 'Atlas', view: buildAtlas(game), open: (s) => s.atlas.seen },
  { id: 'eclipse', label: 'Eclipse', view: buildEclipse(game), open: (s) => eclipseUnlocked(s) },
  { id: 'observatory', label: 'Observatory', view: buildObservatory(game), open: (s) => observatoryUnlocked(s) || s.nova.count > 0 },
  { id: 'nova', label: 'Nova', view: buildNova(game), open: (s) => novaReady(s) || s.nova.count > 0 },
  { id: 'options', label: 'Options', view: buildOptions(game), open: () => true },
];
for (const v of views) {
  v.btn = h('button', { 'data-world': v.id, onclick: () => { game.state.ui.tab = v.id; game.state.ui.visited[v.id] = true; render(); } }, v.label);
}

document.getElementById('app').append(
  h('header', { class: 'top' },
    h('h1', {}, 'Manifold'),
    h('nav', { class: 'tabs' }, views.map((v) => v.btn)),
    h('span', { class: 'version' }, 'v0.27')),
  ...views.map((v) => v.view.el));

function currentView() {
  return views.find((v) => v.id === game.state.ui.tab && v.open(game.state)) || views[0];
}

// Which worlds are shining, for the stars on the tabs. Checked twice a second,
// not every frame, since it works out every world.
let shineCheck = 0;
function markShining(s) {
  const now = performance.now();
  if (now - shineCheck < 500) return;
  shineCheck = now;
  const lit = shining(s);
  WORLDS.forEach((w, i) => {
    const v = views.find((x) => x.id === w.id);
    if (v) setClass(v.btn, 'shine', lit[i] && v.open(s));
  });
}

function render() {
  const s = game.state;
  const current = currentView();
  markShining(s);
  for (const v of views) {
    const open = v.open(s);
    setShown(v.btn, open);
    setClass(v.btn, 'on', v === current);
    setClass(v.btn, 'fresh', open && v !== current && v.id !== 'cinder' && v.id !== 'options' && !s.ui.visited[v.id]);
    setShown(v.view.el, v === current);
  }
  current.view.update();
}

let last = performance.now();
function frame() {
  const now = performance.now();
  const dt = ((now - last) / 1000) * speed;
  last = now;
  if (dt > AWAY_THRESHOLD * speed) {
    // The tab was asleep or the computer was. Treat it like time away.
    if (game.state.options.offline) comeBack(dt);
  } else {
    tick(game.state, dt);
  }
  game.state.lastSeen = Date.now();
  showEvents();
  render();
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (document.querySelector('.modal-back')) return;
  if (e.key.toLowerCase() === 'n') { e.preventDefault(); openNote(); return; }
  currentView().view.key(e.key.toLowerCase());
});

/** N anywhere: a note for the splits, timed to now. */
game.note = openNote;
function openNote() {
  textBox({
    title: 'Note',
    body: `Saved with the splits at ${formatTime(game.state.playtime)} played.`,
    placeholder: 'What happened, what you thought.',
    onYes: (text) => { if (addNote(game.state, text)) toast('Note saved.'); },
  });
}

setInterval(frame, 50);
setInterval(() => game.save(), 10000);
window.addEventListener('beforeunload', () => game.save());
document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });
render();
