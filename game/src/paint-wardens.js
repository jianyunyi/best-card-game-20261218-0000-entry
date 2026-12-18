// THE NINTH TIDE — original canvas portraits and lighthouse architecture.
// Every silhouette is constructed from paths so the game has no image assets.

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry, fill, stroke, width = 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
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

function path(ctx, points, fill, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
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

function glow(ctx, x, y, radius, colour) {
  const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function gullMother(ctx, silhouette) {
  const dark = '#08151B';
  const bone = silhouette ? '#294752' : '#D8D4B8';
  const shadow = silhouette ? '#18313C' : '#6C8E91';
  // A long feather mantle, both a seabird and a drowned human figure.
  path(ctx, [
    [-69, 82], [-62, 24], [-47, -3], [-28, -12], [27, -14],
    [51, 8], [65, 41], [74, 84],
  ], dark, '#53747A', 2.5);
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 5; i++) {
      const x = side * (28 + i * 7);
      ctx.beginPath();
      ctx.moveTo(side * 17, 1 + i * 6);
      ctx.quadraticCurveTo(x, 12 + i * 7, side * (42 + i * 8), 63 + i * 4);
      ctx.quadraticCurveTo(side * (24 + i * 6), 49 + i * 5, side * 17, 1 + i * 6);
      ctx.fillStyle = i % 2 ? dark : shadow;
      ctx.fill();
      ctx.strokeStyle = '#43666E';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }
  // Windblown crown of gull wings.
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i - 2) * .28);
    path(ctx, [[-9, -30], [-30, -57], [-35, -89], [-18, -72], [0, -57],
      [20, -79], [34, -89], [27, -54], [9, -29]], bone, '#18313C', 2);
    ctx.restore();
  }
  ellipse(ctx, 0, -27, 30, 37, bone, dark, 3);
  path(ctx, [[-27, -34], [-4, -27], [-12, -18], [-25, -20]], dark);
  path(ctx, [[27, -34], [4, -27], [12, -18], [25, -20]], dark);
  path(ctx, [[-3, -25], [28, -11], [3, -6], [-5, -12]], '#D4A24E', dark, 2.5);
  path(ctx, [[-13, 1], [1, 13], [13, 0], [9, 29], [-9, 29]], bone, dark, 2);
  if (!silhouette) {
    glow(ctx, -15, -26, 12, 'rgba(255,216,101,.4)');
    glow(ctx, 15, -26, 12, 'rgba(255,216,101,.4)');
    ellipse(ctx, -15, -26, 4, 2.4, '#FFE98A');
    ellipse(ctx, 15, -26, 4, 2.4, '#FFE98A');
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = '#C9D3BE';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-18 + i * 8, 20);
      ctx.lineTo(-25 + i * 8, 64);
      ctx.stroke();
    }
  }
}

function bellDiver(ctx, silhouette) {
  const bronze = silhouette ? '#35535B' : '#9B8051';
  const edge = silhouette ? '#53727A' : '#E4C57C';
  const shade = '#101D25';
  // A heavy shoulder plate and ribbed pressure suit anchor the helmet.
  path(ctx, [[-83, 84], [-77, 36], [-59, 19], [-30, 12], [30, 12],
    [59, 19], [77, 36], [83, 84]], '#132A36', '#608089', 3);
  path(ctx, [[-70, 34], [-39, 23], [-33, 56], [-63, 67]], bronze, shade, 3);
  path(ctx, [[70, 34], [39, 23], [33, 56], [63, 67]], bronze, shade, 3);
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = '#314D57';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-30, 49 + i * 10);
    ctx.lineTo(30, 49 + i * 10);
    ctx.stroke();
  }
  // The bell shape is deliberately wider at its skirt.
  ctx.beginPath();
  ctx.moveTo(-48, 12);
  ctx.lineTo(-44, -32);
  ctx.bezierCurveTo(-42, -89, 42, -89, 44, -32);
  ctx.lineTo(48, 12);
  ctx.closePath();
  const helmet = ctx.createLinearGradient(-50, 0, 50, 0);
  helmet.addColorStop(0, shade);
  helmet.addColorStop(.28, bronze);
  helmet.addColorStop(.58, edge);
  helmet.addColorStop(1, bronze);
  ctx.fillStyle = helmet;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = shade;
  ctx.fillRect(-55, 9, 110, 12);
  ctx.strokeStyle = bronze;
  ctx.lineWidth = 4;
  ctx.strokeRect(-55, 9, 110, 12);
  ellipse(ctx, 0, -24, 31, 32, shade, edge, 5);
  const windowGlow = ctx.createRadialGradient(-5, -27, 2, 0, -24, 28);
  windowGlow.addColorStop(0, silhouette ? '#233D49' : '#91F5ED');
  windowGlow.addColorStop(.5, silhouette ? '#19313D' : '#227B89');
  windowGlow.addColorStop(1, '#0A1B26');
  ellipse(ctx, 0, -24, 25, 26, windowGlow);
  // Crossbars and rivets are retained even when displayed as a silhouette.
  ctx.strokeStyle = bronze;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-25, -24);
  ctx.lineTo(25, -24);
  ctx.moveTo(0, -50);
  ctx.lineTo(0, 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const angle = i * TAU / 8;
    ellipse(ctx, Math.cos(angle) * 36, -24 + Math.sin(angle) * 37, 2.6, 2.6,
      edge, shade, 1);
  }
  ctx.strokeStyle = bronze;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(41, -5);
  ctx.bezierCurveTo(78, -5, 45, 61, 78, 74);
  ctx.stroke();
  ctx.strokeStyle = '#203B45';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (!silhouette) {
    glow(ctx, 0, -24, 37, 'rgba(34,212,220,.21)');
    ellipse(ctx, -8, -27, 4, 3, '#E0FFE8');
    ellipse(ctx, 11, -27, 4, 3, '#E0FFE8');
  }
}

function ninthTide(ctx, silhouette, time) {
  const dark = '#06161F';
  const wave = silhouette ? '#294655' : '#16566C';
  const foam = silhouette ? '#42606A' : '#5CBBC3';
  // Nine wave fingers form a crown around the absence of a face.
  for (let i = 0; i < 9; i++) {
    const angle = -Math.PI + i * Math.PI / 8;
    const rootX = Math.cos(angle) * 28;
    const tipX = Math.cos(angle) * 76;
    const tipY = -19 - Math.sin(i * Math.PI / 8) * 65;
    ctx.beginPath();
    ctx.moveTo(rootX - 10, 22);
    ctx.bezierCurveTo(tipX - 26, -28, tipX - 8, tipY - 23, tipX + 10, tipY);
    ctx.bezierCurveTo(tipX - 19, tipY - 4, tipX + 4, -2, rootX + 12, 29);
    ctx.closePath();
    ctx.fillStyle = wave;
    ctx.fill();
    ctx.strokeStyle = foam;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-80, 86);
  ctx.bezierCurveTo(-73, 30, -35, 16, -29, -25);
  ctx.bezierCurveTo(-27, -66, 27, -66, 29, -25);
  ctx.bezierCurveTo(35, 16, 73, 30, 80, 86);
  ctx.closePath();
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.strokeStyle = foam;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-65 + i * 10, 58 + i * 6);
    ctx.bezierCurveTo(-20, 34 + i * 8, 10, 94 - i * 10, 66 - i * 8, 53 + i * 8);
    ctx.strokeStyle = wave;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  if (!silhouette) {
    glow(ctx, 0, -12, 48, 'rgba(58,215,219,.35)');
    ctx.beginPath();
    ctx.moveTo(-26, -13);
    ctx.quadraticCurveTo(0, -32, 26, -13);
    ctx.quadraticCurveTo(0, 7, -26, -13);
    ctx.fillStyle = '#91E9D8';
    ctx.fill();
    ellipse(ctx, 0, -13, 5, 10, '#071A26');
    ellipse(ctx, 1, -16, 2, 3, '#FFF4BD');
    for (let i = 0; i < 4; i++) {
      const y = -35 - i * 9 + Math.sin(time * .4 + i) * 2;
      ellipse(ctx, -50 + i * 32, y, 2.2, 2.2, '#83D9D1');
    }
  }
}

/** Paint a Warden at a center point. `size` is the portrait's diameter. */
export function paintWarden(ctx, index, x, y, size, options = {}) {
  const { silhouette = false, frame = true, time = 0, opacity = 1 } = options;
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(x, y);
  ctx.scale(size / 200, size / 200);
  if (frame) {
    glow(ctx, 0, 0, 124, index === 1 ? 'rgba(42,168,224,.16)' : 'rgba(255,200,102,.1)');
    ellipse(ctx, 0, 0, 99, 99, '#071923', '#C39D58', 3.5);
    ellipse(ctx, 0, 0, 91, 91, '#132D3D', '#435D62', 1);
    for (let i = 0; i < 12; i++) {
      const angle = i * TAU / 12;
      ellipse(ctx, Math.cos(angle) * 95, Math.sin(angle) * 95, 2, 2, '#F2D894');
    }
    ctx.beginPath();
    ctx.arc(0, 0, 89, 0, TAU);
    ctx.clip();
    const backdrop = ctx.createLinearGradient(0, -90, 0, 90);
    backdrop.addColorStop(0, '#254958');
    backdrop.addColorStop(1, '#0B1D29');
    ctx.fillStyle = backdrop;
    ctx.fillRect(-90, -90, 180, 180);
    for (let i = 0; i < 13; i++) {
      ctx.strokeStyle = 'rgba(161,205,204,.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-100 + i * 17, -90);
      ctx.lineTo(-145 + i * 17, 90);
      ctx.stroke();
    }
  }
  if (index === 0) gullMother(ctx, silhouette);
  else if (index === 1) bellDiver(ctx, silhouette);
  else ninthTide(ctx, silhouette, time);
  ctx.restore();
}

/** Lighthouse with its base at (x,y); used by title, endings, and the table. */
export function paintLighthouse(ctx, x, y, height, options = {}) {
  const {
    lit = true,
    time = 0,
    beam = true,
    beamAngle = -.08,
    opacity = 1,
  } = options;
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(x, y);
  ctx.scale(height / 400, height / 400);
  const lampY = -342;
  if (lit && beam) {
    const angle = beamAngle + Math.sin(time * .16) * .15;
    ctx.save();
    ctx.translate(0, lampY);
    ctx.rotate(angle);
    const light = ctx.createLinearGradient(0, 0, 1100, 0);
    light.addColorStop(0, 'rgba(255,200,102,.3)');
    light.addColorStop(.5, 'rgba(255,200,102,.13)');
    light.addColorStop(1, 'rgba(255,200,102,0)');
    path(ctx, [[0, -9], [1200, -185], [1200, 195], [0, 9]], light);
    ctx.restore();
    glow(ctx, 0, lampY, 130, 'rgba(255,179,71,.23)');
  }
  // Basalt rock and the broad foot of the tower.
  path(ctx, [[-142, 18], [-105, -14], [-61, -6], [-26, -25], [35, -16],
    [67, -30], [105, -2], [145, 18]], '#081820', '#3A5560', 2);
  const stone = ctx.createLinearGradient(-60, 0, 60, 0);
  stone.addColorStop(0, '#172D39');
  stone.addColorStop(.4, lit ? '#8A8E7B' : '#405460');
  stone.addColorStop(.65, lit ? '#A8A58C' : '#52616A');
  stone.addColorStop(1, '#1D3541');
  path(ctx, [[-60, 0], [-33, -300], [33, -300], [60, 0]], stone, '#091A23', 4);
  for (let i = 1; i < 8; i++) {
    const yy = -i * 36;
    const half = 60 - i * 3.2;
    ctx.strokeStyle = 'rgba(12,30,39,.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-half, yy);
    ctx.lineTo(half, yy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i % 2 ? -10 : 17, yy);
    ctx.lineTo(i % 2 ? -12 : 18, yy + 36);
    ctx.stroke();
  }
  // An offset spiralling stripe adds a strong, recognisable thumbnail motif.
  path(ctx, [[-43, -182], [43, -222], [40, -255], [-39, -219]], '#1D3F4B');
  path(ctx, [[-52, -80], [50, -125], [47, -158], [-49, -119]], '#1D3F4B');
  ctx.fillStyle = '#0C222E';
  ctx.fillRect(-12, -66, 24, 62);
  ellipse(ctx, 0, -64, 12, 14, '#0C222E');
  ctx.strokeStyle = '#D0A65E';
  ctx.lineWidth = 2;
  ctx.strokeRect(-8, -63, 16, 59);
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = lit ? '#FFC866' : '#132C38';
    ctx.fillRect(-6, -154 - i * 87, 12, 23);
  }
  // Gallery, railings, lantern glass, and copper roof.
  path(ctx, [[-47, -299], [47, -299], [52, -291], [-52, -291]], '#AB8B55', '#152A33', 2);
  ctx.strokeStyle = '#637B7C';
  ctx.lineWidth = 3;
  ctx.strokeRect(-53, -318, 106, 20);
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 22, -319);
    ctx.lineTo(i * 22, -298);
    ctx.stroke();
  }
  ctx.fillStyle = '#132A35';
  ctx.fillRect(-32, -365, 64, 61);
  const glass = ctx.createLinearGradient(-30, 0, 30, 0);
  glass.addColorStop(0, lit ? '#8D6933' : '#172D38');
  glass.addColorStop(.5, lit ? '#FFF0AA' : '#31434C');
  glass.addColorStop(1, lit ? '#C58A3B' : '#172D38');
  ctx.fillStyle = glass;
  ctx.fillRect(-28, -360, 56, 47);
  if (lit) glow(ctx, 0, lampY, 45, 'rgba(255,229,135,.7)');
  else {
    const ember = .5 + Math.sin(time * 4.7) * .14;
    ctx.globalAlpha *= ember;
    glow(ctx, 0, -322, 15, 'rgba(255,90,54,.6)');
    ellipse(ctx, 0, -321, 3, 2, '#FF5A36');
    ctx.globalAlpha /= ember;
  }
  ctx.strokeStyle = '#142C37';
  ctx.lineWidth = 5;
  ctx.strokeRect(-32, -365, 64, 61);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 18, -365);
    ctx.lineTo(i * 18, -306);
    ctx.stroke();
  }
  path(ctx, [[-45, -367], [0, -399], [45, -367]], '#203D46', '#79918C', 2);
  ellipse(ctx, 0, -400, 4, 4, '#BD9C62');
  ctx.restore();
}
