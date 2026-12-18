// THE NINTH TIDE — seeded particles, impact lettering and bounded transient animation.

const COLOURS = {
  ember: '#FF5A36',
  tide: '#2AA8E0',
  thorn: '#58C23A',
  gale: '#A66BFF',
  gold: '#FFD23F',
};
const TAU = Math.PI * 2;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const easeOut = value => 1 - Math.pow(1 - value, 3);

// This generator is local to presentation: extra particles never consume a shuffle.
function visualRandom(seed) {
  let word = seed >>> 0;
  return () => {
    word += 0x6D2B79F5;
    let mixed = word;
    mixed = Math.imul(mixed ^ mixed >>> 15, mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, mixed | 61);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}

function drawDiamond(ctx, size) {
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.65, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.65, 0);
  ctx.closePath();
}

function drawBurstShape(ctx, suit, radius) {
  ctx.beginPath();
  if (suit === 'ember') {
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.88, radius * 0.65);
    ctx.lineTo(-radius * 0.88, radius * 0.65);
    ctx.closePath();
  } else if (suit === 'thorn') {
    drawDiamond(ctx, radius);
  } else if (suit === 'gale') {
    ctx.roundRect(-radius * 0.72, -radius * 0.72, radius * 1.44, radius * 1.44, radius * 0.18);
  } else {
    ctx.arc(0, 0, radius * 0.8, 0, TAU);
  }
}

/**
 * Runtime-only effects. All timestamps come from the caller, so screenshot mode
 * can freeze at an exact instant without creating a separate rendering path.
 */
export class Effects {
  constructor(seed = 7) {
    this.random = visualRandom(seed ^ 0x9E3779B9);
    this.particles = [];
    this.labels = [];
    this.rings = [];
    this.flashes = [];
    this.dealStarted = -10000;
    this.dealCount = 0;
    this.illegalIndex = -1;
    this.illegalUntil = -10000;
    this.shakePower = 0;
    this.shakeOffset = { x: 0, y: 0 };
    this.clock = 0;
    this.victoryStarted = null;
    this.defeatStarted = null;
    this.playerHp = null;
    this.enemyHp = null;
    this.hpTargets = { player: 60, enemy: 42 };
    this.soundEvents = [];
  }

  get shake() {
    return this.shakeOffset;
  }

  clear() {
    this.particles.length = 0;
    this.labels.length = 0;
    this.rings.length = 0;
    this.flashes.length = 0;
    this.soundEvents.length = 0;
    this.shakePower = 0;
    this.shakeOffset = { x: 0, y: 0 };
    this.victoryStarted = null;
    this.defeatStarted = null;
    this.illegalIndex = -1;
  }

  /** Tween displayed HP without changing the duel's integer life totals. */
  syncHp(state, immediate = false) {
    this.hpTargets.player = state.player?.hp ?? this.hpTargets.player;
    this.hpTargets.enemy = state.enemy?.hp ?? this.hpTargets.enemy;
    if (immediate || this.playerHp === null) this.playerHp = this.hpTargets.player;
    if (immediate || this.enemyHp === null) this.enemyHp = this.hpTargets.enemy;
  }

  /** Consume the state machine's audit events once, after a completed action. */
  consume(events = [], state = {}, now = 0) {
    this.clock = now;
    this.syncHp(state);
    for (const event of events) {
      const type = event.type;
      const amount = event.amount ?? event.value ?? event.damage ?? 0;
      const player = event.target === 'player';
      const suit = event.suit || 'tide';
      if (type === 'duel') {
        this.dealStarted = -10000;
        this.dealCount = 0;
        this.syncHp(state, true);
      } else if (type === 'deal' || type === 'draw') {
        if (now - this.dealStarted > 350) {
          this.dealStarted = now;
          this.dealCount = event.count ?? state.hand?.length ?? 5;
        }
        this.soundEvents.push('deal');
      } else if (type === 'play') {
        this.burst(suit, 714, 286, 18, now);
        this.soundEvents.push('play');
      } else if (type === 'hit' || type === 'damage') {
        this.label(`−${amount}`, player ? 250 : 940, player ? 333 : 105,
          player ? '#FF7B75' : '#FFF1A8', now);
        this.shakePower = Math.min(12, Math.max(this.shakePower, amount >= 10 ? 8 : 2.5));
        this.flashes.push({ player, born: now, duration: 180, colour: '#E8454F' });
        this.soundEvents.push('hit');
      } else if (type === 'block') {
        this.label(`+${amount}`, player ? 290 : 940, player ? 324 : 110,
          '#91E4FF', now, 42);
        this.soundEvents.push('block');
      } else if (type === 'heal') {
        this.label(`+${amount}`, player ? 250 : 940, player ? 333 : 105,
          '#4FE08A', now, 48);
        this.soundEvents.push('heal');
      } else if (type === 'resonance') {
        this.rings = [{ suit, born: now, duration: 1100, x: 640, y: 285 }];
        this.burst(suit, 640, 285, 32, now);
        this.label('RESONANCE', 640, 264, '#FFF1A8', now, 30);
        this.soundEvents.push('resonance');
      } else if (type === 'illegal') {
        this.illegalIndex = event.index ?? -1;
        this.illegalUntil = now + 400;
        this.soundEvents.push('illegal');
      } else if (type === 'victory') {
        this.victoryStarted = now;
        this.confetti(now);
        this.soundEvents.push('victory');
      } else if (type === 'defeat') {
        this.defeatStarted = now;
        this.particles.length = 0;
        this.soundEvents.push('defeat');
      } else if (type === 'intent' || type === 'enemyPlay') {
        this.soundEvents.push('intent');
      } else if (type === 'reshuffle' || type === 'shuffle') {
        this.soundEvents.push('shuffle');
      } else if (type === 'relic') {
        this.burst('gold', 640, 290, 22, now);
        this.soundEvents.push('relic');
      }
    }
    // At most three visual groups compete with cards: sparks, text and one ring.
    this.labels = this.labels.slice(-2);
    this.flashes = this.flashes.slice(-1);
  }

  drainSounds() {
    const result = [...new Set(this.soundEvents)];
    this.soundEvents.length = 0;
    return result;
  }

  label(text, x, y, colour, now = this.clock, size = 64) {
    this.labels.push({ text, x, y, colour, size, born: now, duration: 1050 });
    this.labels = this.labels.slice(-2);
  }

  burst(suit, x, y, count = 18, now = this.clock) {
    const colour = COLOURS[suit] || COLOURS.gold;
    for (let i = 0; i < count; i++) {
      const angle = this.random() * TAU;
      const speed = 30 + this.random() * 115;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 2 + this.random() * 4,
        angle: this.random() * TAU,
        spin: (this.random() - 0.5) * 5,
        born: now,
        duration: 450 + this.random() * 450,
        suit,
        colour,
        confetti: false,
      });
    }
    this.particles = this.particles.slice(-64);
  }

  confetti(now = this.clock) {
    const palette = ['#FFD23F', '#FFF1A8', '#FFC866', '#2AA8E0'];
    for (let i = 0; i < 80; i++) {
      this.particles.push({
        x: 80 + this.random() * 1120,
        y: -20 - this.random() * 460,
        vx: (this.random() - 0.5) * 55,
        vy: 45 + this.random() * 100,
        size: 2 + this.random() * 5,
        angle: this.random() * TAU,
        spin: (this.random() - 0.5) * 5,
        born: now,
        duration: 4500 + this.random() * 2000,
        suit: 'gold',
        colour: palette[i % palette.length],
        confetti: true,
      });
    }
    this.particles = this.particles.slice(-96);
  }

  /** A millisecond timestep; physics uses seconds internally. */
  update(dt, now) {
    const elapsed = clamp(dt, 0, 50) / 1000;
    this.clock = now;
    this.particles = this.particles.filter(particle => now - particle.born < particle.duration);
    for (const particle of this.particles) {
      particle.x += particle.vx * elapsed;
      particle.y += particle.vy * elapsed;
      particle.angle += particle.spin * elapsed;
      if (!particle.confetti) {
        particle.vx *= Math.pow(0.18, elapsed);
        particle.vy += (particle.suit === 'ember' ? -45 : 55) * elapsed;
      } else {
        particle.vx += Math.sin(now * 0.001 + particle.angle) * elapsed * 20;
      }
    }
    this.labels = this.labels.filter(label => now - label.born < label.duration);
    this.rings = this.rings.filter(ring => now - ring.born < ring.duration);
    this.flashes = this.flashes.filter(flash => now - flash.born < flash.duration);
    this.shakePower *= Math.pow(0.001, elapsed);
    if (this.shakePower < 0.1) this.shakePower = 0;
    this.shakeOffset = {
      x: Math.sin(now * 0.092) * this.shakePower,
      y: Math.cos(now * 0.077) * this.shakePower * 0.6,
    };
    const follow = 1 - Math.pow(0.0001, elapsed);
    if (this.playerHp !== null) this.playerHp += (this.hpTargets.player - this.playerHp) * follow;
    if (this.enemyHp !== null) this.enemyHp += (this.hpTargets.enemy - this.enemyHp) * follow;
  }

  /** Staggered deal trajectory, including a back-to-face horizontal flip. */
  dealProgress(index, now = this.clock) {
    const progress = clamp((now - this.dealStarted - index * 65) / 450, 0, 1);
    return {
      progress,
      eased: easeOut(progress),
      offsetX: (1 - easeOut(progress)) * 560,
      offsetY: (1 - easeOut(progress)) * -230,
      scaleX: Math.max(0.03, Math.abs(Math.cos(progress * Math.PI))),
      back: progress < 0.5,
      rotation: (1 - progress) * 0.45,
    };
  }

  cardShake(index, now = this.clock) {
    if (index !== this.illegalIndex || now >= this.illegalUntil) return 0;
    const decay = clamp((this.illegalUntil - now) / 400, 0, 1);
    return Math.sin(now * 0.085) * 10 * decay;
  }

  render(ctx, now = this.clock) {
    ctx.save();
    this.renderRings(ctx, now);
    this.renderParticles(ctx, now);
    this.renderLabels(ctx, now);
    ctx.restore();
  }

  renderParticles(ctx, now) {
    for (const particle of this.particles) {
      if (!particle.confetti && (particle.y < 180 || particle.y > 397)) continue;
      const age = clamp((now - particle.born) / particle.duration, 0, 1);
      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.angle);
      ctx.globalAlpha = Math.min(0.8, (1 - age) * 1.4);
      ctx.fillStyle = particle.colour;
      ctx.strokeStyle = particle.colour;
      ctx.shadowColor = particle.colour;
      ctx.shadowBlur = 9;
      if (particle.confetti) {
        ctx.fillRect(-particle.size / 2, -particle.size, particle.size, particle.size * 2);
      } else if (particle.suit === 'gale') {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-particle.size * 2, 0);
        ctx.quadraticCurveTo(0, -particle.size * 1.5, particle.size * 2, 0);
        ctx.stroke();
      } else {
        drawBurstShape(ctx, particle.suit, particle.size);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  renderLabels(ctx, now) {
    for (const label of this.labels) {
      const age = clamp((now - label.born) / label.duration, 0, 1);
      const arrival = Math.min(1, age * 8);
      const pop = 1 + Math.sin(arrival * Math.PI) * 0.2;
      ctx.save();
      ctx.translate(label.x, label.y - age * 42);
      ctx.scale(pop, pop);
      ctx.globalAlpha = Math.min(1, (1 - age) * 2.5);
      ctx.font = `900 ${label.size}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#061218';
      ctx.fillStyle = label.colour;
      ctx.strokeText(label.text, 0, 0);
      ctx.fillText(label.text, 0, 0);
      ctx.restore();
    }
  }

  renderRings(ctx, now) {
    for (const ring of this.rings) {
      const age = clamp((now - ring.born) / ring.duration, 0, 1);
      const radius = 35 + easeOut(age) * 110;
      const colour = COLOURS[ring.suit] || COLOURS.gold;
      ctx.save();
      ctx.translate(ring.x, ring.y);
      ctx.globalAlpha = Math.min(0.7, (1 - age) * 1.1);
      ctx.strokeStyle = colour;
      ctx.lineWidth = Math.max(1, 7 * (1 - age));
      ctx.shadowColor = colour;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.stroke();
      ctx.rotate(age * 0.7);
      drawBurstShape(ctx, ring.suit, radius * 0.55);
      ctx.strokeStyle = '#FFF1A8';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }
}
