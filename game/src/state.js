// THE NINTH TIDE — pure, deterministic duel state machine.
// Public commands mutate one run and append presentation events. Browser code
// consumes those events; no rule depends on an animation, timer or DOM object.

import {
  PLAYER_HP, BASE_ENERGY, HAND_SIZE, HAND_LIMIT, SUIT_ORDER,
} from './config.js';
import { mulberry32, normalizeSeed, shuffle, sample } from './rng.js';
import { CARDS, STARTER_DECK, getCard, rewardPool } from './cards.js';
import { RELICS, hasRelic, availableRelics } from './relics.js';
import { WARDENS, createWarden } from './wardens.js';
import { attackAmount, refreshIntent } from './ai.js';
import {
  createTide, rotateTide, tidePower, emptyResonance, recordSuit, resonanceEffects,
} from './tide.js';

function actor(hp) {
  return {
    hp, maxHp: hp, block: 0, strength: 0,
    weak: 0, vulnerable: 0, burn: 0, thorns: 0, frail: 0,
  };
}

export function createRun(seed = 7) {
  const normalized = normalizeSeed(seed);
  return {
    seed: normalized,
    rng: mulberry32(normalized),
    screen: 'title',
    phase: 'player',
    wardenIndex: 0,
    wardensDefeated: 0,
    player: actor(PLAYER_HP),
    enemy: createWarden(0),
    deck: [...STARTER_DECK],
    hand: [],
    drawPile: [],
    discardPile: [],
    exhaustPile: [],
    enemyHand: [],
    energy: BASE_ENERGY,
    maxEnergy: BASE_ENERGY,
    turn: 0,
    totalTurns: 0,
    relics: [],
    relicChoices: [],
    cardChoices: [],
    resonance: emptyResonance(),
    resonated: {},
    playedThisTurn: [],
    suitPlayed: emptyResonance(),
    lastGale: null,
    attackPlayed: false,
    galeRefundUsed: false,
    favourDiscountUsed: false,
    tide: createTide(normalized % 4),
    intent: null,
    events: [],
    log: [],
    score: 0,
    stats: { damage: 0, blocked: 0, healed: 0, resonances: 0, reshuffles: 0 },
  };
}

export function emit(state, type, detail = {}) {
  state.events.push({ type, ...detail });
}

function narrate(state, message) {
  state.log.push(message);
  if (state.log.length > 6) state.log.shift();
}

export function drainEvents(state) {
  return state.events.splice(0);
}

export function startRun(state) {
  const fresh = createRun(state.seed);
  Object.assign(state, fresh);
  startDuel(state, 0);
  return state;
}

export function startDuel(state, index = state.wardenIndex) {
  if (!WARDENS[index]) return false;
  state.wardenIndex = index;
  state.screen = 'duel';
  state.phase = 'player';
  state.enemy = createWarden(index);
  state.player.block = 0;
  state.player.strength = 0;
  state.player.weak = 0;
  state.player.vulnerable = 0;
  state.player.frail = 0;
  state.player.burn = 0;
  state.player.thorns = hasRelic(state, 'thorn-crown') ? 2 : 0;
  state.hand = [];
  state.discardPile = [];
  state.exhaustPile = [];
  state.drawPile = shuffle(state.deck, state.rng);
  state.enemyHand = WARDENS[index].pattern.slice(0, 5).map(intent => intent.name);
  state.turn = 0;
  state.tide = createTide((state.seed + index) % 4);
  state.relicChoices = [];
  state.cardChoices = [];
  narrate(state, WARDENS[index].opening);
  emit(state, 'duel', { index });
  beginTurn(state);
  return true;
}

export function heal(state, target, amount) {
  const body = state[target];
  const actual = Math.max(0, Math.min(amount, body.maxHp - body.hp));
  body.hp += actual;
  if (actual > 0) {
    emit(state, 'heal', { target, amount: actual });
    if (target === 'player') state.stats.healed += actual;
  }
  return actual;
}

export function gainBlock(state, target, amount) {
  const actual = Math.max(0, Math.floor(amount));
  state[target].block += actual;
  if (actual) emit(state, 'block', { target, amount: actual });
  return actual;
}

// Direct damage still uses block unless bypass is requested (burn/thorns).
// Weak and vulnerable are resolved before this function, avoiding double math.
export function dealDamage(state, target, amount, options = {}) {
  const body = state[target];
  const incoming = Math.max(0, Math.floor(amount));
  const blocked = options.bypass ? 0 : Math.min(body.block, incoming);
  body.block -= blocked;
  const loss = Math.min(body.hp, incoming - blocked);
  body.hp = Math.max(0, body.hp - loss);
  if (blocked) {
    emit(state, 'blocked', { target, amount: blocked });
    if (target === 'player') state.stats.blocked += blocked;
  }
  if (loss) {
    emit(state, 'hit', { target, amount: loss, source: options.source || 'attack' });
    if (target === 'enemy') state.stats.damage += loss;
  }
  return loss;
}

export function drawCards(state, count = 1) {
  const drawn = [];
  for (let index = 0; index < count && state.hand.length < HAND_LIMIT; index++) {
    if (!state.drawPile.length) {
      if (!state.discardPile.length) break;
      state.drawPile = shuffle(state.discardPile, state.rng);
      state.discardPile = [];
      state.stats.reshuffles++;
      emit(state, 'shuffle', { count: state.drawPile.length });
      narrate(state, 'The old cards return with the tide.');
      if (hasRelic(state, 'salt-pearl')) heal(state, 'player', 3);
    }
    const id = state.drawPile.pop();
    state.hand.push(id);
    drawn.push(id);
  }
  if (drawn.length) emit(state, 'deal', { count: drawn.length, cards: drawn });
  return drawn;
}

export function beginTurn(state) {
  if (state.screen !== 'duel') return false;
  state.phase = 'player';
  state.turn++;
  state.totalTurns++;
  state.maxEnergy = BASE_ENERGY;
  if (state.turn === 1 && hasRelic(state, 'dawn-oil')) state.maxEnergy++;
  state.energy = state.maxEnergy;
  state.player.block = state.turn > 1 && hasRelic(state, 'kelp-mantle')
    ? Math.floor(state.player.block / 2) : 0;
  state.resonance = emptyResonance();
  state.resonated = {};
  state.suitPlayed = emptyResonance();
  state.playedThisTurn = [];
  state.lastGale = null;
  state.attackPlayed = false;
  state.galeRefundUsed = false;
  state.favourDiscountUsed = false;
  const count = HAND_SIZE + (state.turn === 1 && hasRelic(state, 'gull-feather') ? 1 : 0);
  drawCards(state, count);
  refreshIntent(state);
  state.score = scoreRun(state);
  emit(state, 'turn', { turn: state.turn });
  emit(state, 'intent', { intent: { ...state.intent } });
  return true;
}

export function cardCost(state, idOrCard) {
  const card = getCard(idOrCard);
  if (!card) return Infinity;
  let cost = card.cost;
  if (hasRelic(state, 'brass-compass') && !state.favourDiscountUsed
    && card.suit === state.tide.favour) cost--;
  return Math.max(0, cost);
}

function effectAmount(state, card, effect) {
  let amount = effect.amount;
  if (effect.scale === 'suit') amount += state.suitPlayed[card.suit] * effect.factor;
  if (effect.scale === 'thorns') amount += state.player.thorns * effect.factor;
  if (['damage', 'block', 'heal'].includes(effect.type)) {
    amount = tidePower(state, card.suit, amount);
  }
  if (effect.type === 'damage') {
    if (hasRelic(state, 'iron-wick') && !state.attackPlayed) amount += 3;
    amount = attackAmount(amount, state.player, state.enemy);
  }
  if (effect.type === 'block' && state.player.frail) amount = Math.floor(amount * 0.75);
  return Math.max(0, amount);
}

export function previewCard(state, idOrCard) {
  const card = getCard(idOrCard);
  if (!card) return null;
  const effects = card.effects.map(effect => ({
    ...effect, amount: effectAmount(state, card, effect),
  }));
  return {
    ...card,
    cost: cardCost(state, card),
    value: effects[0]?.amount ?? card.value,
    effects,
    playable: state.screen === 'duel' && state.phase === 'player'
      && state.energy >= cardCost(state, card),
  };
}

function status(state, target, type, amount) {
  state[target][type] = Math.max(0, (state[target][type] || 0) + amount);
  emit(state, 'status', { target, status: type, amount });
}

function applyEffect(state, effect, amount, replayCard = null) {
  switch (effect.type) {
    case 'damage':
      for (let hit = 0; hit < (effect.hits || 1); hit++) {
        dealDamage(state, 'enemy', amount);
      }
      break;
    case 'block': gainBlock(state, 'player', amount); break;
    case 'heal': heal(state, 'player', amount); break;
    case 'draw': drawCards(state, amount); break;
    case 'energy':
      state.energy += amount;
      emit(state, 'energy', { amount });
      break;
    case 'weak':
    case 'vulnerable':
    case 'burn': status(state, 'enemy', effect.type, amount); break;
    case 'thorns': status(state, 'player', 'thorns', amount); break;
    case 'cleanse':
      state.player.weak = 0;
      state.player.frail = 0;
      state.player.vulnerable = 0;
      state.player.burn = 0;
      emit(state, 'cleanse');
      break;
    case 'replay':
      if (replayCard) {
        const card = CARDS[replayCard];
        emit(state, 'echo', { card: card.id, suit: card.suit });
        // Echoes grant effects only: no card moves, oil cost or resonance loop.
        for (const echoed of card.effects) {
          applyEffect(state, echoed, effectAmount(state, card, echoed));
        }
      }
      break;
    default: throw new Error(`Unimplemented effect: ${effect.type}`);
  }
}

export function playCard(state, index) {
  if (state.screen !== 'duel' || state.phase !== 'player'
    || !Number.isInteger(index) || index < 0 || index >= state.hand.length) return false;
  const id = state.hand[index];
  const card = CARDS[id];
  const cost = cardCost(state, card);
  if (state.energy < cost) {
    emit(state, 'illegal', { index });
    return false;
  }
  const previousGale = state.lastGale;
  const effects = card.effects.map(effect => ({ effect, amount: effectAmount(state, card, effect) }));
  state.hand.splice(index, 1);
  state.energy -= cost;
  if (card.suit === state.tide.favour) state.favourDiscountUsed = true;
  emit(state, 'play', { card: id, suit: card.suit, index, cost });
  for (const { effect, amount } of effects) applyEffect(state, effect, amount);
  if (card.kind === 'attack') state.attackPlayed = true;
  if (card.suit === 'ember' && hasRelic(state, 'coal-ring')) status(state, 'enemy', 'burn', 1);
  if (card.suit === 'gale' && hasRelic(state, 'storm-bottle') && !state.galeRefundUsed) {
    state.galeRefundUsed = true;
    state.energy++;
    emit(state, 'energy', { amount: 1 });
  }
  state.suitPlayed[card.suit]++;
  state.playedThisTurn.push(id);
  if (card.suit === 'gale') state.lastGale = id;
  (card.exhaust ? state.exhaustPile : state.discardPile).push(id);
  if (card.exhaust) emit(state, 'exhaust', { card: id });
  narrate(state, `${card.name}${card.exhaust ? ' burns away' : ' answers the tide'}.`);
  if (recordSuit(state, card.suit)) {
    state.stats.resonances++;
    emit(state, 'resonance', { suit: card.suit });
    narrate(state, `${card.suit.toUpperCase()} RESONANCE`);
    for (const effect of resonanceEffects(card.suit)) {
      applyEffect(state, effect, effect.amount, previousGale || id);
    }
  }
  refreshIntent(state);
  checkOutcome(state);
  state.score = scoreRun(state);
  return true;
}

function tickStatus(body, statuses) {
  for (const name of statuses) body[name] = Math.max(0, body[name] - 1);
}

export function endTurn(state) {
  if (state.screen !== 'duel' || state.phase !== 'player') return false;
  state.discardPile.push(...state.hand);
  state.hand = [];
  state.phase = 'enemy';
  tickStatus(state.player, ['weak', 'frail']);
  emit(state, 'enemyPlay', { intent: { ...state.intent } });
  return true;
}

export function resolveEnemyTurn(state) {
  if (state.screen !== 'duel' || state.phase !== 'enemy') return false;
  const intent = { ...state.intent };
  // The enemy's old guard expires now, after protecting it on your turn.
  state.enemy.block = 0;
  if (state.enemy.burn > 0) {
    dealDamage(state, 'enemy', state.enemy.burn, { bypass: true, source: 'burn' });
    state.enemy.burn--;
    if (checkOutcome(state)) return true;
  }
  switch (intent.type) {
    case 'attack':
      for (let hit = 0; hit < intent.hits; hit++) {
        dealDamage(state, 'player', intent.value);
        if (state.player.thorns > 0) {
          dealDamage(state, 'enemy', state.player.thorns, { bypass: true, source: 'thorns' });
        }
        if (state.player.hp <= 0 || state.enemy.hp <= 0) break;
      }
      if (intent.weak) status(state, 'player', 'weak', intent.weak);
      break;
    case 'block': gainBlock(state, 'enemy', intent.value); break;
    case 'buff':
      status(state, 'enemy', 'strength', intent.value);
      if (intent.block) gainBlock(state, 'enemy', intent.block);
      break;
    case 'charge': emit(state, 'charge', { amount: intent.nextAttack }); break;
    default: throw new Error(`Unknown intent: ${intent.type}`);
  }
  narrate(state, `${state.enemy.name}: ${intent.label}.`);
  tickStatus(state.enemy, ['weak', 'vulnerable']);
  tickStatus(state.player, ['vulnerable']);
  if (checkOutcome(state)) return true;
  state.tide = rotateTide(state.tide);
  beginTurn(state);
  return true;
}

export function scoreRun(state) {
  // A simple visible ledger rewards survival, time endured and found relics.
  return Math.max(0, state.player.hp) + state.totalTurns + state.relics.length;
}

export function checkOutcome(state) {
  if (state.screen !== 'duel') return false;
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.screen = 'defeat';
    state.phase = 'finished';
    state.score = scoreRun(state);
    emit(state, 'defeat', { score: state.score, wardenIndex: state.wardenIndex });
    return true;
  }
  if (state.enemy.hp > 0) return false;
  state.enemy.hp = 0;
  state.wardensDefeated = Math.max(state.wardensDefeated, state.wardenIndex + 1);
  state.phase = 'finished';
  narrate(state, WARDENS[state.wardenIndex].defeated);
  if (state.wardenIndex === WARDENS.length - 1) {
    state.screen = 'victory';
    state.score = scoreRun(state);
    emit(state, 'victory', { score: state.score });
  } else {
    state.screen = 'relic';
    state.relicChoices = sample(availableRelics(state), 3, state.rng).map(relic => relic.id);
    state.cardChoices = sample(rewardPool(), 3, state.rng).map(card => card.id);
    heal(state, 'player', 10);
    state.score = scoreRun(state);
    emit(state, 'wardenDefeated', { index: state.wardenIndex });
  }
  return true;
}

export function chooseRelic(state, index) {
  if (state.screen !== 'relic' || !Number.isInteger(index)) return false;
  const id = state.relicChoices[index];
  if (!RELICS[id] || state.relics.includes(id)) return false;
  state.relics.push(id);
  if (id === 'salt-heart') {
    state.player.maxHp += 10;
    heal(state, 'player', 10);
  }
  state.screen = 'card';
  state.score = scoreRun(state);
  emit(state, 'relic', { relic: id });
  return true;
}

export function chooseCard(state, index) {
  if (state.screen !== 'card' || !Number.isInteger(index)) return false;
  const id = state.cardChoices[index];
  if (!CARDS[id]) return false;
  state.deck.push(id);
  emit(state, 'cardReward', { card: id });
  return startDuel(state, state.wardenIndex + 1);
}

export function inspectRun(state) {
  return {
    seed: state.seed,
    randomState: state.rng.getState(),
    screen: state.screen,
    phase: state.phase,
    wardenIndex: state.wardenIndex,
    player: { ...state.player },
    enemy: { ...state.enemy },
    hand: [...state.hand],
    drawPile: [...state.drawPile],
    discardPile: [...state.discardPile],
    exhaustPile: [...state.exhaustPile],
    energy: state.energy,
    turn: state.turn,
    totalTurns: state.totalTurns,
    tide: { ...state.tide },
    relics: [...state.relics],
    resonance: { ...state.resonance },
    score: scoreRun(state),
  };
}

export function validateRun(state) {
  const errors = [];
  const allCards = [...state.hand, ...state.drawPile, ...state.discardPile, ...state.exhaustPile];
  if (allCards.some(id => !CARDS[id])) errors.push('Unknown card in duel');
  // The title owns a deck blueprint; cards enter physical piles at startDuel.
  const undealt = state.screen === 'title' && state.turn === 0;
  if (!undealt && allCards.length !== state.deck.length) errors.push('Cards were lost or duplicated');
  const count = items => items.reduce((out, id) => ({ ...out, [id]: (out[id] || 0) + 1 }), {});
  const actual = count(allCards);
  const expected = count(state.deck);
  if (!undealt && Object.keys(expected).some(id => expected[id] !== actual[id])) errors.push('Deck composition differs');
  if (state.hand.length > HAND_LIMIT) errors.push('Hand exceeds seven cards');
  if (state.energy < 0) errors.push('Negative lamp oil');
  if (state.player.hp < 0 || state.player.hp > state.player.maxHp) errors.push('Invalid player HP');
  if (state.enemy.hp < 0 || state.enemy.hp > state.enemy.maxHp) errors.push('Invalid warden HP');
  if (!SUIT_ORDER.includes(state.tide.favour)) errors.push('Unknown tide');
  return errors;
}
