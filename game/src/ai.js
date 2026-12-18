// THE NINTH TIDE — exact face-up intent calculations, independent of rendering.
// Nothing rolls after the intent is shown. Debuffs immediately refresh it.

import { WARDENS } from './wardens.js';

export function attackAmount(base, attacker, defender) {
  let amount = Math.max(0, base + (attacker.strength || 0));
  if (attacker.weak > 0) amount = Math.floor(amount * 0.75);
  if (defender.vulnerable > 0) amount = Math.floor(amount * 1.5);
  return amount;
}

export function getIntent(state, turn = state.turn) {
  const warden = WARDENS[state.wardenIndex];
  const patternIndex = Math.max(0, turn - 1) % warden.pattern.length;
  const base = warden.pattern[patternIndex];
  const intent = { ...base, baseValue: base.value, patternIndex, hits: base.hits || 1 };
  if (base.type === 'attack') {
    intent.value = attackAmount(base.value, state.enemy, state.player);
    intent.label = `ATTACK ${intent.value}${intent.hits > 1 ? ` ×${intent.hits}` : ''}`;
    intent.detail = base.weak ? `Then apply ${base.weak} weak.` : 'Block absorbs damage first.';
  } else if (base.type === 'block') {
    intent.label = `BLOCK ${intent.value}`;
    intent.detail = 'Guard lasts through your next turn.';
  } else if (base.type === 'charge') {
    intent.nextAttack = attackAmount(base.nextAttack, state.enemy, state.player);
    intent.label = `CHARGE ${intent.nextAttack}`;
    intent.detail = `No hit now. Next attack: ${intent.nextAttack}.`;
  } else {
    intent.label = `POWER +${intent.value}`;
    intent.detail = `All future hits gain ${intent.value} damage.${base.block ? ` Block ${base.block}.` : ''}`;
  }
  return intent;
}

export function refreshIntent(state) {
  state.intent = getIntent(state);
  return state.intent;
}

export function nextIntent(state) {
  return getIntent(state, state.turn + 1);
}

export function incomingDamage(state) {
  return state.intent.type === 'attack' ? state.intent.value * state.intent.hits : 0;
}

export function unblockedDamage(state) {
  return Math.max(0, incomingDamage(state) - state.player.block);
}
