// ArtiCasa — Industrial Sound Engine (Web Audio API)
// All sounds synthesized — no external files needed

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.3;
    this.masterGain.connect(this.ctx.destination);
    this.initialized = true;
  }

  enable() {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = true;
  }

  disable() {
    this.enabled = false;
  }

  toggle() {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
    return this.enabled;
  }

  // === NOISE GENERATORS ===
  _createNoiseBuffer(duration = 1) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // === INDUSTRIAL SOUND EFFECTS ===

  // Metal clang — for hero key reveal
  metalClang(intensity = 0.5) {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    // Multiple metallic harmonics
    const freqs = [220, 440, 880, 1320, 2640];
    freqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * (1 + Math.random() * 0.02), t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 1.5);

      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 15;

      gain.gain.setValueAtTime(intensity * (0.4 / (i + 1)), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5 + Math.random() * 0.5);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 2);
    });

    // Impact noise burst
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(0.1);
    const noiseGain = this.ctx.createGain();
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 2000;
    noiseGain.gain.setValueAtTime(intensity * 0.3, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(t);
  }

  // Machinery hum — ambient background
  machineryHum(duration = 3) {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 55;
    osc2.type = 'square';
    osc2.frequency.value = 110;

    lfo.type = 'sine';
    lfo.frequency.value = 2;
    lfoGain.gain.value = 5;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.5);
    gain.gain.linearRampToValueAtTime(0.08, t + duration - 0.5);
    gain.gain.linearRampToValueAtTime(0.001, t + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200;
    filter.Q.value = 5;

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc2.start(t);
    lfo.start(t);
    osc.stop(t + duration);
    osc2.stop(t + duration);
    lfo.stop(t + duration);
  }

  // Ratchet click — for timeline phases
  ratchetClick() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.05);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.1);

    // Secondary click
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(800, t + 0.02);
    osc2.frequency.exponentialRampToValueAtTime(100, t + 0.06);
    gain2.gain.setValueAtTime(0.15, t + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc2.connect(gain2);
    gain2.connect(this.masterGain);
    osc2.start(t + 0.02);
    osc2.stop(t + 0.1);
  }

  // Concrete rumble — ambient
  concreteRumble(duration = 2) {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(duration);
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.value = 150;
    filter.Q.value = 2;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.3);
    gain.gain.linearRampToValueAtTime(0.12, t + duration - 0.5);
    gain.gain.linearRampToValueAtTime(0.001, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  // Power drill whir
  drillWhir(duration = 1.5) {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.linearRampToValueAtTime(2000, t + 0.3);
    osc.frequency.linearRampToValueAtTime(1800, t + duration - 0.3);
    osc.frequency.linearRampToValueAtTime(100, t + duration);

    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    filter.Q.value = 3;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.1, t + 0.2);
    gain.gain.linearRampToValueAtTime(0.08, t + duration - 0.3);
    gain.gain.linearRampToValueAtTime(0.001, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + duration);
  }

  // Welding sparks — digital-industrial hybrid
  weldingSparks() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    for (let i = 0; i < 5; i++) {
      const delay = Math.random() * 0.4;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(3000 + Math.random() * 4000, t + delay);
      osc.frequency.exponentialRampToValueAtTime(500, t + delay + 0.05);

      gain.gain.setValueAtTime(0.08, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + delay);
      osc.stop(t + delay + 0.1);
    }

    // Digital beep overlay
    const beep = this.ctx.createOscillator();
    const beepGain = this.ctx.createGain();
    beep.type = 'sine';
    beep.frequency.value = 1200;
    beepGain.gain.setValueAtTime(0.06, t + 0.1);
    beepGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    beep.connect(beepGain);
    beepGain.connect(this.masterGain);
    beep.start(t + 0.1);
    beep.stop(t + 0.6);
  }

  // Crane cable tension + wind
  craneTension(duration = 2) {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    // Cable creak
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.linearRampToValueAtTime(320, t + duration * 0.5);
    osc.frequency.linearRampToValueAtTime(260, t + duration);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.5);
    gain.gain.linearRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration);

    // Wind noise
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(duration);
    const windGain = this.ctx.createGain();
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 800;
    windFilter.Q.value = 0.5;
    windGain.gain.setValueAtTime(0.001, t);
    windGain.gain.linearRampToValueAtTime(0.08, t + 0.8);
    windGain.gain.linearRampToValueAtTime(0.001, t + duration);
    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.masterGain);
    noise.start(t);
  }

  // Key turning in lock — the payoff
  keyTurn() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    // Multiple mechanical clicks in sequence
    for (let i = 0; i < 4; i++) {
      const delay = i * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = i < 3 ? 'square' : 'sine';
      osc.frequency.setValueAtTime(600 + i * 200, t + delay);
      osc.frequency.exponentialRampToValueAtTime(200, t + delay + 0.04);

      gain.gain.setValueAtTime(0.15, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + delay);
      osc.stop(t + delay + 0.1);
    }

    // Final satisfying click
    setTimeout(() => {
      if (!this.enabled) return;
      const t2 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, t2);
      osc.frequency.exponentialRampToValueAtTime(700, t2 + 0.1);
      gain.gain.setValueAtTime(0.2, t2);
      gain.gain.exponentialRampToValueAtTime(0.001, t2 + 0.3);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t2);
      osc.stop(t2 + 0.4);
    }, 500);
  }

  // Steel whoosh — section transitions
  steelWhoosh() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(0.4);
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(200, t);
    filter.frequency.exponentialRampToValueAtTime(2000, t + 0.15);
    filter.frequency.exponentialRampToValueAtTime(400, t + 0.35);
    filter.Q.value = 2;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  // Blueprint paper drag
  paperDrag() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(0.6);
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'highpass';
    filter.frequency.value = 3000;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.1);
    gain.gain.linearRampToValueAtTime(0.04, t + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  // Camera shutter — portfolio
  cameraShutter() {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    // Shutter open
    const noise1 = this.ctx.createBufferSource();
    noise1.buffer = this._createNoiseBuffer(0.05);
    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.2, t);
    g1.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    noise1.connect(g1);
    g1.connect(this.masterGain);
    noise1.start(t);

    // Shutter close
    const noise2 = this.ctx.createBufferSource();
    noise2.buffer = this._createNoiseBuffer(0.05);
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.15, t + 0.08);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    noise2.connect(g2);
    g2.connect(this.masterGain);
    noise2.start(t + 0.08);
  }

  // Hydraulic press — preloader
  hydraulicPress(duration = 2) {
    if (!this.enabled) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(40, t);
    osc.frequency.linearRampToValueAtTime(80, t + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(100, t);
    filter.frequency.linearRampToValueAtTime(300, t + duration);
    filter.Q.value = 3;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.1, t + duration * 0.3);
    gain.gain.linearRampToValueAtTime(0.001, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + duration);
  }
}

const soundEngine = new SoundEngine();
