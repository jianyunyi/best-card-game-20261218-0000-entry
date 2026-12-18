// THE NINTH TIDE — the rotating suit dial and once-per-turn resonance ledger.
// Only damage, block and healing gain tide power; draw and status do not.

import { SUITS, SUIT_ORDER, RESONANCE_TARGET } from './config.js';
import { hasRelic } from './relics.js';

export function createTide(index = 0) {
  const normalized = ((index % 4) + 4) % 4;
  const favour = SUIT_ORDER[normalized];
  return {
    index: normalized,
    favour,
    ebb: SUITS[favour].opposite,
    next: SUIT_ORDER[(normalized + 1) % 4],
  };
}

export function rotateTide(tide) {
  return createTide(tide.index + 1);
}

export function tideModifier(stateOrTide, suit) {
  const tide = stateOrTide.tide || stateOrTide;
  if (tide.favour === suit) {
    return stateOrTide.relics && hasRelic(stateOrTide, 'moon-lens') ? 3 : 2;
  }
  return tide.ebb === suit ? -1 : 0;
}

export function tidePower(stateOrTide, suit, amount) {
  return Math.max(0, amount + tideModifier(stateOrTide, suit));
}

export function emptyResonance() {
  return { ember: 0, tide: 0, thorn: 0, gale: 0 };
}

export function resonanceThreshold(state) {
  return hasRelic(state, 'tuning-fork') ? 2 : RESONANCE_TARGET;
}

export function recordSuit(state, suit) {
  state.resonance[suit]++;
  const target = resonanceThreshold(state);
  if (state.resonance[suit] < target || state.resonated[suit]) return false;
  state.resonated[suit] = true;
  return true;
}

export function resonanceEffects(suit) {
  switch (suit) {
    case 'ember': return [{ type: 'damage', amount: 6 }, { type: 'burn', amount: 2 }];
    case 'tide': return [{ type: 'draw', amount: 1 }, { type: 'heal', amount: 4 }];
    case 'thorn': return [{ type: 'block', amount: 7 }, { type: 'thorns', amount: 2 }];
    case 'gale': return [{ type: 'energy', amount: 1 }, { type: 'replay', amount: 1 }];
    default: return [];
  }
}

export function resonanceProgress(state, suit) {
  const target = resonanceThreshold(state);
  return { count: Math.min(target, state.resonance[suit]), target, active: !!state.resonated[suit] };
}
