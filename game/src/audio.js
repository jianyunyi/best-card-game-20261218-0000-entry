// THE NINTH TIDE — small, original WebAudio instruments; no samples or downloads.

const NOTE = {
  C3: 130.81, G3: 196.00, C4: 261.63, D4: 293.66,
  E4: 329.63, G4: 392.00, A4: 440.00, C5: 523.25,
  D5: 587.33, E5: 659.25, G5: 783.99, C6: 1046.50,
};

function noiseRandom(seed) {
  let word = seed >>> 0;
  return () => {
    word += 0x6D2B79F5;
    let n = Math.imul(word ^ word >>> 15, word | 1);
    n ^= n + Math.imul(n ^ n >>> 7, n | 61);
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}

/** Lazy audio creation preserves autoplay rules and keeps Node imports harmless. */
export class Audio {
  constructor() {
    this.context = null;
    this.master = null;
    this.compressor = null;
    this.noiseBuffer = null;
    this._muted = false;
    this.volume = 0.34;
    this.failed = false;
    this.lastDealAt = -10;
    this.active = new Set();
    try {
      this._muted = globalThis.localStorage?.getItem('ninthtide-muted') === '1';
    } catch {
      // Private browsing may deny storage; audio still works for this session.
    }
  }

  get muted() {
    return this._muted;
  }

  unlock() {
    if (this.failed) return;
    if (!this.context) {
      const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioContext) return;
      try {
        this.context = new AudioContext();
        this.master = this.context.createGain();
        this.master.gain.value = this._muted ? 0 : this.volume;
        this.compressor = this.context.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 5;
        this.compressor.attack.value = 0.003;
        this.compressor.release.value = 0.18;
        this.master.connect(this.compressor);
        this.compressor.connect(this.context.destination);
        this.buildNoise();
      } catch {
        this.failed = true;
        return;
      }
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
  }

  toggle() {
    this._muted = !this._muted;
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(this._muted ? 0 : this.volume, this.context.currentTime, 0.025);
    }
    try {
      globalThis.localStorage?.setItem('ninthtide-muted', this._muted ? '1' : '0');
    } catch {
      // Persistence is optional; muting is immediate even without it.
    }
    return this._muted;
  }

  buildNoise() {
    const samples = this.context.sampleRate;
    this.noiseBuffer = this.context.createBuffer(1, samples, samples);
    const channel = this.noiseBuffer.getChannelData(0);
    const random = noiseRandom(0x71DE);
    for (let i = 0; i < samples; i++) channel[i] = random() * 2 - 1;
  }

  /** A pitched voice. Each voice owns and releases its audio graph nodes. */
  tone(frequency, duration, options = {}) {
    if (!this.context || !this.master || this._muted) return;
    const start = this.context.currentTime + (options.delay || 0);
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    const level = options.level ?? 0.22;
    oscillator.type = options.type || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(20, frequency), start);
    if (options.end) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, options.end), start + duration);
    oscillator.detune.value = options.detune || 0;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), start + (options.attack || 0.008));
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(this.master);
    this.active.add(oscillator);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      this.active.delete(oscillator);
    };
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  /** Filtered noise supplies papery swish and spray without audio files. */
  noise(duration, frequency, options = {}) {
    if (!this.context || !this.noiseBuffer || this._muted) return;
    const start = this.context.currentTime + (options.delay || 0);
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const envelope = this.context.createGain();
    source.buffer = this.noiseBuffer;
    filter.type = options.filter || 'bandpass';
    filter.frequency.setValueAtTime(frequency, start);
    filter.Q.value = options.q || 0.7;
    if (options.end) filter.frequency.exponentialRampToValueAtTime(options.end, start + duration);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(options.level || 0.14, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(this.master);
    this.active.add(source);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      envelope.disconnect();
      this.active.delete(source);
    };
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  bell(frequency, duration, delay = 0, level = 0.2) {
    this.tone(frequency, duration, { delay, level });
    this.tone(frequency * 2.76, duration * 0.48, { delay, level: level * 0.23 });
    this.tone(frequency * 5.4, duration * 0.19, { delay, level: level * 0.08 });
  }

  play(name, options = {}) {
    if (!this.context || this.context.state !== 'running' || this._muted) return;
    if (this.active.size > 70) return;
    if (name === 'deal' || name === 'draw') {
      if (this.context.currentTime - this.lastDealAt < 0.045) return;
      this.lastDealAt = this.context.currentTime;
      this.noise(0.13, 1800, { end: 500, level: 0.1 });
      this.tone(220, 0.08, { end: 130, level: 0.1, type: 'triangle', delay: 0.055 });
    } else if (name === 'play') {
      this.tone(150, 0.2, { end: 55, level: 0.38, type: 'triangle' });
      this.noise(0.085, 600, { level: 0.17, filter: 'lowpass' });
      this.tone(430, 0.09, { end: 190, delay: 0.035, level: 0.05 });
    } else if (name === 'hit') {
      this.tone(85, 0.3, { end: 28, level: 0.42, type: 'triangle' });
      this.noise(0.16, 650, { end: 120, level: 0.2, filter: 'lowpass' });
    } else if (name === 'block') {
      this.bell(510, 0.32, 0, 0.17);
      this.tone(724, 0.14, { level: 0.09, type: 'triangle' });
    } else if (name === 'heal') {
      this.tone(NOTE.E5, 0.6, { level: 0.15, attack: 0.025 });
      this.tone(NOTE.G5, 0.6, { level: 0.14, delay: 0.1 });
    } else if (name === 'resonance') {
      [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((frequency, index) => {
        this.bell(frequency, 1.2, index * 0.085, 0.2);
      });
      this.noise(0.8, 1200, { end: 4400, level: 0.06 });
    } else if (name === 'victory') {
      const melody = [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.G4, NOTE.C5];
      melody.forEach((frequency, index) => this.bell(frequency, 1.6, index * 0.17, 0.2));
      this.tone(NOTE.C3, 3.1, { level: 0.22, attack: 0.06, delay: 0.55 });
      [NOTE.C4, NOTE.E4, NOTE.G4].forEach(frequency => {
        this.tone(frequency, 2.8, { level: 0.065, delay: 0.85, attack: 0.05 });
      });
    } else if (name === 'defeat') {
      this.bell(65.41, 3.5, 0, 0.35);
      this.tone(69.3, 3.2, { level: 0.15, delay: 0.2, attack: 0.08 });
      this.noise(1.8, 300, { end: 60, level: 0.1, filter: 'lowpass', delay: 0.1 });
    } else if (name === 'intent' || name === 'enemyPlay') {
      this.tone(130.81, 0.25, { level: 0.15, type: 'triangle', end: 98 });
      this.noise(0.16, 750, { level: 0.08 });
    } else if (name === 'illegal') {
      this.tone(82, 0.12, { type: 'triangle', level: 0.2 });
      this.tone(77, 0.12, { type: 'triangle', delay: 0.08, level: 0.15 });
    } else if (name === 'shuffle') {
      for (let i = 0; i < 4; i++) this.noise(0.11, 1800 - i * 160, { level: 0.06, delay: i * 0.04 });
    } else if (name === 'relic' || name === 'select') {
      this.bell(NOTE.G4, 0.8, 0, 0.17);
      this.bell(NOTE.C5, 1.1, 0.12, 0.19);
    } else if (name === 'hover') {
      this.tone(options.frequency || NOTE.G4, 0.045, { level: 0.025, type: 'triangle' });
    }
  }

  /** Stop scheduled tails on teardown without leaving oscillators connected. */
  dispose() {
    for (const source of this.active) {
      try { source.stop(); } catch { /* A voice may already have ended. */ }
    }
    this.active.clear();
    this.context?.close().catch(() => {});
    this.context = null;
    this.master = null;
  }
}
