// The duel's brass table, readable HUD, tide dial and both hands. Drawing only.
// All hit regions share the same coordinates as their painted controls.
import { CARDS } from './cards.js';
import { SUIT_ORDER, SUITS } from './config.js';
import { RELICS } from './relics.js';
import { cardCost, previewCard } from './state.js';
import { resonanceThreshold, tideModifier } from './tide.js';
import { paintWarden, paintLighthouse } from './paint-wardens.js';
import {
  drawCard, drawCardBack, suitShape, text, roundRect, compassStar,
  handLayout, cardValue, SUIT_INK,
} from './render-cards.js';

const TAU = Math.PI * 2;
const CREAM = '#F2E8D0';
const GOLD = '#D7B572';
const MUTED = '#9BB9C3';
const INK = '#061218';

function line(ctx, x1, y1, x2, y2, color = GOLD, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function smallCaps(ctx, label, x, y, size = 14, color = MUTED, align = 'left') {
  text(ctx, label, x, y, size, color, align, 700);
}

/** Copper-rimmed playing surface suspended over dark water. */
export function paintTableSurface(ctx, time = 0) {
  const sea = ctx.createLinearGradient(0, 0, 0, 720);
  sea.addColorStop(0, '#061218');
  sea.addColorStop(.5, '#102B37');
  sea.addColorStop(1, '#020B13');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.strokeStyle = '#31505D';
  ctx.lineWidth = 1;
  for (let row = 0; row < 25; row++) {
    const y = 185 + row * 24;
    ctx.globalAlpha = .2;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 12) {
      const yy = y + Math.sin(x * .018 + row * .8 + time * .00018) * (3 + row * .15);
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.shadowColor = '#000C';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 30;
  ctx.beginPath();
  ctx.ellipse(640, 442, 728, 363, 0, 0, TAU);
  ctx.fillStyle = '#0E2A3A';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#2A1D12';
  ctx.lineWidth = 27;
  ctx.stroke();
  ctx.strokeStyle = '#B58C4A';
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.strokeStyle = '#F4D994';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  const table = ctx.createRadialGradient(650, 330, 25, 640, 435, 680);
  table.addColorStop(0, '#1B4B60');
  table.addColorStop(.42, '#123747');
  table.addColorStop(1, '#0A1E2A');
  ctx.fillStyle = table;
  ctx.fillRect(0, 75, 1280, 645);
  // Deliberately subtle wood grain, drawn with stable trigonometric curves.
  ctx.strokeStyle = '#648F9320';
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    for (let y = 80; y <= 750; y += 10) {
      const x = i * 37 + Math.sin(y * .012 + i * 2) * 7;
      if (y === 80) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const lamp = ctx.createRadialGradient(355, 320, 0, 355, 320, 240);
  lamp.addColorStop(0, '#FFB3471F');
  lamp.addColorStop(1, '#FFB34700');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 80, 700, 640);
  ctx.restore();
  // Brass nails tell the table's scale without competing with the hands.
  for (let i = 0; i < 38; i++) {
    const angle = i / 38 * TAU;
    const x = 640 + Math.cos(angle) * 727;
    const y = 442 + Math.sin(angle) * 363;
    ctx.fillStyle = '#FFDF99';
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function paintBrand(ctx, state) {
  text(ctx, 'THE', 60, 37, 14, GOLD, 'left', 700);
  text(ctx, 'NINTH TIDE', 59, 72, 31, CREAM, 'left', 700, 'Georgia');
  line(ctx, 61, 86, 272, 86, '#B58C4A88');
  const names = ['GULL', 'BELL', 'TIDE'];
  for (let i = 0; i < 3; i++) {
    const x = 70 + i * 77;
    ctx.beginPath();
    ctx.arc(x, 111, 7, 0, TAU);
    ctx.fillStyle = i < state.wardenIndex ? '#FFD84A' : i === state.wardenIndex ? '#2AA8E0' : '#34515D';
    ctx.fill();
    if (i < 2) line(ctx, x + 11, 111, x + 62, 111, '#50707C');
    smallCaps(ctx, names[i], x - 10, 137, 11, i === state.wardenIndex ? CREAM : MUTED);
  }
}

function paintOpponentHand(ctx, state, view) {
  const count = 5;
  const cx = 935;
  for (let i = 0; i < count; i++) {
    const offset = i - 2;
    drawCardBack(ctx, cx + offset * 41, 109 + Math.abs(offset) * 6, {
      scale: .47,
      rotation: offset * .13,
    });
  }
  // A tidy dark plaque carries the enemy's name under the fanned hand.
  roundRect(ctx, 749, 179, 372, 52, 10);
  ctx.fillStyle = '#071822E8';
  ctx.fill();
  text(ctx, state.enemy.name || ['The Gull-Mother', 'The Bell Diver', 'The Ninth Tide'][state.wardenIndex], 936, 211, 25, CREAM, 'center', 700, 'Georgia');
  smallCaps(ctx, `WARDEN ${state.wardenIndex + 1} / 3`, 936, 254, 14, GOLD, 'center');
}

/** HP bars hold a large numeric readout; the trailing fill animates damage. */
function hpBar(ctx, x, y, w, h, current, max, options = {}) {
  const color = options.enemy ? '#E8454F' : '#4FE08A';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = options.enemy ? '#2A1014' : '#10261B';
  ctx.fill();
  ctx.save();
  ctx.clip();
  const target = Math.max(0, current / max);
  const tween = Math.max(target, (options.displayHp ?? current) / max);
  ctx.fillStyle = '#F7DA9A';
  ctx.fillRect(x, y, w * tween, h);
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, options.enemy ? '#FF6470' : '#70EBA0');
  fill.addColorStop(1, color);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w * target, h);
  ctx.fillStyle = '#FFFFFF20';
  ctx.fillRect(x, y + 2, w * target, 4);
  ctx.restore();
  ctx.strokeStyle = options.enemy ? '#ED8885' : '#77BA98';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.font = `900 ${h - 3}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#061218';
  ctx.lineWidth = 4;
  ctx.strokeText(`${current} / ${max}`, x + w / 2, y + h / 2 + 2);
  ctx.fillStyle = '#FFF8E3';
  ctx.fillText(`${current} / ${max}`, x + w / 2, y + h / 2 + 2);
  ctx.restore();
}

function paintIntent(ctx, state, view) {
  const intent = state.intent || { type: 'attack', value: 0, label: 'ATTACK' };
  const x = 546;
  const y = 69;
  const pulse = .7 + .3 * Math.sin(view.time * .004);
  ctx.save();
  ctx.shadowColor = '#FF5A36';
  ctx.shadowBlur = 10 + pulse * 12;
  roundRect(ctx, x, y, 160, 186, 14);
  ctx.fillStyle = '#2D2521';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#EE7150';
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRect(ctx, x + 7, y + 7, 146, 172, 9);
  ctx.strokeStyle = '#B18452';
  ctx.lineWidth = 1;
  ctx.stroke();
  smallCaps(ctx, 'NEXT MOVE', x + 80, y + 25, 14, '#D8C39D', 'center');
  const type = intent.type;
  ctx.strokeStyle = '#FFC866';
  ctx.fillStyle = '#FFC866';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (type === 'block' || type === 'defend') {
    ctx.beginPath();
    ctx.moveTo(x + 59, y + 46);
    ctx.lineTo(x + 101, y + 46);
    ctx.lineTo(x + 98, y + 70);
    ctx.quadraticCurveTo(x + 95, y + 84, x + 80, y + 90);
    ctx.quadraticCurveTo(x + 65, y + 84, x + 62, y + 70);
    ctx.closePath();
    ctx.stroke();
  } else if (type === 'charge' || type === 'buff') {
    compassStar(ctx, x + 80, y + 67, 28, '#FFC866', 6);
  } else {
    // Harpoon silhouette communicates an attack even when labels are thumbnail-small.
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 86);
    ctx.lineTo(x + 101, y + 44);
    ctx.moveTo(x + 81, y + 47);
    ctx.lineTo(x + 102, y + 44);
    ctx.lineTo(x + 99, y + 65);
    ctx.moveTo(x + 58, y + 68);
    ctx.lineTo(x + 78, y + 87);
    ctx.stroke();
  }
  const hits = intent.hits || 1;
  const value = intent.type === 'charge' ? intent.nextAttack : intent.value ?? intent.damage ?? intent.block ?? 0;
  text(ctx, hits > 1 ? `${value}×${hits}` : value, x + 80, y + 145, hits > 1 ? 51 : 64, '#FFF0B9', 'center', 900);
  smallCaps(ctx, type === 'attack' ? 'ATTACK' : String(intent.label || type).toUpperCase().replace(/\s+\d.*$/, ''), x + 80, y + 170, 20, '#FFC866', 'center');
  // The threat line ends above the player's life rather than passing through a hand.
  ctx.strokeStyle = '#E8795760';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.moveTo(546, 189);
  ctx.bezierCurveTo(481, 201, 491, 338, 436, 365);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function paintTideDial(ctx, state, view) {
  const tide = state.tide;
  const favour = tide.favour || 'tide';
  const next = tide.next || 'thorn';
  const cx = 641;
  const cy = 327;
  const r = 67;
  ctx.save();
  ctx.translate(cx, cy);
  // Dial doubles as the lamp's beam: the favored direction is always visible.
  const suitIndex = SUIT_ORDER.indexOf(favour);
  const angle = -Math.PI / 2 + suitIndex * Math.PI / 2;
  const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 123);
  glow.addColorStop(0, '#FFC86628');
  glow.addColorStop(1, '#FFC86600');
  ctx.fillStyle = glow;
  ctx.fillRect(-135, -135, 270, 270);
  ctx.beginPath();
  ctx.arc(0, 0, r + 7, 0, TAU);
  ctx.fillStyle = '#071B26';
  ctx.fill();
  ctx.strokeStyle = '#BB9B60';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * TAU;
    const outer = r + 1;
    const inner = r - (i % 4 === 0 ? 8 : 4);
    line(ctx, Math.cos(a) * inner, Math.sin(a) * inner, Math.cos(a) * outer, Math.sin(a) * outer, '#658896', 1);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 47, 0, TAU);
  ctx.strokeStyle = '#2EC4D6';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#FFC86640';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 61, angle - .52, angle + .52);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 2;
    suitShape(ctx, SUIT_ORDER[i], Math.cos(a) * 47, Math.sin(a) * 47, i === suitIndex ? 29 : 18, { stroke: '#061218', lineWidth: 2 });
  }
  suitShape(ctx, favour, 0, 0, 35, { stroke: '#FFF3C4', lineWidth: 2 });
  ctx.restore();
  smallCaps(ctx, 'TIDE TABLE', 734, 279, 12, GOLD, 'center');
  text(ctx, `${favour.toUpperCase()} +${tideModifier(state, favour)}`, cx, 427, 19, SUIT_INK[favour], 'center', 800);
  const ebb = tide.ebb || SUITS[favour].opposite;
  smallCaps(ctx, `${ebb.toUpperCase()} −1`, cx, 449, 14, MUTED, 'center');
  smallCaps(ctx, 'NEXT', 751, 314, 13, MUTED, 'center');
  suitShape(ctx, next, 751, 345, 29, { stroke: '#BCDADE', lineWidth: 1.5 });
  text(ctx, '→', 710, 352, 29, GOLD, 'center', 600);
}

function oilFlame(ctx, x, y, active, time, index) {
  ctx.save();
  ctx.translate(x, y);
  if (active) {
    ctx.shadowColor = '#FFC866';
    ctx.shadowBlur = 19;
  }
  ctx.strokeStyle = active ? '#FFC866' : '#547382';
  ctx.fillStyle = active ? '#FFD84A' : '#193543';
  ctx.lineWidth = 2;
  const flicker = active ? Math.sin(time * .007 + index) * 2 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -23 + flicker);
  ctx.bezierCurveTo(19, 0, 19, 16, 0, 17);
  ctx.bezierCurveTo(-19, 16, -19, 0, 0, -23 + flicker);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  if (active) {
    ctx.fillStyle = '#FFF6CF';
    ctx.beginPath();
    ctx.ellipse(0, 6, 5, 9, 0, 0, TAU);
    ctx.fill();
  }
  line(ctx, -16, 22, 16, 22, '#C8A565', 3);
  ctx.restore();
}

function paintOil(ctx, state, view) {
  smallCaps(ctx, 'LAMP OIL', 62, 290, 15, GOLD);
  for (let i = 0; i < Math.max(3, state.maxEnergy); i++) oilFlame(ctx, 80 + i * 44, 326, i < state.energy, view.time, i);
  text(ctx, `${state.energy}/${state.maxEnergy}`, 223, 341, 36, '#FFDA78', 'left', 800);
  const leadingSuit = SUIT_ORDER.reduce((best, suit) =>
    state.resonance[suit] > state.resonance[best] ? suit : best, state.tide.favour);
  const threshold = resonanceThreshold(state);
  const count = Math.min(threshold, state.resonance[leadingSuit]);
  smallCaps(ctx, `${leadingSuit.toUpperCase()} ${count}/${threshold}`, 371, 290, 15, SUIT_INK[leadingSuit], 'center');
  for (let i = 0; i < threshold; i++) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(329 + i * 39, 326, 14, 0, TAU);
    ctx.fillStyle = i < count ? SUIT_INK[leadingSuit] : '#0A222D';
    ctx.strokeStyle = i < count ? '#FFF3D8' : '#5B7B8C';
    ctx.lineWidth = 2;
    if (i < count) {
      ctx.shadowColor = SUIT_INK[leadingSuit];
      ctx.shadowBlur = 12;
    } else if (i === count && count > 0) {
      ctx.globalAlpha = .65 + Math.sin(view.time * .004) * .25;
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function paintResonance(ctx, state, view) {
  const threshold = resonanceThreshold(state);
  smallCaps(ctx, 'RESONANCE', 61, 193, 15, GOLD);
  SUIT_ORDER.forEach((suit, index) => {
    const x = 77 + index * 100;
    const count = state.resonance[suit] || 0;
    suitShape(ctx, suit, x, 226, 27, { lineWidth: 2 });
    smallCaps(ctx, `${Math.min(count, threshold)}/${threshold}`, x + 22, 232, 19, count ? CREAM : MUTED);
    for (let i = 0; i < threshold; i++) {
      ctx.beginPath();
      ctx.arc(x - 13 + i * 15, 254, 5, 0, TAU);
      ctx.fillStyle = i < count ? SUIT_INK[suit] : '#09202B';
      ctx.fill();
      ctx.strokeStyle = i < count ? '#E9EACB' : '#496571';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  });
  // Played same-suit cards become little pearls threaded on the tabletop.
  const litSuit = SUIT_ORDER.find(s => state.resonance[s] >= 2);
  if (litSuit) {
    ctx.save();
    ctx.strokeStyle = SUIT_INK[litSuit] + 'B0';
    ctx.lineWidth = 2;
    ctx.shadowColor = SUIT_INK[litSuit];
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(515, 342);
    ctx.quadraticCurveTo(519, 273, 572, 285);
    ctx.stroke();
    suitShape(ctx, litSuit, 515, 342, 21, { stroke: '#E5ECDE', lineWidth: 1 });
    suitShape(ctx, litSuit, 555, 283, 21, { stroke: '#E5ECDE', lineWidth: 1 });
    ctx.restore();
  }
}

function paintPiles(ctx, state, view, regions) {
  for (const [name, count, x] of [
    ['DRAW', state.drawPile.length, 1133],
    ['DISCARD', state.discardPile.length, 1220],
  ]) {
    for (let i = 3; i >= 0; i--) {
      drawCardBack(ctx, x + i * 1.5, 324 + i * 2, { scale: .33, rotation: name === 'DRAW' ? -.07 : .07 });
    }
    ctx.beginPath();
    ctx.arc(x, 328, 23, 0, TAU);
    ctx.fillStyle = '#071822';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, count, x, 339, 29, CREAM, 'center', 800);
    smallCaps(ctx, name, x, 391, 12, MUTED, 'center');
    regions.push({ id: name.toLowerCase(), x: x - 35, y: 273, w: 70, h: 127 });
  }
  if (state.exhaustPile.length) smallCaps(ctx, `${state.exhaustPile.length} EXHAUSTED`, 1176, 418, 12, '#DF9C6E', 'center');
}

function paintStatus(ctx, entity, x, y, enemy = false) {
  const statuses = [];
  if (entity.block) statuses.push({ label: `${entity.block} BLOCK`, color: '#A8D5FF' });
  if (entity.burn) statuses.push({ label: `${entity.burn} BURN`, color: '#FF946D' });
  if (entity.weak) statuses.push({ label: `${entity.weak} WEAK`, color: '#C5A9F7' });
  if (entity.vulnerable) statuses.push({ label: `${entity.vulnerable} EXPOSED`, color: '#FFCC76' });
  if (entity.thorns) statuses.push({ label: `${entity.thorns} THORNS`, color: '#88DF78' });
  if (entity.strength) statuses.push({ label: `+${entity.strength} MIGHT`, color: '#FF9E7C' });
  let offset = 0;
  for (const status of statuses.slice(0, 4)) {
    ctx.font = '700 13px sans-serif';
    const w = ctx.measureText(status.label).width + 18;
    roundRect(ctx, x + offset, y, w, 25, 6);
    ctx.fillStyle = '#061218E6';
    ctx.fill();
    ctx.strokeStyle = status.color + '88';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, status.label, x + offset + w / 2, y + 18, 13, status.color, 'center', 700);
    offset += w + 7;
  }
}

export function paintButton(ctx, label, region, view, options = {}) {
  const hover = view.hoverId === region.id;
  ctx.save();
  roundRect(ctx, region.x, region.y, region.w, region.h, 12);
  const fill = ctx.createLinearGradient(0, region.y, 0, region.y + region.h);
  fill.addColorStop(0, options.disabled ? '#34454D' : hover ? '#FFE4A0' : '#E9C87F');
  fill.addColorStop(1, options.disabled ? '#20313A' : '#C99A49');
  ctx.fillStyle = fill;
  ctx.shadowColor = options.disabled ? '#0005' : '#FFC86633';
  ctx.shadowBlur = hover ? 22 : 10;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#FFE9B6';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, region.x + region.w / 2, region.y + region.h / 2 + 8, options.size || 24, options.disabled ? '#9BB2BA' : '#261F16', 'center', 900);
  ctx.restore();
}

function paintRelicShelf(ctx, state, view, regions) {
  if (!state.relics.length) {
    smallCaps(ctx, 'KEEP THE LIGHT.', 60, 463, 12, '#90A8AC');
    smallCaps(ctx, 'OUTLAST THE SEA.', 60, 480, 12, '#90A8AC');
    return;
  }
  smallCaps(ctx, 'YOUR RELICS', 61, 449, 12, GOLD);
  state.relics.forEach((id, i) => {
    const x = 81 + i * 52;
    const region = { id: `relic-${id}`, x: x - 21, y: 460, w: 42, h: 42 };
    roundRect(ctx, region.x, region.y, 42, 42, 9);
    ctx.fillStyle = view.hoverId === region.id ? '#36515A' : '#0A1C25';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1;
    ctx.stroke();
    compassStar(ctx, x, 481, 14, RELICS[id]?.color || GOLD, 4 + i);
    regions.push(region);
  });
}

/** Hand fan is raised on hover; a hovered face draws last so the whole face is inspectable. */
function paintHand(ctx, state, view) {
  const layout = handLayout(state.hand.length, view.hoverCard);
  const order = layout.filter(p => p.index !== view.hoverCard);
  if (layout[view.hoverCard]) order.push(layout[view.hoverCard]);
  for (const position of order) {
    const i = position.index;
    const id = state.hand[i];
    const card = CARDS[id];
    const dealtAt = view.dealStarted ?? -10000;
    const delay = i * 80;
    const t = view.frozen ? 1 : Math.min(1, Math.max(0, (view.time - dealtAt - delay) / 430));
    const ease = 1 - Math.pow(1 - t, 3);
    const x = 1140 + (position.x - 1140) * ease;
    const y = 323 + (position.y - 323) * ease;
    const scale = position.scale * (.36 + .64 * ease);
    const shake = view.illegalIndex === i && view.time < view.illegalUntil ? Math.sin(view.time * .075) * 8 : 0;
    if (t < .45) {
      drawCardBack(ctx, x, y, { scale: scale * Math.max(.1, Math.cos(t * Math.PI)), rotation: position.rotation });
    } else {
      const valuePreview = previewCard(state, card);
      drawCard(ctx, card, x + shake, y, {
        scale,
        rotation: position.rotation,
        glow: i === view.hoverCard || state.tide.favour === card.suit,
        favoured: state.tide.favour === card.suit,
        favourBonus: tideModifier(state, card.suit),
        cost: cardCost(state, card),
        value: typeof valuePreview === 'number' ? valuePreview : valuePreview?.value ?? cardValue(card),
        disabled: cardCost(state, card) > state.energy,
        illegal: view.illegalIndex === i && view.time < view.illegalUntil,
        key: String(i + 1),
      });
    }
  }
  return layout;
}

/** A mid-play face uses the same card renderer as the hand; no special screenshot art. */
export function paintFlyingCard(ctx, animation, view) {
  if (!animation) return;
  const t = view.frozen ? animation.progress ?? .7 : Math.min(1, (view.time - animation.started) / 510);
  if (t >= 1 && !view.frozen) return;
  const ease = 1 - Math.pow(1 - t, 3);
  const from = animation.from || { x: 770, y: 570 };
  const to = animation.to || { x: 893, y: 313 };
  const x = from.x + (to.x - from.x) * ease;
  const y = from.y + (to.y - from.y) * ease - Math.sin(t * Math.PI) * 35;
  const card = CARDS[animation.cardId];
  if (!card) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = SUIT_INK[card.suit] + '70';
  ctx.shadowColor = SUIT_INK[card.suit];
  ctx.shadowBlur = 17;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(from.x + 15, 421);
  ctx.bezierCurveTo(1020, 445, x + 68, y + 80, x, y);
  ctx.stroke();
  ctx.restore();
  drawCard(ctx, card, x, y, {
    scale: view.frozen ? .82 : .65 + Math.sin(t * Math.PI) * .28,
    rotation: -.12 + .09 * ease,
    glow: true,
    alpha: view.frozen ? 1 : t > .82 ? (1 - t) / .18 : 1,
  });
  if (view.frozen) {
    roundRect(ctx, 925, 220, 182, 27, 8);
    ctx.fillStyle = '#082531';
    ctx.fill();
    smallCaps(ctx, 'PLAYING · +2 TIDE', 1016, 239, 14, '#74D8FF', 'center');
  }
}

function paintDeckOverlay(ctx, state, kind, view) {
  ctx.fillStyle = '#020B13E8';
  ctx.fillRect(0, 0, 1280, 720);
  const pile = kind === 'draw' ? state.drawPile : state.discardPile;
  text(ctx, kind === 'draw' ? 'THE DRAW PILE' : 'THE DISCARD', 640, 73, 36, CREAM, 'center', 700, 'Georgia');
  smallCaps(ctx, kind === 'draw' ? 'CARDS SHOWN BY SUIT · ORDER HIDDEN' : 'THESE CARDS RETURN WHEN YOUR DECK RESHUFFLES', 640, 106, 16, MUTED, 'center');
  const sorted = [...pile].sort();
  sorted.slice(0, 18).forEach((id, i) => {
    const col = i % 9;
    const row = Math.floor(i / 9);
    drawCard(ctx, id, 128 + col * 128, 245 + row * 227, { scale: .61 });
  });
  if (!pile.length) text(ctx, 'Only salt and silence.', 640, 350, 30, MUTED, 'center', 400, 'Georgia');
  if (pile.length > 18) smallCaps(ctx, `+ ${pile.length - 18} MORE CARDS`, 640, 653, 16, MUTED, 'center');
  const button = { id: 'close-pile', x: 1005, y: 641, w: 195, h: 49 };
  paintButton(ctx, 'RETURN  ·  ESC', button, view, { size: 17 });
  return [button];
}

export function paintTooltip(ctx, state, view) {
  if (view.hoverId?.startsWith('relic-')) {
    const relic = RELICS[view.hoverId.slice(6)];
    if (!relic) return;
    roundRect(ctx, 54, 511, 295, 110, 10);
    ctx.fillStyle = '#071822F5';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, relic.name, 70, 538, 19, GOLD, 'left', 800);
    const words = (relic.description || (Array.isArray(relic.text) ? relic.text.join(' ') : relic.text) || '').split(' ');
    let line = '';
    let row = 0;
    for (const word of words) {
      if ((line + word).length > 32) {
        text(ctx, line, 70, 565 + row * 21, 15, CREAM);
        row++;
        line = '';
      }
      line += word + ' ';
    }
    text(ctx, line, 70, 565 + row * 21, 15, CREAM);
  }
}

/** Public draw entry: world in, pixels and hit regions out. */
export function renderTable(ctx, state, view) {
  const regions = [];
  paintTableSurface(ctx, view.time);
  paintBrand(ctx, state);
  // Small scenic lamp is a source for the warm beam, rather than a floating UI glow.
  paintLighthouse(ctx, 326, 215, 130, { lit: true, beam: false, time: view.time / 1000 });
  ctx.save();
  const beam = ctx.createLinearGradient(333, 112, 766, 620);
  beam.addColorStop(0, '#FFC86635');
  beam.addColorStop(1, '#FFC86600');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(326, 99);
  ctx.lineTo(956, 548);
  ctx.lineTo(669, 684);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  paintWarden(ctx, state.wardenIndex, 442, 139, 147, { time: view.time / 1000 });
  paintOpponentHand(ctx, state, view);
  hpBar(ctx, 360, 14, 560, 50, state.enemy.hp, state.enemy.maxHp, {
    enemy: true,
    displayHp: view.enemyDisplayHp,
  });
  paintStatus(ctx, state.enemy, 760, 265, true);
  paintIntent(ctx, state, view);
  paintTideDial(ctx, state, view);
  paintOil(ctx, state, view);
  paintResonance(ctx, state, view);
  smallCaps(ctx, 'LAMPLIGHTER', 61, 359, 13, MUTED);
  hpBar(ctx, 60, 368, 375, 43, state.player.hp, state.player.maxHp, { displayHp: view.playerDisplayHp });
  paintStatus(ctx, state.player, 61, 419);
  paintPiles(ctx, state, view, regions);
  paintRelicShelf(ctx, state, view, regions);
  smallCaps(ctx, `TURN ${state.turn}`, 1155, 461, 17, GOLD, 'center');
  const end = { id: 'end-turn', x: 1080, y: 480, w: 168, h: 77 };
  paintButton(ctx, state.phase === 'enemy' ? 'WARDEN…' : 'END TURN', end, view, { disabled: state.phase === 'enemy', size: 22 });
  regions.push(end);
  smallCaps(ctx, 'E / SPACE', 1164, 581, 14, MUTED, 'center');
  const layout = paintHand(ctx, state, view);
  paintFlyingCard(ctx, view.flyingCard, view);
  const menu = { id: 'pause', x: 1183, y: 20, w: 62, h: 37 };
  roundRect(ctx, menu.x, menu.y, menu.w, menu.h, 7);
  ctx.fillStyle = '#0A1F2A';
  ctx.fill();
  text(ctx, 'Ⅱ', 1214, 46, 23, GOLD, 'center', 700);
  regions.push(menu);
  const help = { id: 'help', x: 61, y: 631, w: 118, h: 35 };
  smallCaps(ctx, 'H  FIELD GUIDE', 61, 653, 13, MUTED);
  regions.push(help);
  smallCaps(ctx, '1–7 PLAY', 60, 686, 12, MUTED);
  smallCaps(ctx, view.muted ? 'M  SOUND OFF' : 'M  SOUND ON', 1165, 624, 12, MUTED, 'center');
  // This depth seal occupies its own right-hand space beyond the hand's safe edge.
  roundRect(ctx, 840, 670, 412, 31, 15);
  ctx.fillStyle = '#061722F5';
  ctx.fill();
  ctx.strokeStyle = '#8B764E';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, '3 WARDENS · 36 CARDS · 12 RELICS', 1046, 691, 20, '#D9CBA8', 'center', 700);
  paintTooltip(ctx, state, view);
  if (view.pile) return { regions: paintDeckOverlay(ctx, state, view.pile, view), layout: [] };
  return { regions, layout };
}
