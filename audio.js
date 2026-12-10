// ============================================================================
// audio.js — V10 : Synthétiseur Web Audio Complet (Multi-Kills, Upgrade, Death, Ping)
// ============================================================================
const SoundFX = {
  ctx: null,
  enabled: true,
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, endFreq, duration, type = 'sine', vol = 0.11) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  },
  arrow() { this.tone(720, 260, 0.08, 'triangle', 0.09); },
  skill1() { this.tone(940, 310, 0.17, 'sawtooth', 0.1); },
  skill2() { this.tone(440, 880, 0.2, 'sine', 0.11); },
  ulti() {
    this.tone(240, 780, 0.26, 'sawtooth', 0.12);
    setTimeout(() => this.tone(620, 180, 0.22, 'triangle', 0.11), 90);
  },
  hit() { this.tone(180, 85, 0.05, 'square', 0.06); },
  buy() {
    this.tone(660, 990, 0.09, 'sine', 0.11);
    setTimeout(() => this.tone(990, 1320, 0.12, 'sine', 0.11), 80);
  },
  levelUp() {
    this.tone(440, 660, 0.14, 'triangle', 0.12);
    setTimeout(() => this.tone(660, 880, 0.2, 'triangle', 0.12), 110);
  },
  upgrade() { this.tone(880, 1320, 0.12, 'sine', 0.11); },
  kill() { this.tone(520, 1040, 0.24, 'sawtooth', 0.11); },
  multiKill() {
    this.tone(520, 780, 0.14, 'sawtooth', 0.12);
    setTimeout(() => this.tone(780, 1180, 0.22, 'sawtooth', 0.13), 120);
  },
  death() { this.tone(260, 90, 0.45, 'sawtooth', 0.12); },
  ping() { this.tone(1100, 1100, 0.1, 'sine', 0.11); }
};
