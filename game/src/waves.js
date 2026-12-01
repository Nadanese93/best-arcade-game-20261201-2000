// Metro Rush — waves: escalation you can read. Each wave adds traffic density
// and road speed and tightens the gaps; a wave lasts 25 seconds, then the
// next one rolls in with a banner and a jingle.
export const WAVE_SECONDS = 25;

// Wave n (1-based): density in cars/sec, scroll speed px/sec, truck share.
export function waveConfig(n) {
  return {
    number: n,
    density: Math.min(0.85 + (n - 1) * 0.22, 2.6),
    speed: Math.min(300 + (n - 1) * 42, 620),
    truckChance: Math.min(0.08 + (n - 1) * 0.03, 0.28),
    parcelValue: 10,
    goldenValue: 50,
    nearMissValue: 25,
  };
}

export class Waves {
  constructor() { this.reset(); }
  reset() {
    this.number = 1;
    this.timeInWave = 0;
    this.config = waveConfig(1);
    this.banner = 0;       // seconds left showing the wave banner
    this.bannerText = 'WAVE 1 — MORNING RUSH';
  }
  update(dt) {
    this.timeInWave += dt;
    if (this.banner > 0) this.banner -= dt;
    if (this.timeInWave >= WAVE_SECONDS) {
      this.number += 1;
      this.timeInWave = 0;
      this.config = waveConfig(this.number);
      this.banner = 2.4;
      const names = ['MORNING RUSH', 'LUNCH RUSH', 'AFTERNOON GRIDLOCK', 'EVENING SURGE', 'NIGHT SHIFT', 'MIDNIGHT MADNESS'];
      this.bannerText = `WAVE ${this.number} — ${names[Math.min(this.number - 1, names.length - 1)]}`;
      return true; // wave advanced
    }
    return false;
  }
}
