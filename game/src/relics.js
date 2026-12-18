// THE NINTH TIDE — twelve recovered lighthouse relics and their rule hooks.
// Relics remain ID records in a run, so every choice can be reproduced.

export const RELIC_LIST = Object.freeze([
  {
    id: 'dawn-oil', name: 'Dawn Oil', icon: 'lantern', color: '#FFC866',
    description: 'Start every duel with 1 extra lamp oil on the first turn.',
    text: ['First turn:', '+1 lamp oil'], hook: 'firstTurnEnergy', amount: 1,
  },
  {
    id: 'tuning-fork', name: 'Tuning Fork', icon: 'fork', color: '#A66BFF',
    description: 'Resonance requires only 2 cards of a suit instead of 3.',
    text: ['Resonance needs', 'only 2 cards'], hook: 'resonanceTarget', amount: 2,
  },
  {
    id: 'salt-pearl', name: 'Salt Pearl', icon: 'pearl', color: '#BCEBF4',
    description: 'Heal 3 HP whenever your discard pile reshuffles.',
    text: ['On reshuffle:', 'heal 3 HP'], hook: 'reshuffleHeal', amount: 3,
  },
  {
    id: 'coal-ring', name: 'Coal Ring', icon: 'ring', color: '#FF5A36',
    description: 'Every Ember card applies 1 additional burn.',
    text: ['Every Ember:', '+1 burn'], hook: 'emberBurn', amount: 1,
  },
  {
    id: 'kelp-mantle', name: 'Kelp Mantle', icon: 'kelp', color: '#58C23A',
    description: 'Keep half your remaining block at the start of your turn.',
    text: ['Keep half your', 'unspent block'], hook: 'keepBlock', amount: 0.5,
  },
  {
    id: 'gull-feather', name: 'Gull Feather', icon: 'feather', color: '#E8E1D5',
    description: 'Draw 1 additional card on the first turn of every duel.',
    text: ['First turn:', 'draw +1 card'], hook: 'firstTurnDraw', amount: 1,
  },
  {
    id: 'iron-wick', name: 'Iron Wick', icon: 'wick', color: '#DCB27C',
    description: 'The first attack card each turn deals 3 extra damage per hit.',
    text: ['First attack:', '+3 damage'], hook: 'firstAttack', amount: 3,
  },
  {
    id: 'moon-lens', name: 'Moon Lens', icon: 'lens', color: '#2AA8E0',
    description: 'The tide favours your cards with +3 power instead of +2.',
    text: ['Favoured suit:', '+3 power'], hook: 'favourPower', amount: 3,
  },
  {
    id: 'thorn-crown', name: 'Thorn Crown', icon: 'crown', color: '#58C23A',
    description: 'Begin each duel with 2 thorns. Thorns retaliate against every hit.',
    text: ['Begin duels', 'with 2 thorns'], hook: 'startingThorns', amount: 2,
  },
  {
    id: 'storm-bottle', name: 'Storm Bottle', icon: 'bottle', color: '#A66BFF',
    description: 'Playing your first Gale card each turn restores 1 lamp oil.',
    text: ['First Gale:', 'restore 1 oil'], hook: 'galeRefund', amount: 1,
  },
  {
    id: 'salt-heart', name: 'Salt Heart', icon: 'heart', color: '#4FE08A',
    description: 'Gain 10 maximum HP and heal 10 HP immediately.',
    text: ['Gain 10 max HP.', 'Heal 10 now'], hook: 'maxHp', amount: 10,
  },
  {
    id: 'brass-compass', name: 'Brass Compass', icon: 'compass', color: '#FFD84A',
    description: 'Your first card of the favoured suit each turn costs 1 less oil.',
    text: ['First favoured', 'card costs −1'], hook: 'favourDiscount', amount: 1,
  },
]);

export const RELICS = Object.freeze(Object.fromEntries(
  RELIC_LIST.map(relic => [relic.id, Object.freeze(relic)]),
));

export function hasRelic(state, id) {
  return state.relics.includes(id);
}

export function relicValue(state, hook, fallback = 0) {
  const found = state.relics.map(id => RELICS[id]).find(relic => relic?.hook === hook);
  return found ? found.amount : fallback;
}

export function availableRelics(state) {
  return RELIC_LIST.filter(relic => !hasRelic(state, relic.id));
}
