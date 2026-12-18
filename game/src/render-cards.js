// Card faces, suit geometry and nautical engravings. No game state is mutated here.
// A face is always 190 × 270 logical pixels; callers transform it as a single object.
import { CARDS } from './cards.js';

export const CARD_WIDTH = 190;
export const CARD_HEIGHT = 270;
export const SUIT_INK = {
  ember: '#FF5A36',
  tide: '#2AA8E0',
  thorn: '#58C23A',
  gale: '#A66BFF',
};
const INK = '#2B1F14';
const PAPER = '#F2E8D0';
const GOLD = '#FFD84A';
const TAU = Math.PI * 2;

/** Rounded canvas path shared by the UI; always starts a fresh path. */
export function roundRect(ctx, x, y, w, h, r = 12) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function text(ctx, label, x, y, size = 20, color = PAPER, align = 'left', weight = 500, family = 'sans-serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(label), x, y);
}

/** Shape and color encode each suit redundantly, including in monochrome. */
export function suitShape(ctx, suit, x, y, size, options = {}) {
  const half = size / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = options.color || SUIT_INK[suit] || GOLD;
  ctx.strokeStyle = options.stroke || INK;
  ctx.lineWidth = options.lineWidth ?? 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (suit === 'ember') {
    ctx.moveTo(0, -half);
    ctx.lineTo(half, half * .85);
    ctx.lineTo(-half, half * .85);
    ctx.closePath();
  } else if (suit === 'tide') {
    ctx.arc(0, 0, half, 0, TAU);
  } else if (suit === 'thorn') {
    ctx.moveTo(0, -half);
    ctx.lineTo(half * .83, 0);
    ctx.lineTo(0, half);
    ctx.lineTo(-half * .83, 0);
    ctx.closePath();
  } else {
    ctx.roundRect(-half * .86, -half * .86, size * .86, size * .86, size * .12);
  }
  ctx.fill();
  if (options.stroke !== false) ctx.stroke();
  ctx.restore();
}

/** Small engraved star; every ray is deterministic geometry. */
export function compassStar(ctx, x, y, radius, color = GOLD, points = 4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / points;
    const r = i % 2 ? radius * .28 : radius;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wave(ctx, x, y, width, amplitude, period = 24) {
  ctx.beginPath();
  for (let i = 0; i <= width; i += 3) {
    const yy = y + Math.sin(i / period * TAU) * amplitude;
    if (i === 0) ctx.moveTo(x, yy);
    else ctx.lineTo(x + i, yy);
  }
  ctx.stroke();
}

/** Textures remain inside the art window, so numerals never sit on noise. */
function suitTexture(ctx, suit) {
  ctx.save();
  roundRect(ctx, 10, 54, 170, 113, 6);
  ctx.clip();
  const wash = ctx.createLinearGradient(0, 54, 0, 167);
  wash.addColorStop(0, SUIT_INK[suit] + 'A0');
  wash.addColorStop(1, SUIT_INK[suit] + '20');
  ctx.fillStyle = wash;
  ctx.fillRect(10, 54, 170, 113);
  ctx.globalAlpha = .19;
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = 1;
  if (suit === 'ember') {
    for (let i = -150; i < 240; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 170);
      ctx.lineTo(i + 120, 50);
      ctx.stroke();
    }
  } else if (suit === 'tide') {
    for (let j = 66; j < 180; j += 13) wave(ctx, 9, j, 180, 4, 36);
  } else if (suit === 'thorn') {
    for (let j = 62; j < 165; j += 12) {
      for (let i = 16; i < 180; i += 12) {
        ctx.beginPath();
        ctx.arc(i + (j % 24 ? 5 : 0), j, 1.6, 0, TAU);
        ctx.fill();
      }
    }
  } else {
    for (let j = 65; j < 165; j += 12) {
      ctx.beginPath();
      ctx.moveTo(14, j);
      ctx.lineTo(177, j);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFlame(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 60, size / 60);
  ctx.beginPath();
  ctx.moveTo(0, -33);
  ctx.bezierCurveTo(24, -10, 3, -7, 22, 0);
  ctx.bezierCurveTo(40, 25, 12, 38, -8, 29);
  ctx.bezierCurveTo(-34, 20, -28, -3, -16, -13);
  ctx.bezierCurveTo(-21, 6, 4, -3, 0, -33);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(1, -6);
  ctx.bezierCurveTo(18, 14, 14, 30, 0, 28);
  ctx.bezierCurveTo(-15, 24, -13, 11, 1, -6);
  ctx.fill();
  ctx.restore();
}

function drawShield(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 60, size / 60);
  ctx.beginPath();
  ctx.moveTo(-26, -25);
  ctx.quadraticCurveTo(0, -15, 26, -25);
  ctx.lineTo(23, 5);
  ctx.quadraticCurveTo(18, 25, 0, 35);
  ctx.quadraticCurveTo(-18, 25, -23, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 22);
  ctx.moveTo(-14, -2);
  ctx.lineTo(14, -2);
  ctx.stroke();
  ctx.restore();
}

function drawBlade(ctx, x, y, size, angle = .6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size / 70, size / 70);
  ctx.beginPath();
  ctx.moveTo(0, -43);
  ctx.lineTo(11, -27);
  ctx.lineTo(7, 19);
  ctx.lineTo(-7, 19);
  ctx.lineTo(-11, -27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-19, 19);
  ctx.lineTo(19, 19);
  ctx.moveTo(0, 21);
  ctx.lineTo(0, 40);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(0, 40, 5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawLantern(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 70, size / 70);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillStyle = GOLD;
  roundRect(ctx, -20, -19, 40, 46, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(-29, -19);
  ctx.lineTo(0, -38);
  ctx.lineTo(29, -19);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-27, 26, 54, 8);
  ctx.beginPath();
  ctx.arc(0, -41, 8, Math.PI, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -16);
  ctx.lineTo(-10, 23);
  ctx.moveTo(10, -16);
  ctx.lineTo(10, 23);
  ctx.stroke();
  compassStar(ctx, 0, 4, 12, '#FFF6D2');
  ctx.restore();
}

function drawBranch(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 70, size / 70);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-15, 37);
  ctx.bezierCurveTo(22, 10, -10, -10, 14, -38);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const px = i % 2 ? 7 : -5;
    const yy = -24 + i * 13;
    const dir = i % 2 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(px, yy + 9);
    ctx.quadraticCurveTo(px + dir * 34, yy + 5, px + dir * 26, yy - 16);
    ctx.quadraticCurveTo(px + dir * 5, yy - 18, px, yy + 9);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawGust(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 70, size / 70);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-39 + i * 5, -22 + i * 22);
    ctx.lineTo(13 + i * 4, -22 + i * 22);
    ctx.bezierCurveTo(49, -22 + i * 22, 35, -57 + i * 22, 15, -39 + i * 22);
    ctx.stroke();
  }
  ctx.restore();
}

/** Distinct illustrations use the card's mechanical role as well as its suit. */
export function cardArt(ctx, card, x = 95, y = 112, size = 74) {
  const suit = card.suit || 'ember';
  const effect = card.effect || {};
  const color = SUIT_INK[suit];
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  const kind = card.kind || card.type || '';
  const description = `${card.text || ''} ${card.description || ''}`.toLowerCase();
  if (kind === 'block' || description.startsWith('gain') && description.includes('block') || card.block) {
    drawShield(ctx, x, y, size);
  } else if (card.heal || description.includes('heal') && !description.includes('damage')) {
    drawLantern(ctx, x, y, size);
  } else if (suit === 'ember') {
    if (card.hits > 1 || description.includes('twice')) {
      drawBlade(ctx, x - 15, y, size * .8, -.4);
      drawBlade(ctx, x + 15, y, size * .8, .4);
    } else drawFlame(ctx, x, y, size);
  } else if (suit === 'tide') {
    // A wave curling around a pearl is the Tide's mark.
    ctx.beginPath();
    ctx.arc(x, y, size * .48, -.2, Math.PI * 1.7);
    ctx.bezierCurveTo(x + 5, y - size * .2, x + size * .35, y - 5, x + size * .15, y + 15);
    ctx.bezierCurveTo(x - 8, y + 30, x - 20, y, x, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(x + 5, y + 4, 10, 0, TAU);
    ctx.fill();
    ctx.stroke();
  } else if (suit === 'thorn') drawBranch(ctx, x, y, size);
  else drawGust(ctx, x, y, size);
  const id = card.id || card.name || 'lamp';
  const mark = [...id].reduce((n, char) => n + char.charCodeAt(0), 0);
  for (let i = 0; i < 3; i++) {
    const angle = (mark * .1 + i * 2.1);
    compassStar(ctx, x + Math.cos(angle) * 61, y + Math.sin(angle) * 39, 3 + i, INK);
  }
  ctx.restore();
}

export function cardValue(card) {
  if (card.value !== undefined) return card.value;
  for (const key of ['damage', 'block', 'heal', 'draw', 'thorns', 'energy', 'burn', 'weak', 'vulnerable']) {
    if (card[key]) return card[key];
  }
  return card.cost === 0 ? '+' : '★';
}

function effectLines(card) {
  if (card.lines) return card.lines.slice(0, 2);
  if (Array.isArray(card.text)) {
    return card.text.slice(0, 2).map(line => line
      .replace(/^Deal /, '').replace(/^Gain /, '')
      .replace(' damage.', ' damage').replace(' block.', ' block')
      .replace(' cards.', ' cards').replace(' card.', ' card'));
  }
  const source = card.text || card.description || '';
  const words = source.split(' ');
  const lines = [''];
  for (const word of words) {
    const last = lines.length - 1;
    if ((lines[last] + ' ' + word).trim().length > 18 && lines.length < 3) lines.push(word);
    else lines[last] = (lines[last] + ' ' + word).trim();
  }
  return lines.slice(0, 2);
}

/** Draw a face at its centre; rotation is radians, scale is relative to 190px. */
export function drawCard(ctx, cardOrId, x, y, options = {}) {
  const card = typeof cardOrId === 'string' ? CARDS[cardOrId] : cardOrId;
  if (!card) return;
  const {
    scale = 1, rotation = 0, alpha = 1, glow = false,
    cost = card.cost, value = cardValue(card), illegal = false,
    key = '', favoured = false, favourBonus = 2, disabled = false,
  } = options;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.translate(-95, -135);
  ctx.shadowColor = glow ? SUIT_INK[card.suit] : '#000C';
  ctx.shadowBlur = glow ? 28 : 17;
  ctx.shadowOffsetY = glow ? 0 : 10;
  roundRect(ctx, 0, 0, 190, 270, 14);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = glow ? '#FFE27A' : INK;
  ctx.lineWidth = glow ? 5 : 4;
  ctx.stroke();
  roundRect(ctx, 7, 7, 176, 256, 9);
  ctx.strokeStyle = '#A58C60';
  ctx.lineWidth = 1;
  ctx.stroke();
  // The colored shoulder of every card remains visible in an overlapping hand.
  ctx.save();
  roundRect(ctx, 2, 2, 186, 49, 11);
  ctx.clip();
  ctx.fillStyle = SUIT_INK[card.suit];
  ctx.fillRect(0, 0, 190, 51);
  ctx.fillStyle = '#FFF8';
  ctx.fillRect(0, 2, 190, 4);
  ctx.restore();
  suitTexture(ctx, card.suit);
  cardArt(ctx, card);
  suitShape(ctx, card.suit, 158, 28, 34);
  text(ctx, card.suit.toUpperCase(), 93, 38, 14, INK, 'center', 900);
  ctx.beginPath();
  ctx.arc(23, 22, 28, 0, TAU);
  ctx.fillStyle = illegal ? '#FF4455' : GOLD;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#7A4E00';
  ctx.stroke();
  text(ctx, cost, 23, 35, 37, INK, 'center', 900);
  // Names have a fixed maximum measure to preserve the left cost/value hierarchy.
  ctx.font = '800 22px sans-serif';
  const nameSize = Math.min(22, 168 / Math.max(1, ctx.measureText(card.name).width) * 22);
  text(ctx, card.name, 95, 192, nameSize, INK, 'center', 800);
  ctx.strokeStyle = '#B7A27B';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 200);
  ctx.lineTo(176, 200);
  ctx.stroke();
  const lines = effectLines(card);
  for (let i = 0; i < lines.length; i++) {
    ctx.save();
    ctx.font = '600 16px sans-serif';
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.fillText(lines[i], 71, 220 + i * 20, 107);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(33, 237, 30, 0, TAU);
  ctx.fillStyle = SUIT_INK[card.suit];
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '900 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeText(String(value), 33, 255);
  ctx.fillStyle = '#FFFAE9';
  ctx.fillText(String(value), 33, 255);
  if (favoured) {
    roundRect(ctx, 139, 137, 44, 30, 8);
    ctx.fillStyle = '#FFD84A';
    ctx.fill();
    text(ctx, `+${favourBonus}`, 161, 160, 25, INK, 'center', 900);
  }
  if (card.exhaust) {
    text(ctx, 'EXHAUST', 125, 260, 11, '#764C32', 'center', 800);
  }
  if (disabled) {
    ctx.fillStyle = '#0B1E3327';
    roundRect(ctx, 0, 0, 190, 270, 14);
    ctx.fill();
  }
  if (key) {
    ctx.beginPath();
    ctx.arc(169, 250, 13, 0, TAU);
    ctx.fillStyle = INK;
    ctx.fill();
    text(ctx, key, 169, 255, 16, PAPER, 'center', 700);
  }
  ctx.restore();
}

/** Card backs carry an engraved lighthouse, beam, waves and brass corner rivets. */
export function drawCardBack(ctx, x, y, options = {}) {
  const { scale = .6, rotation = 0, alpha = 1 } = options;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.translate(-95, -135);
  ctx.shadowColor = '#000A';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 7;
  roundRect(ctx, 0, 0, 190, 270, 13);
  ctx.fillStyle = '#0D2634';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#D5B671';
  ctx.lineWidth = 4;
  ctx.stroke();
  roundRect(ctx, 9, 9, 172, 252, 8);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, 14, 14, 162, 242, 5);
  ctx.clip();
  ctx.strokeStyle = '#2A5260';
  for (let y = -150; y < 430; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(190, y + 190);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(190, y);
    ctx.lineTo(0, y + 190);
    ctx.stroke();
  }
  ctx.fillStyle = '#D5B67119';
  ctx.beginPath();
  ctx.moveTo(95, 79);
  ctx.lineTo(0, 47);
  ctx.lineTo(0, 104);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(95, 79);
  ctx.lineTo(190, 47);
  ctx.lineTo(190, 104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#D5B671';
  ctx.beginPath();
  ctx.moveTo(83, 99);
  ctx.lineTo(107, 99);
  ctx.lineTo(120, 195);
  ctx.lineTo(70, 195);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0D2634';
  ctx.beginPath();
  ctx.moveTo(81, 130);
  ctx.lineTo(111, 115);
  ctx.lineTo(114, 139);
  ctx.lineTo(78, 158);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#D5B671';
  ctx.fillRect(76, 91, 38, 6);
  ctx.fillRect(79, 66, 32, 22);
  ctx.beginPath();
  ctx.moveTo(72, 65);
  ctx.lineTo(95, 45);
  ctx.lineTo(118, 65);
  ctx.closePath();
  ctx.fill();
  compassStar(ctx, 95, 77, 11, '#FFF1A8');
  ctx.strokeStyle = '#D5B671';
  ctx.lineWidth = 2;
  for (let y = 203; y < 245; y += 13) wave(ctx, 18, y, 154, 4, 47);
  ctx.restore();
  for (const [x, y] of [[20, 22], [170, 22], [20, 248], [170, 248]]) compassStar(ctx, x, y, 6, '#D5B671');
  ctx.restore();
}

/** Fan geometry is shared with hit testing and slide animation, avoiding invisible hit boxes. */
export function handLayout(count, hovered = -1) {
  const step = count <= 5 ? 145 : Math.min(135, 800 / Math.max(1, count - 1));
  const center = count <= 5 ? 620 : 625;
  return Array.from({ length: count }, (_, i) => {
    const distance = i - (count - 1) / 2;
    const normalized = count === 1 ? 0 : distance / ((count - 1) / 2);
    return {
      x: center + distance * step,
      y: 560 + (1 - Math.abs(normalized)) * 6 - (distance === 0 ? 14 : 0) - (i === hovered ? 43 : 0),
      rotation: normalized * .244 * (i === hovered ? .35 : 1),
      scale: i === hovered ? 1.055 : 1,
      index: i,
    };
  });
}

export function cardContains(point, position) {
  const dx = point.x - position.x;
  const dy = point.y - position.y;
  const c = Math.cos(-position.rotation);
  const s = Math.sin(-position.rotation);
  const x = (dx * c - dy * s) / position.scale;
  const y = (dx * s + dy * c) / position.scale;
  return Math.abs(x) < 95 && Math.abs(y) < 135;
}
