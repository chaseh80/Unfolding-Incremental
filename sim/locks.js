// The stand-in player at the lock boards (src/locks). It makes real moves and
// sees only what a player sees, so a test that wins with it shows the lock can
// be won. It takes no time over them; a person might need ten minutes.
import * as nova from '../src/nova.js';
import { BOARDS } from '../src/locks/index.js';

const STORM = ['mast', 'cinder', 'tidewater', 'ground', 'clockwork', 'ground', 'hollow', 'grove', 'ground', 'ground'];
const LATTICE = ['slow', 'strata', 'bridgeL', 'prism', 'bridgeR', 'salt', 'seedbed', 'resonance'];
const TIDES = ['pool', 'channel', 'pan', 'pool', 'moon', 'pool', 'pan', 'moon', 'moon', 'channel'];
const SEASONS = ['canopy', 'roots', 'seed', 'fell', 'canopy', 'roots', 'seed', 'fell', 'canopy', 'roots'];
const TRAIN = ['brass', 'ratchet', 'brass', 'gov', 'idler', 'fly', 'esc', 'worm'];

const PLAY = {
  tidewater(state) { for (const id of TIDES) if (state.nova.trial) nova.play(state, 'build', id); },
  grove(state) { for (const id of SEASONS) if (state.nova.trial) nova.play(state, 'season', id); },
  clockwork(state) {
    const used = [];
    TRAIN.forEach((id, i) => {
      const piece = BOARDS.clockwork.RULES.tray.findIndex((x, j) => x === id && !used.includes(j));
      used.push(piece);
      if (state.nova.trial) nova.play(state, 'put', i, piece);
    });
  },
  hollow(state) { for (const id of LATTICE) if (state.nova.trial) nova.play(state, 'carve', id); },
  stormfront(state) { for (const id of STORM) if (state.nova.trial) nova.play(state, 'strike', id); },
};

/** Try a world's lock until it is beaten. Returns how many boards it took, or 0. */
export function solve(state, world) {
  if (!BOARDS[world] || !nova.beginTrial(state, world)) return 0;
  for (let tries = 1; tries <= 20; tries++) {
    for (let i = 0; i < 20 && state.nova.trial === world && !BOARDS[world].lost(state.nova.board); i++) PLAY[world](state);
    if (state.nova.trial !== world) return tries;
    nova.startAgain(state);
  }
  nova.giveUp(state);
  return 0;
}
