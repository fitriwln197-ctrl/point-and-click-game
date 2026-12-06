// audio.js — every sound is synthesized with the Web Audio API; no audio
// files, no network. One job: turn game events into small procedural
// sounds, plus a quiet night-market pad, with a working mute toggle.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.padNodes = null;
  }

  // Browsers only allow audio after a user gesture: call from the first
  // pointer or key handler, never on page load.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.startNightPad();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) void this.ctx.resume();
    if (!this.muted) this.ensure();
    return this.muted;
  }

  // A short sine blip that slides up: UI clicks and hotspot taps.
  click() {
    this.blip(660, 880, 0.07, 0.12);
  }

  // A two-note chime: picking up the brass key or the moon oil.
  pickup() {
    this.blip(523, 523, 0.09, 0.14);
    window.setTimeout(() => this.blip(784, 784, 0.12, 0.14), 90);
  }

  // A low thunk plus a metallic tick: the old chest unlocking.
  unlock() {
    this.blip(180, 90, 0.16, 0.22);
    window.setTimeout(() => this.blip(1200, 900, 0.05, 0.1), 120);
  }

  // Filtered noise swell: a lantern catching flame.
  flame() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const dur = 0.5;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    this.blip(392, 784, 0.25, 0.08);
  }

  // A soft cat meow: two quick descending slides.
  meow() {
    this.blip(700, 480, 0.16, 0.12);
    window.setTimeout(() => this.blip(620, 430, 0.12, 0.08), 140);
  }

  // A rising arpeggio: all three lanterns lit before dawn.
  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => window.setTimeout(() => this.blip(f, f, 0.3, 0.16), i * 130));
  }

  // A slow falling phrase: dawn arrived with lanterns still dark.
  lose() {
    const notes = [392, 330, 262];
    notes.forEach((f, i) => window.setTimeout(() => this.blip(f, f * 0.94, 0.4, 0.12), i * 220));
  }

  // One oscillator voice with an envelope; skipped entirely while muted.
  blip(fromFreq, toFreq, duration, volume) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fromFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, toFreq), ctx.currentTime + duration);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.05);
  }

  // A very quiet two-oscillator drone with a slow tremolo: night air.
  startNightPad() {
    if (!this.ctx || this.padNodes) return;
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0.035;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(gain.gain);
    const voices = [110, 164.8, 220].map((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start();
      return osc;
    });
    gain.connect(ctx.destination);
    lfo.start();
    this.padNodes = { gain, voices, lfo };
  }
}
