// What a Nova is worth: how long each run back to 30 stars takes, for a few
// fixed ways of spending stardust.
//
//   node sim/nova.js record [--afk]     plays from the very start to 30 stars and saves
//                                       it to sim/out/checkpoint-nova(-afk).json
//   node sim/nova.js [--afk]            from that save, every build plays the next run,
//                                       each in its own process, and a table is printed
//   node sim/nova.js play speed [--afk] one build, with its splits
//
// Options: --novas 2 (runs to play in a row), --stars 34 (leave each run later),
// --hours 100 (give up on a run after this long), --only speed,none (some builds).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serialize } from '../src/core/save.js';
import { loadState, goNova } from '../src/game.js';
import { formatTime } from '../src/core/num.js';
import * as nova from '../src/nova.js';
import { totalStars } from '../src/observatory.js';
import { asText } from '../src/splits.js';
import { simulate } from './bot.js';

const args = process.argv.slice(2);
const flag = (name) => args.includes('--' + name);
const opt = (name, other) => (args.includes('--' + name) ? args[args.indexOf('--' + name) + 1] : other);
const afk = flag('afk');
const every = afk ? 1800 : 3;
const HERE = fileURLToPath(import.meta.url);
const FILE = new URL(afk ? './out/checkpoint-nova-afk.json' : './out/checkpoint-nova.json', import.meta.url);

// Each build is a shopping list. Things are bought in order; when one can't be
// afforded the rest wait for the next Nova. '+' marks a stardust upgrade.
// The last entry repeats for as long as there is stardust.
const run = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
const TRUNK = run('s', 3);
const FIRST = [...TRUNK, ...run('m', 3), 'first'];
const LEFT = [...TRUNK, ...run('l', 4)];
const RIGHT = [...TRUNK, ...run('r', 4)];
export const BUILDS = {
  none: [], // nothing bought: what the run costs without Nova's help
  left: [...LEFT, 'dawn', ...run('m', 3), 'first', '+remnant'],
  right: [...RIGHT, 'dusk', ...run('m', 3), 'first', '+remnant'],
  atlas: [...FIRST, ...run('a', 5), 'maps', ...run('u', 3), 'second', '+remnant'],
  scopes: [...FIRST, ...run('t', 5), 'memory', ...run('u', 3), 'second', '+nebula'],
  // Straight to a world's lock, then the arm's big star and the world's wheel.
  cinder: [...LEFT, 'cw1', 'lock_cinder', 'dawn', ...run('c', 9), 'banked', '+remnant'],
  storm: [...RIGHT, 'zw1', 'lock_stormfront', 'dusk', ...run('z', 9), 'rod', '+remnant'],
  // Every lock, as fast as the stardust allows.
  locks: [...RIGHT, 'zw1', 'lock_stormfront', 'dusk', ...run('ow', 2), 'lock_hollow', ...run('kw', 2), 'lock_clockwork', ...run('l', 4), 'cw1', 'lock_cinder', ...run('dw', 2), 'lock_tidewater', ...run('gw', 2), 'lock_grove', 'dawn', '+remnant'],
  dust: ['+nebula', '+remnant', '+clear', '+charge', '+nebula', '+remnant'],
  charge: ['+charge', '+remnant', '+nebula', '+remnant'],
};

function spend(state, build) {
  const list = BUILDS[build];
  const got = [];
  for (let i = 0; i < 200 && list.length; i++) {
    const want = i < list.length ? list[i] : list[list.length - 1];
    if (state.nova.nodes[want]) continue;
    if (!(want[0] === '+' ? nova.buyUp(state, want.slice(1)) : nova.take(state, want))) {
      if (i >= list.length - 1) break;
      if (want[0] === '+') continue; // dearer than what is left; a later one may not be
      break;
    }
    got.push(want);
  }
  return got;
}

/** Play on, a few hours at a time, until this many stars are charted. */
function playTo(from, stars, hours) {
  let r = from;
  const end = (from ? from.t : 0) + hours * 3600;
  const block = afk ? 0.5 : 0.25;
  while ((r ? r.t : 0) < end) {
    r = simulate({ every, hours: block, from: r });
    if (totalStars(r.state) >= stars) return { ...r, done: true };
  }
  return { ...r, done: false };
}

function record() {
  const r = playTo(null, nova.BAL.opensAt, 1000);
  mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
  writeFileSync(FILE, JSON.stringify({ t: r.t, ctx: r.ctx, state: JSON.parse(serialize(r.state)) }));
  console.log(asText(r.state, formatTime));
}

function play(build) {
  const saved = JSON.parse(readFileSync(FILE, 'utf8'));
  let r = { state: loadState(saved.state, 0), t: saved.t, ctx: saved.ctx };
  const rows = [];
  for (let k = 0; k < Number(opt('novas', 1)); k++) {
    const before = r.state.nova.count ? r.state.nova.time : r.state.playtime;
    const gain = nova.gain(r.state).toNumber();
    if (!goNova(r.state)) break;
    const got = spend(r.state, build);
    const started = r.t;
    const clock = performance.now();
    r = playTo({ state: r.state, t: r.t, ctx: { time: r.t } }, Number(opt('stars', nova.BAL.opensAt)), Number(opt('hours', afk ? 400 : 100)));
    rows.push({ build, run: r.state.nova.count + 1, gain, got, time: r.t - started, before, done: r.done, stars: totalStars(r.state), splits: r.state.splits.run, clock: (performance.now() - clock) / 1000 });
    if (!r.done) break;
  }
  if (flag('json')) console.log(JSON.stringify(rows));
  else {
    for (const row of rows) console.log(`Run ${row.run}: ${row.got.join(', ') || 'nothing bought'}. ${row.done ? formatTime(row.time) : `gave up at ${row.stars} stars`}, after a run of ${formatTime(row.before)}.`);
    console.log(asText(r.state, formatTime));
  }
}

async function compare() {
  const names = opt('only', Object.keys(BUILDS).join(',')).split(',');
  const pass = args.filter((a) => a !== '--json');
  const results = await Promise.all(names.map((name) => new Promise((done) => {
    const child = spawn(process.execPath, [HERE, 'play', name, '--json', ...pass]);
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('close', () => { try { done(JSON.parse(out)); } catch { console.error(name, err.slice(0, 500)); done([]); } });
  })));
  const at = (row, id) => (row.splits[id] === undefined ? '-' : formatTime(row.splits[id]));
  const line = (cells) => cells.map((c, i) => String(c).padEnd([8, 4, 9, 9, 9, 9, 9, 9, 9, 7][i] || 0)).join(' ');
  console.log(afk ? 'A player who looks in every half hour:' : 'A player acting every few seconds:');
  console.log(line(['build', 'run', 'Cinder', 'Stormf.', 'Eclipse', 'forge', 'star 1', '10', 'done', 'vs', 'bought']));
  for (const row of results.flat()) {
    console.log(line([row.build, row.run, at(row, 'shine_cinder'), at(row, 'shine_stormfront'), at(row, 'eclipse'), at(row, 'exp_cinder'), at(row, 'stars_1'), at(row, 'stars_10'),
      row.done ? formatTime(row.time) : `${row.stars} stars`, (row.before / row.time).toFixed(2) + '×', row.got.join(' ')]));
  }
}

if (args[0] === 'record') record();
else if (args[0] === 'play') play(args[1]);
else compare();
