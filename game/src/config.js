// THE NINTH TIDE — shared dimensions, suit identity and rule constants.
// Pure data: both the browser and Node rule tests import this file.

export const WIDTH = 1280;
export const HEIGHT = 720;
export const FIELD = { width: WIDTH, height: HEIGHT };
export const PLAYER_HP = 60;
export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const HAND_LIMIT = 7;
export const RESONANCE_TARGET = 3;
export const BEST_KEY = 'the-ninth-tide.best.v1';
export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, sans-serif';
export const SUIT_ORDER = ['ember', 'tide', 'thorn', 'gale'];

export const SUITS = {
  ember: {
    id: 'ember', name: 'Ember', color: '#FF5A36', shape: 'triangle',
    opposite: 'tide', verb: 'BURN', resonance: 'Deal 6 damage. Apply 2 burn.',
  },
  tide: {
    id: 'tide', name: 'Tide', color: '#2AA8E0', shape: 'circle',
    opposite: 'ember', verb: 'RESTORE', resonance: 'Draw 1 card. Heal 4 HP.',
  },
  thorn: {
    id: 'thorn', name: 'Thorn', color: '#58C23A', shape: 'diamond',
    opposite: 'gale', verb: 'ROOT', resonance: 'Gain 7 block and 2 thorns.',
  },
  gale: {
    id: 'gale', name: 'Gale', color: '#A66BFF', shape: 'square',
    opposite: 'thorn', verb: 'ECHO', resonance: 'Gain 1 oil. Replay your last Gale.',
  },
};

export const PALETTE = {
  backdrop: '#061218', table: '#0E2A3A', center: '#17435A',
  wood: '#1B3A47', brass: '#B58C4A', gold: '#FFD23F',
  lamp: '#FFC866', glow: '#FFB347', cream: '#F2E8D0',
  ink: '#2B1F14', text: '#FFF3D8', muted: '#9EB7BD',
  player: '#4FE08A', enemy: '#E8454F', intent: '#FFC866',
  ember: SUITS.ember.color, tide: SUITS.tide.color,
  thorn: SUITS.thorn.color, gale: SUITS.gale.color,
};

export const KEY_HELP = [
  ['1–7', 'Play the numbered card'],
  ['E / SPACE', 'End your turn'],
  ['H', 'Open the field guide'],
  ['M', 'Mute or unmute'],
  ['ESC', 'Pause / return'],
];
