// THE NINTH TIDE — title, rewards, endings and readable rules overlays.
// Screen drawing never changes the run; returned rectangles are handled by input.
import { drawCard, text, roundRect, suitShape, compassStar, SUIT_INK } from './render-cards.js';
import { paintWarden, paintLighthouse } from './paint-wardens.js';
import { CARDS } from './cards.js';
import { RELICS, RELIC_LIST } from './relics.js';

const TAU = Math.PI * 2;
const CREAM = '#F2E8D0';
const GOLD = '#FFD23F';
const BRASS = '#BFA06C';
const MUTED = '#9DB7BC';
const INK = '#152B37';

function filledRound(ctx, x, y, w, h, r, fill, stroke = null, width = 2) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function glow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function ornament(ctx, x, y, width, color = BRASS) {
  line(ctx, x - width / 2, y, x - 18, y, color);
  line(ctx, x + 18, y, x + width / 2, y, color);
  compassStar(ctx, x, y, 8, color);
}

function polygon(ctx, points, fill, stroke, width = 2) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function circle(ctx, x, y, radius, fill, stroke, width = 2) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function button(ctx, view, id, label, x, y, w = 360, h = 84, primary = true) {
  const hover = view.hoverId === id;
  ctx.save();
  ctx.shadowColor = primary ? '#FFB34750' : '#0008';
  ctx.shadowBlur = hover ? 26 : primary ? 14 : 0;
  ctx.shadowOffsetY = 5;
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, primary ? hover ? '#FFF1A8' : '#FFE08B' : '#244452');
  fill.addColorStop(1, primary ? '#D8A749' : '#132B39');
  filledRound(ctx, x, y, w, h, 12, fill, primary ? '#FFEFB4' : BRASS, 2);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 7);
  ctx.lineWidth = 1;
  ctx.strokeStyle = primary ? '#8F652E88' : '#56757E88';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 10, primary ? 30 : 25,
    primary ? '#2B2418' : CREAM, 'center', 800);
  ctx.restore();
  return { id, x, y, w, h };
}

function depthPill(ctx, x = 640, y = 682) {
  filledRound(ctx, x - 241, y - 22, 482, 37, 18, '#0A1D27CC', '#698184', 1);
  text(ctx, '3 WARDENS · 36 CARDS · 12 RELICS', x, y + 3, 20, '#DDC994', 'center', 700);
}

function sea(ctx, time, mode = 'title') {
  const victory = mode === 'victory';
  const defeat = mode === 'defeat';
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, defeat ? '#0A131C' : '#061923');
  sky.addColorStop(.6, defeat ? '#22323E' : '#1C4558');
  sky.addColorStop(1, '#061218');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  glow(ctx, victory ? 250 : 390, 280, 550,
    victory ? 'rgba(255,200,102,.16)' : defeat ? 'rgba(90,108,122,.12)' : 'rgba(42,168,224,.11)');
  // Fixed constellations and animated sea lines never consume game randomness.
  for (let i = 0; i < 54; i++) {
    const x = (i * 197 + 47) % 1270;
    const y = 25 + (i * 83) % 405;
    const r = i % 9 === 0 ? 2 : .9;
    const alpha = defeat ? .15 : .22 + Math.sin(time * .4 + i) * .09;
    ctx.globalAlpha = alpha;
    circle(ctx, x, y, r, '#ECF0CC');
  }
  ctx.globalAlpha = 1;
  // Distant drowned roofs establish the world without stealing focus.
  for (let i = 0; i < 11; i++) {
    const x = 40 + i * 123;
    const y = 459 + Math.sin(i * 2.1) * 15;
    polygon(ctx, [[x - 25, 516], [x - 25, y], [x, y - 31], [x + 27, y],
      [x + 27, 516]], '#102D3A');
  }
  const water = ctx.createLinearGradient(0, 498, 0, 720);
  water.addColorStop(0, defeat ? '#182D39' : '#113C50');
  water.addColorStop(1, '#05131C');
  ctx.fillStyle = water;
  ctx.fillRect(0, 498, 1280, 222);
  for (let i = 0; i < 25; i++) {
    const y = 502 + i * 9;
    ctx.strokeStyle = defeat ? '#526D7935' : '#559CA14A';
    ctx.lineWidth = 1 + i / 25;
    ctx.beginPath();
    for (let x = -20; x <= 1300; x += 8) {
      const waveY = y + Math.sin(x / (36 + i * 2) + time * .35 + i) * (2 + i * .12);
      if (x === -20) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }
  if (victory) {
    for (let i = 0; i < 23; i++) {
      const y = 514 + i * 9;
      const w = 8 + i * 3;
      const x = 220 + Math.sin(i * 4.7 + time * .3) * 24;
      line(ctx, x - w, y, x + w, y, '#FFD773' + (150 - i * 5).toString(16).padStart(2, '0'), 3);
    }
  }
  const vignette = ctx.createRadialGradient(640, 320, 220, 640, 350, 760);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,5,12,.72)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 720);
}

function border(ctx) {
  roundRect(ctx, 20, 19, 1240, 682, 18);
  ctx.strokeStyle = '#82908255';
  ctx.lineWidth = 1;
  ctx.stroke();
  for (const [x, y] of [[35, 34], [1245, 34], [35, 686], [1245, 686]]) {
    compassStar(ctx, x, y, 6, BRASS);
  }
}

function title(ctx, state, view) {
  const time = view.time || 0;
  sea(ctx, time);
  paintLighthouse(ctx, 272, 580, 442, { time, beamAngle: .035 });
  // Atmospheric halo behind the oversized letterforms.
  glow(ctx, 690, 166, 500, 'rgba(2,14,22,.66)');
  text(ctx, 'A CARD DUEL AT THE END OF THE WORLD', 640, 75, 20, '#D8C89F', 'center', 600);
  ornament(ctx, 640, 95, 350, '#BFA06C77');
  ctx.save();
  ctx.shadowColor = '#081218';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  text(ctx, 'THE NINTH TIDE', 640, 232, 115, GOLD, 'center', 700, 'Georgia, serif');
  ctx.restore();
  text(ctx, 'Read the tide. Chain the suits. Keep the lamp alive.', 706, 283, 25, CREAM, 'center', 500);
  const wardens = [
    { index: 0, x: 542, y: 407, size: 132, name: 'THE GULL-MOTHER' },
    { index: 1, x: 755, y: 405, size: 160, name: 'THE BELL DIVER' },
    { index: 2, x: 993, y: 396, size: 190, name: 'THE NINTH TIDE' },
  ];
  for (const warden of wardens) {
    paintWarden(ctx, warden.index, warden.x, warden.y, warden.size,
      { silhouette: true, time });
    text(ctx, warden.name, warden.x, 519, 16, '#C0C3AC', 'center', 700);
  }
  border(ctx);
  const regions = [button(ctx, view, 'start', 'LIGHT THE LAMP  ›', 460, 560)];
  regions.push(button(ctx, view, 'help', 'HOW TO PLAY', 857, 576, 255, 54, false));
  if (view.best > 0) {
    text(ctx, `BEST LIGHT  ${view.best}`, 168, 633, 20, '#B5BDA7', 'center', 600);
  }
  depthPill(ctx);
  return regions;
}

/** An engraved relic token; icon shape is tied to its definition's index. */
export function paintRelic(ctx, id, x, y, size = 88, options = {}) {
  const definition = RELICS[id];
  const index = Math.max(0, RELIC_LIST.findIndex(item => item.id === id));
  const kind = id === 'lamp' ? 0 : index % 12;
  const color = options.color || definition?.color || '#E4BD67';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 88, size / 88);
  if (options.glow) glow(ctx, 0, 0, 65, color + '3A');
  circle(ctx, 0, 0, 43, '#0C2431', '#D1AF66', 2.5);
  circle(ctx, 0, 0, 36, '#183A48', '#53757B', 1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 0) {
    // A lantern: the starting lamp and the first energy relic.
    ctx.strokeRect(-15, -13, 30, 35);
    polygon(ctx, [[-21, -15], [0, -29], [21, -15]], color);
    ctx.fillRect(-20, 23, 40, 5);
    line(ctx, -7, -11, -7, 21, color, 2);
    line(ctx, 7, -11, 7, 21, color, 2);
    compassStar(ctx, 0, 3, 10, '#FFF0AA');
  } else if (kind === 1) {
    // The tuning fork is a visual mnemonic for resonance.
    ctx.beginPath();
    ctx.moveTo(-14, -27);
    ctx.lineTo(-14, -2);
    ctx.quadraticCurveTo(0, 18, 14, -2);
    ctx.lineTo(14, -27);
    ctx.stroke();
    line(ctx, 0, 10, 0, 29, color, 5);
    line(ctx, -23, -12, -27, -17, '#FFF0AA', 2);
    line(ctx, 23, -12, 27, -17, '#FFF0AA', 2);
  } else if (kind === 2) {
    // Shell spiral.
    ctx.beginPath();
    for (let i = 0; i < 100; i++) {
      const a = i * .11;
      const r = 2 + i * .27;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (!i) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (kind === 3) {
    // Coal ring, with a small ember caught in its setting.
    circle(ctx, 0, 6, 21, null, color, 8);
    polygon(ctx, [[-12, -13], [0, -29], [12, -13], [0, -4]], '#FF7848', '#FFD684', 2);
    compassStar(ctx, 0, -16, 6, '#FFF1A8');
  } else if (kind === 4) {
    // A mantle of kelp.
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 15;
      ctx.beginPath();
      ctx.moveTo(x, 28);
      ctx.bezierCurveTo(x + 18, 9, x - 16, -7, x + 4, -29);
      ctx.stroke();
      for (let j = 0; j < 3; j++) {
        const yy = -18 + j * 14;
        polygon(ctx, [[x, yy + 7], [x + (j % 2 ? -15 : 16), yy - 4], [x + 2, yy - 4]], color);
      }
    }
  } else if (kind === 5) {
    // A feather carried through the storm.
    ctx.save();
    ctx.rotate(.5);
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.bezierCurveTo(-38, 0, -15, -29, 0, -32);
    ctx.bezierCurveTo(25, -10, 14, 14, 0, 28);
    ctx.stroke();
    line(ctx, 0, -25, 0, 32, color, 2);
    for (let i = 0; i < 4; i++) line(ctx, -13, -13 + i * 10, 0, -3 + i * 10, color, 2);
    ctx.restore();
  } else if (kind === 6) {
    // Iron wick: a flame cradled above a band of riveted iron.
    ctx.beginPath();
    ctx.moveTo(1, -32);
    ctx.bezierCurveTo(32, -7, 21, 15, 1, 16);
    ctx.bezierCurveTo(-24, 17, -25, -3, -12, -16);
    ctx.quadraticCurveTo(-13, 1, 1, -32);
    ctx.closePath();
    ctx.fill();
    filledRound(ctx, -25, 16, 50, 14, 3, '#75848A', color, 2);
    circle(ctx, -16, 23, 2, '#1B303B');
    circle(ctx, 16, 23, 2, '#1B303B');
    compassStar(ctx, 0, 0, 9, '#FFF1A8');
  } else if (kind === 7) {
    // Moon lens, suspended in a little brass gimbal.
    circle(ctx, 0, 0, 25, '#2D7A91', color, 3);
    circle(ctx, 0, 0, 17, '#91D9DF');
    circle(ctx, 7, -5, 15, '#2D7A91');
    line(ctx, -31, -9, -31, 19, color, 3);
    line(ctx, 31, -9, 31, 19, color, 3);
    line(ctx, -31, 19, 31, 19, color, 3);
    line(ctx, 0, 20, 0, 31, color, 4);
  } else if (kind === 8) {
    // Crown of living thorns.
    polygon(ctx, [[-27, -15], [-13, 0], [0, -28], [13, 0], [27, -15], [20, 22], [-20, 22]],
      null, color, 4);
    for (let i = 0; i < 5; i++) {
      const xx = -19 + i * 9.5;
      line(ctx, xx, 18, xx - 5, 10, color, 2);
      circle(ctx, xx, 19, 2, '#B7EC85');
    }
  } else if (kind === 9) {
    // A bottled storm.
    filledRound(ctx, -20, -9, 40, 40, 9, '#543C73', color, 3);
    ctx.strokeRect(-9, -28, 18, 19);
    line(ctx, -12, -29, 12, -29, color, 4);
    polygon(ctx, [[6, -5], [-9, 9], [1, 9], [-5, 25], [12, 5], [2, 5]], '#FFF1A8');
  } else if (kind === 10) {
    // Salt heart, faceted like green sea glass.
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.bezierCurveTo(-46, -5, -20, -37, 0, -16);
    ctx.bezierCurveTo(20, -37, 46, -5, 0, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#CDF3BC';
    ctx.lineWidth = 2;
    ctx.stroke();
    compassStar(ctx, -9, -8, 7, '#FFF1A8');
  } else {
    // A brass compass with eight engraved points.
    circle(ctx, 0, 0, 25, null, color, 2);
    compassStar(ctx, 0, 0, 31, color);
    compassStar(ctx, 0, 0, 15, '#FFF0AA');
  }
  ctx.restore();
}

function wrap(ctx, content, x, y, width, size = 22, color = CREAM, leading = 30) {
  const paragraphs = Array.isArray(content) ? content : [String(content)];
  let yy = y;
  ctx.font = `500 ${size}px sans-serif`;
  for (const paragraph of paragraphs) {
    let row = '';
    for (const word of String(paragraph).split(' ')) {
      const next = row ? `${row} ${word}` : word;
      if (ctx.measureText(next).width > width && row) {
        text(ctx, row, x, yy, size, color, 'center', 500);
        yy += leading;
        row = word;
      } else row = next;
    }
    if (row) text(ctx, row, x, yy, size, color, 'center', 500);
    yy += leading;
  }
  return yy;
}

function draft(ctx, state, view, isRelic) {
  const time = view.time || 0;
  sea(ctx, time);
  paintLighthouse(ctx, 105, 690, 330, { opacity: .22, time, beam: false });
  text(ctx, `WARDEN ${state.wardenIndex + 1} VANQUISHED`, 640, 64, 20, BRASS, 'center', 700);
  text(ctx, isRelic ? 'A GIFT FROM THE DEEP' : 'A NEW LIGHT TO CARRY', 640, 127, 50, GOLD, 'center', 700, 'Georgia, serif');
  text(ctx, isRelic ? 'Choose one relic. Its power lasts for the voyage.' : 'Choose one card to add to your deck.',
    640, 174, 24, CREAM, 'center', 500);
  ornament(ctx, 640, 197, 600, '#8B805A');
  const ids = isRelic ? state.relicChoices || [] : state.cardChoices || [];
  const regions = [];
  ids.forEach((id, i) => {
    const x = 318 + i * 322;
    const hovered = view.hoverId === `choice-${i}`;
    const y = 233;
    if (isRelic) {
      const relic = RELICS[id];
      filledRound(ctx, x - 139, y, 278, 371, 17, hovered ? '#244A58' : '#122F3D',
        hovered ? '#FFE08B' : '#8C805D', hovered ? 3 : 1.5);
      paintRelic(ctx, id, x, 319, 118, { glow: hovered });
      const name = relic?.name || id;
      wrap(ctx, name, x, 418, 250, 25, '#FFE0A0', 29);
      wrap(ctx, relic?.description || relic?.text || 'A gift from the drowned world.',
        x, 462, 238, 20, CREAM, 27);
      text(ctx, `${i + 1}  ·  TAKE RELIC`, x, 580, 18, MUTED, 'center', 700);
      regions.push({ id: `choice-${i}`, x: x - 139, y, w: 278, h: 371 });
    } else {
      drawCard(ctx, CARDS[id] || id, x, 390 - (hovered ? 12 : 0), { scale: 1.16, glow: hovered });
      regions.push(button(ctx, view, `choice-${i}`, `${i + 1}  ·  TAKE CARD`, x - 126, 570, 252, 57, false));
      regions.push({ id: `choice-${i}`, x: x - 111, y: 225, w: 222, h: 325 });
    }
  });
  text(ctx, isRelic ? 'Next: add a card, then face the next Warden.' : 'The tide turns. Your next duel awaits.',
    640, 663, 21, MUTED, 'center', 500);
  border(ctx);
  return regions;
}

function fivePointStar(ctx, x, y, r, color) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 ? r * .45 : r;
    points.push([x + Math.cos(a) * radius, y + Math.sin(a) * radius]);
  }
  polygon(ctx, points, color, '#FFF1A8', 2.5);
}

function endingRelics(ctx, state, x, y) {
  const ids = ['lamp', ...(state.relics || [])].slice(0, 3);
  const step = 117;
  ids.forEach((id, i) => {
    const xx = x + (i - (ids.length - 1) / 2) * step;
    paintRelic(ctx, id, xx, y, 96, { glow: true });
  });
}

function lightMotes(ctx, time) {
  for (let i = 0; i < 46; i++) {
    const phase = (i * .193 + time * .025) % 1;
    const x = (i * 137 + 89) % 1270 + Math.sin(i + time) * 8;
    const y = 720 - phase * 760;
    ctx.globalAlpha = Math.sin(phase * Math.PI) * .62;
    if (i % 4 === 0) compassStar(ctx, x, y, 3 + i % 4, '#FFF1A8');
    else circle(ctx, x, y, 1.5 + i % 3, '#FFD23F');
  }
  ctx.globalAlpha = 1;
}

function victory(ctx, state, view) {
  const time = view.time || 0;
  sea(ctx, time, 'victory');
  paintLighthouse(ctx, 224, 581, 451, { time, beamAngle: -.13 });
  glow(ctx, 765, 215, 370, 'rgba(255,200,102,.12)');
  text(ctx, 'THE LAMP HOLDS', 774, 91, 29, '#FFF1A8', 'center', 700);
  ornament(ctx, 774, 112, 500);
  ctx.save();
  ctx.shadowColor = '#FFC86655';
  ctx.shadowBlur = 24;
  text(ctx, 'VICTORY', 774, 253, 140, GOLD, 'center', 800, 'Georgia, serif');
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const x = 634 + i * 140;
    glow(ctx, x, 333, 80, 'rgba(255,210,63,.16)');
    fivePointStar(ctx, x, 333, 57, '#FFD23F');
  }
  text(ctx, 'THREE WARDENS. ONE UNBROKEN LIGHT.', 774, 419, 20, '#F0D79B', 'center', 700);
  endingRelics(ctx, state, 774, 481);
  const hp = state.player?.hp ?? 0;
  const turns = state.totalTurns || 0;
  const score = state.score ?? hp + turns + (state.relics?.length || 0);
  text(ctx, `SCORE  ${score}`, 774, 573, 40, '#FFF1A8', 'center', 800);
  text(ctx, `${hp} HP LEFT     ·     ${turns} TURNS     ·     ${state.relics?.length || 0} RELICS`,
    774, 611, 20, CREAM, 'center', 600);
  const regions = [button(ctx, view, 'retry', 'SAIL AGAIN  ›', 594, 641, 360, 58)];
  regions.push({ id: 'title', x: 47, y: 639, w: 230, h: 42 });
  text(ctx, '‹  RETURN TO SHORE', 162, 669, 18, MUTED, 'center', 700);
  lightMotes(ctx, time);
  border(ctx);
  return regions;
}

function defeat(ctx, state, view) {
  const time = view.time || 0;
  sea(ctx, time, 'defeat');
  paintLighthouse(ctx, 238, 589, 394, { lit: false, time, beam: false });
  // Rain slants past the tower; fixed geometry keeps staged renders identical.
  ctx.save();
  ctx.globalAlpha = .12;
  for (let i = 0; i < 54; i++) {
    const x = (i * 139 + time * 16) % 1310;
    const y = (i * 97 + time * 29) % 690;
    line(ctx, x, y, x - 8, y + 25, '#9EBDC8', 1);
  }
  ctx.restore();
  text(ctx, 'THE LIGHT FAILS', 640, 176, 110, '#B4C4CB', 'center', 700, 'Georgia, serif');
  text(ctx, 'THE TIDE TAKES THE LAMP', 760, 236, 29, '#859BA8', 'center', 600);
  ornament(ctx, 760, 261, 470, '#5A6C7A');
  const reached = (state.wardenIndex || 0) + 1;
  paintWarden(ctx, state.wardenIndex || 0, 760, 377, 145,
    { silhouette: true, opacity: .76, time });
  text(ctx, `REACHED WARDEN ${reached}`, 760, 494, 36, '#D4DCE0', 'center', 700);
  const names = ['THE GULL-MOTHER', 'THE BELL DIVER', 'THE NINTH TIDE'];
  text(ctx, names[state.wardenIndex || 0], 760, 530, 22, '#8CA4B0', 'center', 700);
  text(ctx, `SCORE  ${state.score || 0}    ·    ${state.totalTurns || 0} TURNS`,
    760, 578, 27, '#BECBD1', 'center', 600);
  const regions = [button(ctx, view, 'retry', 'TRY AGAIN  ›', 580, 615, 360, 70)];
  regions.push({ id: 'title', x: 47, y: 639, w: 230, h: 42 });
  text(ctx, '‹  RETURN TO SHORE', 162, 669, 18, '#9DB0B9', 'center', 700);
  border(ctx);
  return regions;
}

/** Every non-table screen is rendered from the real run, including shot frames. */
export function renderScreen(ctx, state, view = {}) {
  ctx.save();
  let regions;
  if (state.screen === 'victory') regions = victory(ctx, state, view);
  else if (state.screen === 'defeat') regions = defeat(ctx, state, view);
  else if (state.screen === 'relic') regions = draft(ctx, state, view, true);
  else if (state.screen === 'card') regions = draft(ctx, state, view, false);
  else regions = title(ctx, state, view);
  ctx.restore();
  return regions;
}

function help(ctx, state, view) {
  filledRound(ctx, 72, 35, 1136, 650, 22, '#0E2A39', '#D0AB67', 2);
  text(ctx, 'KEEP THE LAMP ALIVE', 640, 94, 39, '#FFE08B', 'center', 700, 'Georgia, serif');
  text(ctx, 'Defeat three Wardens. Your health carries between duels.', 640, 132, 22, CREAM, 'center', 500);
  const regions = [button(ctx, view, 'close', 'CLOSE', 1059, 51, 126, 50, false)];
  line(ctx, 108, 155, 1172, 155, '#597277');
  text(ctx, 'YOUR TURN', 116, 197, 24, '#FFE08B', 'left', 800);
  text(ctx, '3 lamp oil · 5 cards', 116, 231, 23, CREAM, 'left', 600);
  const rules = [
    'Click a card, or use keys 1–7.',
    'Pay its gold cost. Target is automatic.',
    'Unused cards are discarded each turn.',
    'An empty deck reshuffles the discard.',
    'Block absorbs damage, then expires.',
    'E / Space ends your turn.',
  ];
  rules.forEach((rule, i) => text(ctx, rule, 116, 269 + i * 31, 21, CREAM, 'left', 500));
  text(ctx, 'READ YOUR OPPONENT', 116, 491, 24, '#FFE08B', 'left', 800);
  wrap(ctx, 'The intent card shows the exact next move. Block a heavy blow; strike while the Warden gathers power.',
    320, 527, 406, 21, CREAM, 29);
  line(ctx, 550, 183, 550, 600, '#597277');
  text(ctx, 'THREE OF A SUIT = RESONANCE', 587, 197, 24, '#FFE08B', 'left', 800);
  const suits = [
    ['ember', 'EMBER', 'Deal 6 damage + 2 burn.'],
    ['tide', 'TIDE', 'Draw 1 card + heal 4 HP.'],
    ['thorn', 'THORN', 'Gain 7 block + 2 thorns.'],
    ['gale', 'GALE', 'Gain 1 oil + free replay.'],
  ];
  suits.forEach(([suit, name, detail], i) => {
    const y = 250 + i * 68;
    suitShape(ctx, suit, 613, y - 6, 36);
    text(ctx, name, 649, y - 10, 22, SUIT_INK[suit], 'left', 800);
    text(ctx, detail, 649, y + 17, 21, CREAM, 'left', 500);
  });
  text(ctx, 'PLAN AROUND THE TIDE', 587, 537, 24, '#FFE08B', 'left', 800);
  text(ctx, 'Favoured suit: +2 power. Opposite: −1.', 587, 571, 21, CREAM, 'left', 500);
  text(ctx, 'The dial previews the next round.', 587, 602, 21, MUTED, 'left', 500);
  ornament(ctx, 640, 631, 940, '#607578');
  text(ctx, 'H  rules  ·  M  mute  ·  Esc  pause  ·  Score = HP left + turns + relics  ·  Win duels to draft',
    640, 660, 18, '#C4C9B5', 'center', 600);
  return regions;
}

function pause(ctx, state, view) {
  filledRound(ctx, 401, 155, 478, 425, 21, '#0E2A39', '#D0AB67', 2);
  compassStar(ctx, 640, 201, 13, '#FFE08B');
  text(ctx, 'THE SEA CAN WAIT', 640, 259, 35, '#FFE08B', 'center', 700, 'Georgia, serif');
  text(ctx, 'Your voyage is paused.', 640, 299, 22, CREAM, 'center', 500);
  return [
    button(ctx, view, 'resume', 'RETURN TO THE LAMP', 461, 333, 358, 73),
    button(ctx, view, 'help', 'HOW TO PLAY', 461, 425, 358, 54, false),
    button(ctx, view, 'title', 'RETURN TO SHORE', 461, 494, 358, 54, false),
  ];
}

/** Overlays intentionally leave the table dimly visible as spatial context. */
export function renderOverlay(ctx, state, view = {}, type = 'help') {
  ctx.save();
  ctx.fillStyle = '#020A13D9';
  ctx.fillRect(0, 0, 1280, 720);
  const regions = type === 'pause' ? pause(ctx, state, view) : help(ctx, state, view);
  ctx.restore();
  return regions;
}
