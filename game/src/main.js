// THE NINTH TIDE — browser composition, one animation clock and command dispatch.
// Rules live in state.js; renderers never decide damage, rewards or outcomes.
import { BEST_KEY } from './config.js';
import {
  createRun, startRun, playCard, endTurn, resolveEnemyTurn,
  chooseRelic, chooseCard, drainEvents, inspectRun,
} from './state.js';
import { CARDS } from './cards.js';
import { renderTable } from './render-table.js';
import { renderScreen, renderOverlay } from './render-screens.js';
import { cardContains, handLayout, roundRect, text } from './render-cards.js';
import { bindInput, inRegion } from './input.js';
import { Effects } from './effects.js';
import { Audio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d', { alpha: false });
const audio = new Audio();
let state = createRun(params.get('seed') || '7');
let fx = new Effects(state.seed);
let best = readBest();
let now = 0;
let previous = null;
let regions = [];
let layout = [];
let overlay = null;
let pile = null;
let hoverId = '';
let hoverCard = -1;
let flyingCard = null;
let enemyStarted = null;
let lastScreen = 'title';
let focusedChoice = 0;
let frozen = Boolean(shotName);
let shotView = {};

function readBest() {
  try {
    const value = Number(globalThis.localStorage.getItem(BEST_KEY));
    return Number.isFinite(value) && value >= 0 ? value : 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  if (state.score <= best) return;
  best = state.score;
  try {
    globalThis.localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // Storage may be disabled. The current visit still remembers its best.
  }
}

function announce(message) {
  status.textContent = message;
}

/** Consume each rules event once, after the entire command is atomic. */
function consumeEvents() {
  const events = drainEvents(state);
  fx.consume(events, state, now);
  for (const sound of fx.drainSounds()) audio.play(sound);
  for (const event of events) {
    if (event.type === 'duel') {
      fx.syncHp(state, true);
      enemyStarted = null;
    }
    if (event.type === 'hit' && event.target === 'player') {
      announce(`The warden deals ${event.amount}. ${state.player.hp} health remains.`);
    }
    if (event.type === 'resonance') announce(`${event.suit} resonance!`);
    if (event.type === 'illegal') announce('Not enough lamp oil for that card.');
  }
  if (state.screen !== lastScreen) {
    hoverCard = -1;
    hoverId = '';
    focusedChoice = 0;
    if (state.screen !== 'duel') flyingCard = null;
    if (state.screen === 'relic' || state.screen === 'card') fx.clear();
    const descriptions = {
      duel: `Warden ${state.wardenIndex + 1}: ${state.enemy.name}. ${state.intent.label}. Your turn.`,
      relic: 'Warden defeated. Choose one of three relics with a click or keys 1, 2, 3.',
      card: 'Choose a card to add permanently to your deck.',
      victory: `The lamp holds. Victory! Score ${state.score}.`,
      defeat: `The tide takes the lamp. Reached warden ${state.wardenIndex + 1}. Score ${state.score}.`,
    };
    announce(descriptions[state.screen] || 'The Ninth Tide. Light the lamp to begin.');
    lastScreen = state.screen;
    if (state.screen === 'victory' || state.screen === 'defeat') saveBest();
  }
}

function start() {
  frozen = false;
  overlay = null;
  pile = null;
  flyingCard = null;
  fx.clear();
  startRun(state);
  consumeEvents();
  fx.syncHp(state, true);
  announce(`The lamp is lit. ${state.enemy.name} approaches. ${state.intent.label}.`);
}

function play(index) {
  if (overlay || pile || state.screen !== 'duel' || state.phase !== 'player') return;
  const id = state.hand[index];
  const from = layout[index] || handLayout(state.hand.length)[index];
  if (playCard(state, index)) {
    flyingCard = {
      cardId: id,
      from: from ? { x: from.x, y: from.y } : { x: 620, y: 580 },
      started: now,
    };
    hoverCard = -1;
    announce(`${CARDS[id].name}. ${state.energy} lamp oil remains.`);
  }
  consumeEvents();
}

function finishTurn() {
  if (overlay || pile || !endTurn(state)) return;
  enemyStarted = now;
  flyingCard = null;
  hoverCard = -1;
  consumeEvents();
  announce(`${state.enemy.name} plays ${state.intent.label}.`);
}

function choose(index) {
  if (state.screen === 'relic') chooseRelic(state, index);
  else if (state.screen === 'card') chooseCard(state, index);
  consumeEvents();
}

function command(id) {
  audio.unlock();
  if (id === 'start' || id === 'retry') start();
  else if (id === 'end-turn') finishTurn();
  else if (id === 'help') {
    overlay = 'help';
    pile = null;
    audio.play('block');
  } else if (id === 'pause') overlay = 'pause';
  else if (id === 'resume' || id === 'close') overlay = null;
  else if (id === 'title') {
    state.screen = 'title';
    lastScreen = 'title';
    overlay = null;
    pile = null;
    flyingCard = null;
    enemyStarted = null;
    fx.clear();
    announce('Returned to shore. Light the lamp to start a new voyage.');
  } else if (id.startsWith('choice-')) choose(Number(id.slice(7)));
  else if (id === 'draw' || id === 'discard') pile = id;
  else if (id === 'close-pile') pile = null;
  hoverId = '';
  hoverCard = -1;
}

function updateHover(point) {
  const previousHover = hoverCard;
  hoverId = '';
  hoverCard = -1;
  for (let i = regions.length - 1; i >= 0; i--) {
    if (inRegion(point, regions[i])) {
      hoverId = regions[i].id;
      break;
    }
  }
  if (!overlay && !pile && state.screen === 'duel' && state.phase === 'player' && !hoverId) {
    const positions = handLayout(state.hand.length, previousHover);
    if (previousHover >= 0 && positions[previousHover] && cardContains(point, positions[previousHover])) {
      hoverCard = previousHover;
      canvas.style.cursor = 'pointer';
      return;
    }
    for (let i = positions.length - 1; i >= 0; i--) {
      if (cardContains(point, positions[i])) {
        hoverCard = i;
        break;
      }
    }
  }
  canvas.style.cursor = hoverId || hoverCard >= 0 ? 'pointer' : 'default';
}

function escape() {
  if (pile) pile = null;
  else if (overlay) overlay = null;
  else if (['duel', 'relic', 'card'].includes(state.screen)) overlay = 'pause';
  else if (state.screen !== 'title') command('title');
}

function onKey(key) {
  audio.unlock();
  if (key === 'm') { audio.toggle(); return; }
  if (key === 'escape') { escape(); return; }
  if (key === 'h') { overlay = overlay === 'help' ? null : 'help'; pile = null; return; }
  if (overlay) {
    if (key === 'enter' || key === ' ') overlay = null;
    return;
  }
  if (pile) { if (key === 'enter' || key === ' ') pile = null; return; }
  const number = Number(key);
  if (number >= 1 && number <= 7) {
    if (state.screen === 'duel') play(number - 1);
    else if (number <= 3) choose(number - 1);
    return;
  }
  if (key === 'arrowleft' || key === 'arrowright') {
    const direction = key === 'arrowleft' ? -1 : 1;
    if (state.screen === 'duel') {
      hoverCard = (hoverCard + direction + state.hand.length) % state.hand.length;
    } else {
      focusedChoice = (focusedChoice + direction + 3) % 3;
      hoverId = `choice-${focusedChoice}`;
    }
    return;
  }
  if (key === 'enter' && hoverCard >= 0) { play(hoverCard); return; }
  if (key === 'enter' && (state.screen === 'relic' || state.screen === 'card')) { choose(focusedChoice); return; }
  if (key === 'e' || key === ' ') {
    if (state.screen === 'duel') finishTurn();
    else if (['title', 'victory', 'defeat'].includes(state.screen)) start();
  } else if (key === 'enter' && state.screen === 'title') start();
}

/** The face-up intent flies into the centre before the enemy's damage resolves. */
function paintEnemyAction() {
  if (state.phase !== 'enemy' || enemyStarted === null) return;
  const progress = Math.min(1, (now - enemyStarted) / 500);
  const ease = 1 - Math.pow(1 - progress, 3);
  const x = 935 - 290 * ease;
  const y = 105 + 205 * ease;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.12 + progress * .12);
  ctx.shadowColor = '#FF5A3666';
  ctx.shadowBlur = 28;
  roundRect(ctx, -105, -97, 210, 194, 14);
  ctx.fillStyle = '#302722';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#F68A59';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'WARDEN PLAYS', 0, -57, 16, '#F6C780', 'center', 700);
  text(ctx, state.intent.type.toUpperCase(), 0, -18, 25, '#FFF1CA', 'center', 900);
  const value = state.intent.type === 'charge' ? state.intent.nextAttack : state.intent.value;
  text(ctx, state.intent.hits > 1 ? `${value}×${state.intent.hits}` : value, 0, 49, 61, '#FFC866', 'center', 900);
  ctx.restore();
}

function view() {
  return {
    time: now, frozen, hoverId, hoverCard,
    best: frozen ? 0 : best,
    muted: frozen ? false : audio.muted,
    pile, flyingCard,
    dealStarted: fx.dealStarted,
    illegalIndex: fx.illegalIndex,
    illegalUntil: fx.illegalUntil,
    playerDisplayHp: fx.playerHp,
    enemyDisplayHp: fx.enemyHp,
    ...shotView,
  };
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 1280, 720);
  ctx.save();
  if (!frozen && !overlay) ctx.translate(fx.shake.x, fx.shake.y);
  const v = view();
  if (state.screen === 'duel') {
    const result = renderTable(ctx, state, v);
    regions = result.regions;
    layout = result.layout;
    if (!pile) paintEnemyAction();
  } else {
    regions = renderScreen(ctx, state, { ...v, time: now / 1000 });
    layout = [];
  }
  if (!pile && !overlay) fx.render(ctx, now);
  if (overlay) {
    regions = renderOverlay(ctx, state, { ...v, time: now / 1000 }, overlay);
    layout = [];
  }
  ctx.restore();
}

function frame(timestamp) {
  const dt = previous === null ? 0 : Math.min(60, timestamp - previous);
  previous = timestamp;
  if (!overlay && !pile) {
    now += dt;
    fx.update(dt, now);
    if (state.screen === 'duel' && state.phase === 'enemy' && enemyStarted !== null && now - enemyStarted > 1100) {
      resolveEnemyTurn(state);
      enemyStarted = null;
      consumeEvents();
    }
    if (flyingCard && now - flyingCard.started > 550) flyingCard = null;
  }
  draw();
  requestAnimationFrame(frame);
}

if (shotName) {
  const staged = stageShot(shotName, state);
  shotView = staged.view || {};
  now = staged.time || 4200;
  flyingCard = shotView.flyingCard || null;
  fx.syncHp(state, true);
  drainEvents(state);
  draw();
  window.__ninthtide = { ready: true, snapshot: () => inspectRun(state) };
} else {
  bindInput(canvas, {
    pointerMove: updateHover,
    pointerLeave() { hoverCard = -1; hoverId = ''; },
    pointerDown(point) {
      audio.unlock();
      updateHover(point);
      if (hoverId) command(hoverId);
      else if (hoverCard >= 0) play(hoverCard);
    },
    key: onKey,
    blur() {
      if (state.screen === 'duel' && !overlay) overlay = 'pause';
    },
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === 'duel') overlay = 'pause';
  });
  announce('The Ninth Tide. Light the lamp to begin. H opens the field guide.');
  window.__ninthtide = { ready: true, snapshot: () => inspectRun(state) };
  requestAnimationFrame(frame);
}
