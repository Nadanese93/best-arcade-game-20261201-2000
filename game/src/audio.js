// Metro Rush — sound: WebAudio-synthesised effects only. No files, no network.
// A tiny synth: pickup blip, near-miss whoosh, crash thud, wave fanfare.
export class AudioFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  setMuted(m) { this.muted = m; }
  tone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur);
  }
  pickup(golden) {
    this.tone(golden ? 880 : 660, 0.09, 'square', 0.12);
    setTimeout(() => this.tone(golden ? 1320 : 990, 0.1, 'square', 0.1), 60);
  }
  nearMiss() { this.tone(300, 0.22, 'sawtooth', 0.1, 900); }
  crash() {
    this.tone(160, 0.4, 'sawtooth', 0.22, 40);
    this.tone(70, 0.5, 'triangle', 0.2, 30);
  }
  waveUp() {
    [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.14, 'square', 0.12), i * 90));
  }
  click() { this.tone(440, 0.05, 'square', 0.08); }
}
