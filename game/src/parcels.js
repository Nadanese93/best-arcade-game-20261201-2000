// Metro Rush — parcels: the courier's pay. Collect brown parcels for points;
// golden parcels are worth 5x but sit in the tightest gaps, so they pay for risk.
export class Parcels {
  constructor(rng) {
    this.rng = rng;
    this.items = [];
    this.spawnTimer = 0;
  }
  reset() { this.items = []; this.spawnTimer = 0.8; }
  update(dt, wave, road) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.9 + this.rng() * 0.8;
      const lanes = road.lanes;
      const golden = this.rng() < 0.16;
      this.items.push({
        x: lanes[Math.floor(this.rng() * lanes.length)],
        y: -40,
        golden,
        bob: this.rng() * Math.PI * 2,
      });
    }
    for (const p of this.items) { p.y += wave.speed * dt; p.bob += dt * 5; }
    this.items = this.items.filter((p) => p.y < 780);
  }
  draw(ctx) {
    for (const p of this.items) {
      const bob = Math.sin(p.bob) * 3;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(0, 20, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
      const s = p.golden ? 34 : 28;
      ctx.fillStyle = p.golden ? '#ffd23f' : '#b5793a';
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.strokeStyle = p.golden ? '#8a6d00' : '#6e4518';
      ctx.lineWidth = 3;
      ctx.strokeRect(-s / 2, -s / 2, s, s);
      ctx.beginPath(); ctx.moveTo(0, -s / 2); ctx.lineTo(0, s / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s / 2, 0); ctx.lineTo(s / 2, 0); ctx.stroke();
      if (p.golden) {
        ctx.fillStyle = '#fff';
        ctx.font = '900 15px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, 1);
      }
      ctx.restore();
    }
  }
}
