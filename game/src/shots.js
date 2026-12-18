// Reproducible screenshot fixtures. These are ordinary runs and ordinary commands;
// only initial fixture values and the animation clock are staged. No extra art path.
import { STARTER_DECK } from './cards.js';
import {
  startRun, startDuel, playCard, checkOutcome, chooseRelic, chooseCard,
  endTurn, resolveEnemyTurn, scoreRun, drainEvents,
} from './state.js';
import { createTide } from './tide.js';
import { refreshIntent } from './ai.js';

function arrangeHand(state, ids, nextCards = []) {
  const available = [...state.deck];
  for (const id of [...ids, ...nextCards]) {
    const index = available.indexOf(id);
    if (index < 0) throw new Error(`Shot asks for absent card: ${id}`);
    available.splice(index, 1);
  }
  state.hand = [...ids];
  state.drawPile = [...available, ...nextCards.slice().reverse()];
  state.discardPile = [];
  state.exhaustPile = [];
}

function cover(state) {
  startRun(state);
  state.relics = ['salt-pearl'];
  state.deck = [...STARTER_DECK, 'deep-listen'];
  state.wardensDefeated = 1;
  startDuel(state, 1);
  state.turn = 7;
  state.totalTurns = 13;
  state.tide = createTide(1);
  arrangeHand(state,
    ['sea-glass', 'deep-listen', 'lamp-strike', 'breakwater', 'briar-cut'],
    ['mending-rain', 'gust']);
  // Two genuine Tide plays leave two lit pips, five hand cards and two oil.
  playCard(state, 0);
  playCard(state, 0);
  state.hand = ['lamp-strike', 'breakwater', 'mending-rain', 'briar-cut', 'gust'];
  state.player.hp = 38;
  state.player.block = 0;
  state.enemy.hp = 31;
  state.enemy.weak = 0;
  refreshIntent(state);
  state.score = scoreRun(state);
  return {
    time: 4200,
    view: {
      hoverCard: -1,
      flyingCard: {
        cardId: 'deep-listen', progress: .73,
        from: { x: 800, y: 575 }, to: { x: 1015, y: 375 },
      },
    },
  };
}

function victory(state) {
  startRun(state);
  for (let index = 0; index < 3; index++) {
    state.enemy.hp = 0;
    if (index === 2) {
      state.player.hp = 43;
      state.totalTurns = 18;
    }
    checkOutcome(state);
    if (index < 2) {
      chooseRelic(state, 0);
      chooseCard(state, 0);
    }
  }
  state.score = scoreRun(state);
  return { time: 4200, view: {} };
}

function defeat(state) {
  startRun(state);
  state.relics = ['salt-pearl'];
  state.wardensDefeated = 1;
  startDuel(state, 1);
  state.player.hp = 9;
  state.totalTurns = 11;
  endTurn(state);
  resolveEnemyTurn(state);
  return { time: 4200, view: {} };
}

export function stageShot(name, state) {
  let result;
  if (name === 'cover') result = cover(state);
  else if (name === 'victory') result = victory(state);
  else if (name === 'defeat') result = defeat(state);
  else result = { time: 4200, view: {} };
  drainEvents(state);
  return result;
}
