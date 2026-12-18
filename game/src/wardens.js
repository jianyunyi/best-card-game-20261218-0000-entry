// THE NINTH TIDE — three guardians and their readable, repeating decks.
// Charge turns deliberately precede the largest attacks: block, heal or race.

export const WARDENS = Object.freeze([
  {
    id: 'gull-mother', name: 'The Gull-Mother', subtitle: 'KEEPER OF THE SHALLOWS',
    maxHp: 42, color: '#E8D9AC', suit: 'gale',
    personality: 'A probing flock. Small blows gather before the dive.',
    advice: 'Thorns punish her many small hits. Save block for the dive.',
    opening: 'Little keeper. Even your light casts a shadow.',
    defeated: 'Then fly, little keeper. Fly higher than the water.',
    pattern: [
      { name: 'Beak & Bone', type: 'attack', value: 7, hits: 1, icon: 'beak' },
      { name: 'Nest of Salt', type: 'block', value: 6, icon: 'shield' },
      { name: 'Raking Flock', type: 'attack', value: 4, hits: 2, icon: 'feather' },
      { name: 'Gathering Wings', type: 'charge', value: 0, nextAttack: 16, icon: 'wing' },
      { name: 'Mother’s Dive', type: 'attack', value: 16, hits: 1, icon: 'beak' },
      { name: 'Carrion Call', type: 'buff', value: 1, icon: 'song' },
    ],
  },
  {
    id: 'bell-diver', name: 'The Bell Diver', subtitle: 'VOICE BENEATH THE BREAKERS',
    maxHp: 58, color: '#2AA8E0', suit: 'tide',
    personality: 'A slow iron bell. Heavy guard, then a telegraphed crushing toll.',
    advice: 'Vulnerable breaks his guard. His charge gives you time to prepare.',
    opening: 'I rang the warning. No one came.',
    defeated: 'At last… a light to ring for.',
    pattern: [
      { name: 'Drowned Toll', type: 'attack', value: 14, hits: 1, icon: 'bell' },
      { name: 'Iron Silence', type: 'block', value: 12, icon: 'shield' },
      { name: 'Deep Breath', type: 'charge', value: 0, nextAttack: 24, icon: 'bell' },
      { name: 'The Great Toll', type: 'attack', value: 24, hits: 1, icon: 'bell' },
      { name: 'Anchor Drag', type: 'attack', value: 10, hits: 1, weak: 1, icon: 'anchor' },
      { name: 'Oxidation', type: 'buff', value: 2, icon: 'helm' },
    ],
  },
  {
    id: 'ninth-tide', name: 'The Ninth Tide', subtitle: 'THE SEA REMEMBERS EVERY LIGHT',
    maxHp: 78, color: '#A66BFF', suit: 'thorn',
    personality: 'The horizon itself. Shifting pressure, rising strength, a final wave.',
    advice: 'Build resonance and spend your exhaust cards. The tide grows stronger.',
    opening: 'Nine times the sea has risen. You are still here.',
    defeated: 'And for one more night, the horizon holds.',
    pattern: [
      { name: 'Blackwater Teeth', type: 'attack', value: 5, hits: 3, icon: 'wave' },
      { name: 'The Sea Rises', type: 'buff', value: 2, block: 7, icon: 'wave' },
      { name: 'Moonless Pull', type: 'attack', value: 16, hits: 1, weak: 1, icon: 'moon' },
      { name: 'Horizon Withdraws', type: 'charge', value: 0, nextAttack: 30, icon: 'eye' },
      { name: 'The Ninth Wave', type: 'attack', value: 30, hits: 1, icon: 'wave' },
      { name: 'Unfathomed', type: 'block', value: 15, icon: 'spiral' },
    ],
  },
]);

export function createWarden(index) {
  const definition = WARDENS[index];
  if (!definition) throw new RangeError('Unknown Tide Warden');
  return {
    id: definition.id, name: definition.name, maxHp: definition.maxHp,
    hp: definition.maxHp, block: 0, strength: 0,
    weak: 0, vulnerable: 0, burn: 0, thorns: 0, frail: 0,
  };
}
