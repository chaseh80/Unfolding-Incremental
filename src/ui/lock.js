// Locks on the Nova tree: the boxes that begin one and give one up, and the line
// Cinder shows while its lock is being tried. The other worlds' locks are played
// on boards of their own (lock-boards.js).
import { h, setShown, setGlow, confirmBox } from './dom.js';
import { formatTemp, formatTime, formatInt } from '../core/num.js';
import * as nova from '../nova.js';
import { BAL as CINDER } from '../worlds/cinder.js';
import { LOCKS } from '../sky.js';

export const WORLD_NAME = { cinder: 'Cinder', tidewater: 'Tidewater', grove: 'Grove', clockwork: 'Clockwork', hollow: 'Hollow', stormfront: 'Stormfront' };
const RULE = `Only ${CINDER.lock.slots} Ash upgrades work at a time. No smelting for glass.`;

export function tryLock(game, world) {
  const s = game.state;
  if (!nova.canTry(s, world)) return;
  const name = WORLD_NAME[world];
  let body;
  if (world === 'cinder') {
    const light = s.cinder.pending.gte(1) ? ` You get ${formatInt(s.cinder.pending)} starlight for folding it.` : '';
    body = `Resets Cinder completely.${light} Reach ${formatTemp(CINDER.lock.temp)}. ${RULE} Three of them are far stronger than usual. Until then nothing from the Atlas, Eclipse or other worlds boosts Cinder. You can give up at any time.`;
  } else {
    const [rule] = LOCKS.find((l) => l.world === world).text.split(` ${name} then plays itself`);
    body = `${rule} ${name} itself carries on as usual. You can give up at any time.`;
  }
  confirmBox({
    title: `Begin ${name}'s lock?`,
    body,
    yes: 'Begin',
    onYes: () => {
      if (!nova.beginTrial(game.state, world)) return;
      game.state.ui.tab = world;
      if (world !== 'cinder') game.state.ui[`${world}Tab`] = 'lock';
    },
  });
}

export function askGiveUp(game, world) {
  confirmBox({
    title: `Give up ${WORLD_NAME[world]}'s lock?`,
    body: world === 'cinder' ? 'Resets Cinder completely. You can try the lock again.' : 'You can try the lock again, on a fresh board.',
    yes: 'Give up',
    no: 'Keep going',
    onYes: () => nova.giveUp(game.state),
  });
}

/** A line for the top of Cinder's page, shown only during its lock. */
export function trialBar(game) {
  const text = h('p', { class: 'desc' });
  const quit = h('button', { class: 'act small', onclick: () => askGiveUp(game, 'cinder') }, 'Give up');
  const el = h('div', { class: 'trial' }, text, quit);
  return {
    el,
    update() {
      const s = game.state;
      const on = s.nova.trial === 'cinder';
      setShown(el, on);
      if (!on) return;
      const p = nova.trialProgress(s);
      setGlow(text, `Cinder's lock: [${formatTemp(p.at)} of ${formatTemp(p.goal)}]. ${RULE} No help from the Atlas, Eclipse or other worlds. ${formatTime(s.nova.trialTime)}.`);
    },
  };
}
