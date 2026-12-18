// THE NINTH TIDE — thirty-six original cards, nine for each suit.
// Effects are declarative: the same records drive previews and execution.

const definitions = [
  {
    id: 'lamp-strike', name: 'Lamp Strike', suit: 'ember', cost: 1,
    icon: 'flame', value: 7, kind: 'attack', rarity: 'starter',
    text: ['Deal 7 damage.'], effects: [{ type: 'damage', amount: 7 }],
    lore: 'One spark is enough to name the dark.',
  },
  {
    id: 'cinder-guard', name: 'Cinder Guard', suit: 'ember', cost: 1,
    icon: 'shield', value: 6, kind: 'block', rarity: 'starter',
    text: ['Gain 6 block.', 'Apply 1 burn.'],
    effects: [{ type: 'block', amount: 6 }, { type: 'burn', amount: 1 }],
    lore: 'Keep the coal cupped in your palm.',
  },
  {
    id: 'spark', name: 'Spark', suit: 'ember', cost: 0,
    icon: 'spark', value: 3, kind: 'attack', rarity: 'common',
    text: ['Deal 3 damage.'], effects: [{ type: 'damage', amount: 3 }],
    lore: 'A small promise, fiercely kept.',
  },
  {
    id: 'firewake', name: 'Firewake', suit: 'ember', cost: 1,
    icon: 'wave', value: 5, kind: 'attack', rarity: 'common',
    text: ['Deal 5 damage.', 'Apply 3 burn.'],
    effects: [{ type: 'damage', amount: 5 }, { type: 'burn', amount: 3 }],
    lore: 'Even water remembers a flame.',
  },
  {
    id: 'flare-mark', name: 'Flare Mark', suit: 'ember', cost: 1,
    icon: 'eye', value: 4, kind: 'attack', rarity: 'common',
    text: ['Deal 4 damage.', 'Apply 2 vulnerable.'],
    effects: [{ type: 'damage', amount: 4 }, { type: 'vulnerable', amount: 2 }],
    lore: 'Show the sea where it can bleed.',
  },
  {
    id: 'twin-wicks', name: 'Twin Wicks', suit: 'ember', cost: 1,
    icon: 'twin', value: 4, kind: 'attack', hits: 2, rarity: 'uncommon',
    text: ['Deal 4 damage twice.'],
    effects: [{ type: 'damage', amount: 4, hits: 2 }],
    lore: 'Two lights are harder to drown.',
  },
  {
    id: 'furnace-heart', name: 'Furnace Heart', suit: 'ember', cost: 2,
    icon: 'heart', value: 9, kind: 'attack', rarity: 'uncommon',
    text: ['Deal 9 + 3 per', 'Ember played this turn.'],
    effects: [{ type: 'damage', amount: 9, scale: 'suit', factor: 3 }],
    lore: 'The last coal keeps all the others alive.',
  },
  {
    id: 'last-light', name: 'Last Light', suit: 'ember', cost: 2,
    icon: 'lighthouse', value: 25, kind: 'attack', exhaust: true, rarity: 'rare',
    text: ['Deal 25 damage.', 'Exhaust.'],
    effects: [{ type: 'damage', amount: 25 }],
    lore: 'Let the horizon see you once.',
  },
  {
    id: 'kindling', name: 'Kindling', suit: 'ember', cost: 0,
    icon: 'flame', value: 1, kind: 'skill', exhaust: true, rarity: 'uncommon',
    text: ['Gain 1 oil. Draw 1.', 'Exhaust.'],
    effects: [{ type: 'energy', amount: 1 }, { type: 'draw', amount: 1 }],
    lore: 'Spend the match; save the lamp.',
  },
  {
    id: 'breakwater', name: 'Breakwater', suit: 'tide', cost: 1,
    icon: 'wave', value: 8, kind: 'block', rarity: 'starter',
    text: ['Gain 8 block.'], effects: [{ type: 'block', amount: 8 }],
    lore: 'Stand where the wave expects an opening.',
  },
  {
    id: 'undertow', name: 'Undertow', suit: 'tide', cost: 1,
    icon: 'hook', value: 6, kind: 'attack', rarity: 'starter',
    text: ['Deal 6 damage.', 'Draw 1 card.'],
    effects: [{ type: 'damage', amount: 6 }, { type: 'draw', amount: 1 }],
    lore: 'Bring something back from the deep.',
  },
  {
    id: 'sea-glass', name: 'Sea Glass', suit: 'tide', cost: 0,
    icon: 'gem', value: 3, kind: 'block', rarity: 'common',
    text: ['Gain 3 block.'], effects: [{ type: 'block', amount: 3 }],
    lore: 'The sharpest edge was once a bottle.',
  },
  {
    id: 'mending-rain', name: 'Mending Rain', suit: 'tide', cost: 1,
    icon: 'drop', value: 5, kind: 'heal', rarity: 'common',
    text: ['Heal 5 HP.', 'Gain 3 block.'],
    effects: [{ type: 'heal', amount: 5 }, { type: 'block', amount: 3 }],
    lore: 'Some things fall only to make you whole.',
  },
  {
    id: 'deep-listen', name: 'Deep Listen', suit: 'tide', cost: 1,
    icon: 'shell', value: 2, kind: 'skill', rarity: 'common',
    text: ['Draw 2 cards.', 'Apply 1 weak.'],
    effects: [{ type: 'draw', amount: 2 }, { type: 'weak', amount: 1 }],
    lore: 'The drowned bell still has advice.',
  },
  {
    id: 'riptide', name: 'Riptide', suit: 'tide', cost: 2,
    icon: 'spiral', value: 12, kind: 'attack', rarity: 'uncommon',
    text: ['Deal 12 damage.', 'Gain 6 block.'],
    effects: [{ type: 'damage', amount: 12 }, { type: 'block', amount: 6 }],
    lore: 'Push and pull are one motion.',
  },
  {
    id: 'high-water', name: 'High Water', suit: 'tide', cost: 1,
    icon: 'wave', value: 6, kind: 'block', rarity: 'uncommon',
    text: ['Block 6 + 3 per', 'Tide played this turn.'],
    effects: [{ type: 'block', amount: 6, scale: 'suit', factor: 3 }],
    lore: 'No stone remembers the first drop.',
  },
  {
    id: 'moonwell', name: 'Moonwell', suit: 'tide', cost: 2,
    icon: 'moon', value: 16, kind: 'heal', exhaust: true, rarity: 'rare',
    text: ['Heal 16 HP. Draw 2.', 'Exhaust.'],
    effects: [{ type: 'heal', amount: 16 }, { type: 'draw', amount: 2 }],
    lore: 'Drink from the sky reflected below.',
  },
  {
    id: 'wash-away', name: 'Wash Away', suit: 'tide', cost: 1,
    icon: 'drop', value: 7, kind: 'block', rarity: 'uncommon',
    text: ['Gain 7 block.', 'Cleanse weak + frail.'],
    effects: [{ type: 'block', amount: 7 }, { type: 'cleanse', amount: 1 }],
    lore: 'Salt leaves nothing quite as it was.',
  },
  {
    id: 'briar-cut', name: 'Briar Cut', suit: 'thorn', cost: 1,
    icon: 'leaf', value: 6, kind: 'attack', rarity: 'starter',
    text: ['Deal 6 damage.', 'Gain 2 block.'],
    effects: [{ type: 'damage', amount: 6 }, { type: 'block', amount: 2 }],
    lore: 'Life takes root in the cracks.',
  },
  {
    id: 'root-wall', name: 'Root Wall', suit: 'thorn', cost: 1,
    icon: 'shield', value: 7, kind: 'block', rarity: 'starter',
    text: ['Gain 7 block.', 'Gain 1 thorns.'],
    effects: [{ type: 'block', amount: 7 }, { type: 'thorns', amount: 1 }],
    lore: 'Be too alive to be moved.',
  },
  {
    id: 'needle', name: 'Needle', suit: 'thorn', cost: 0,
    icon: 'needle', value: 3, kind: 'attack', rarity: 'common',
    text: ['Deal 3 damage.', 'Apply 1 weak.'],
    effects: [{ type: 'damage', amount: 3 }, { type: 'weak', amount: 1 }],
    lore: 'A little pain can turn a giant.',
  },
  {
    id: 'salt-bloom', name: 'Salt Bloom', suit: 'thorn', cost: 1,
    icon: 'flower', value: 4, kind: 'heal', rarity: 'common',
    text: ['Heal 4 HP.', 'Gain 2 thorns.'],
    effects: [{ type: 'heal', amount: 4 }, { type: 'thorns', amount: 2 }],
    lore: 'Against all reason, a flower.',
  },
  {
    id: 'snare', name: 'Snare', suit: 'thorn', cost: 1,
    icon: 'knot', value: 5, kind: 'attack', rarity: 'common',
    text: ['Deal 5 damage.', 'Apply 2 weak.'],
    effects: [{ type: 'damage', amount: 5 }, { type: 'weak', amount: 2 }],
    lore: 'Let the hunter learn stillness.',
  },
  {
    id: 'bramble', name: 'Bramble', suit: 'thorn', cost: 2,
    icon: 'branch', value: 13, kind: 'block', rarity: 'uncommon',
    text: ['Gain 13 block.', 'Gain 3 thorns.'],
    effects: [{ type: 'block', amount: 13 }, { type: 'thorns', amount: 3 }],
    lore: 'Make the road remember every footstep.',
  },
  {
    id: 'overgrowth', name: 'Overgrowth', suit: 'thorn', cost: 1,
    icon: 'tree', value: 5, kind: 'attack', rarity: 'uncommon',
    text: ['Deal 5 damage', '+ twice your thorns.'],
    effects: [{ type: 'damage', amount: 5, scale: 'thorns', factor: 2 }],
    lore: 'What you protect will protect you.',
  },
  {
    id: 'old-growth', name: 'Old Growth', suit: 'thorn', cost: 2,
    icon: 'tree', value: 24, kind: 'block', exhaust: true, rarity: 'rare',
    text: ['Block 24. Thorns +4.', 'Exhaust.'],
    effects: [{ type: 'block', amount: 24 }, { type: 'thorns', amount: 4 }],
    lore: 'The roots are older than the water.',
  },
  {
    id: 'green-memory', name: 'Green Memory', suit: 'thorn', cost: 1,
    icon: 'leaf', value: 2, kind: 'skill', rarity: 'uncommon',
    text: ['Draw 2. Block 4.'],
    effects: [{ type: 'draw', amount: 2 }, { type: 'block', amount: 4 }],
    lore: 'The sea has not taken every garden.',
  },
  {
    id: 'gust', name: 'Gust', suit: 'gale', cost: 1,
    icon: 'wind', value: 5, kind: 'attack', rarity: 'starter',
    text: ['Deal 5 damage.', 'Draw 1 card.'],
    effects: [{ type: 'damage', amount: 5 }, { type: 'draw', amount: 1 }],
    lore: 'A breath can carry a warning.',
  },
  {
    id: 'sailcloth', name: 'Sailcloth', suit: 'gale', cost: 1,
    icon: 'sail', value: 6, kind: 'block', rarity: 'starter',
    text: ['Gain 6 block.', 'Draw 1 card.'],
    effects: [{ type: 'block', amount: 6 }, { type: 'draw', amount: 1 }],
    lore: 'Bend, and the storm becomes a passage.',
  },
  {
    id: 'tailwind', name: 'Tailwind', suit: 'gale', cost: 0,
    icon: 'feather', value: 1, kind: 'skill', rarity: 'common',
    text: ['Draw 1 card.'], effects: [{ type: 'draw', amount: 1 }],
    lore: 'Someone unseen is helping.',
  },
  {
    id: 'crosswind', name: 'Crosswind', suit: 'gale', cost: 1,
    icon: 'twin', value: 3, kind: 'attack', hits: 3, rarity: 'common',
    text: ['Deal 3 damage', 'three times.'],
    effects: [{ type: 'damage', amount: 3, hits: 3 }],
    lore: 'The wind never knocks just once.',
  },
  {
    id: 'eye-of-storm', name: 'Storm Eye', suit: 'gale', cost: 1,
    icon: 'eye', value: 2, kind: 'skill', rarity: 'common',
    text: ['Apply 2 vulnerable.', 'Draw 1 card.'],
    effects: [{ type: 'vulnerable', amount: 2 }, { type: 'draw', amount: 1 }],
    lore: 'Stillness reveals the fault line.',
  },
  {
    id: 'storm-lance', name: 'Storm Lance', suit: 'gale', cost: 2,
    icon: 'bolt', value: 14, kind: 'attack', rarity: 'uncommon',
    text: ['Deal 14 damage.', 'Apply 1 weak.'],
    effects: [{ type: 'damage', amount: 14 }, { type: 'weak', amount: 1 }],
    lore: 'The sky lends you its sharpest thought.',
  },
  {
    id: 'updraft', name: 'Updraft', suit: 'gale', cost: 1,
    icon: 'feather', value: 5, kind: 'block', rarity: 'uncommon',
    text: ['Block 5 + 3 per', 'Gale played this turn.'],
    effects: [{ type: 'block', amount: 5, scale: 'suit', factor: 3 }],
    lore: 'Climb on what tried to push you down.',
  },
  {
    id: 'tempest', name: 'Tempest', suit: 'gale', cost: 2,
    icon: 'spiral', value: 8, kind: 'attack', hits: 3, exhaust: true, rarity: 'rare',
    text: ['Deal 8 three times.', 'Exhaust.'],
    effects: [{ type: 'damage', amount: 8, hits: 3 }],
    lore: 'Call the whole storm by its name.',
  },
  {
    id: 'borrowed-breath', name: 'Borrowed Air', suit: 'gale', cost: 0,
    icon: 'wind', value: 1, kind: 'skill', exhaust: true, rarity: 'uncommon',
    text: ['Gain 1 oil. Block 4.', 'Exhaust.'],
    effects: [{ type: 'energy', amount: 1 }, { type: 'block', amount: 4 }],
    lore: 'There is always one breath left.',
  },
];

export const CARD_LIST = Object.freeze(definitions.map(card => Object.freeze(card)));
export const CARDS = Object.freeze(Object.fromEntries(CARD_LIST.map(card => [card.id, card])));

// Four cards of each suit. Cheap plays make the first resonance achievable.
export const STARTER_DECK = Object.freeze([
  'lamp-strike', 'lamp-strike', 'cinder-guard', 'spark',
  'breakwater', 'undertow', 'sea-glass', 'mending-rain',
  'briar-cut', 'root-wall', 'needle', 'salt-bloom',
  'gust', 'sailcloth', 'tailwind', 'crosswind',
]);

export function getCard(idOrCard) {
  return typeof idOrCard === 'string' ? CARDS[idOrCard] : idOrCard;
}

export function cardsOfSuit(suit) {
  return CARD_LIST.filter(card => card.suit === suit);
}

export function rewardPool() {
  return CARD_LIST.filter(card => card.rarity !== 'starter');
}

export function cardDescription(idOrCard) {
  const card = getCard(idOrCard);
  return card ? card.text.join(' ') : '';
}
