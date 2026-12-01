// Metro Rush — city traffic: cars, taxis and trucks that stream down the road.
// The nearest threat is always the brightest: brake lights glow red and grow
// as a vehicle closes on the bike.
export const CAR_COLORS = ['#ffd23f', '#e8e8e8', '#3f7fbf', '#c0392b', '#7d5ba6'];
export const TAXI = '#ffd23f';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Traffic {
  constructor(rng) {
    this.rng = rng;
    this.cars = [];
    this.spawnTimer = 0;
  }
  reset() { this.cars = []; this.spawnTimer = 0.4; }
  // wave: {density (cars/sec), speed, truckChance}; dt seconds.
  update(dt, wave, road) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 1 / wave.density;
      this.spawnCar(wave, road);
    }
    const scroll = wave.speed;
    for (const c of this.cars) {
      c.y += (scroll + c.extra) * dt;
      // Trucks lumber, taxis weave a little.
      if (c.kind === 'taxi') c.x += Math.sin(c.y * 0.008 + c.phase) * 14 * dt;
    }
    this.cars = this.cars.filter((c) => c.y < 800);
  }
  spawnCar(wave, road) {
    const lanes = road.lanes;
    const lane = lanes[Math.floor(this.rng() * lanes.length)];
    // Never fully block the road: keep at least one lane gap near the spawn row.
    const near = this.cars.filter((c) => c.y < 120);
    if (near.length >= lanes.length - 1) return;
    const roll = this.rng();
    const kind = roll < wave.truckChance ? 'truck' : (roll < wave.truckChance + 0.3 ? 'taxi' : 'car');
    const color = kind === 'taxi' ? TAXI : CAR_COLORS[Math.floor(this.rng() * CAR_COLORS.length)];
    this.cars.push({
      kind,
      x: lane,
      y: -90,
      w: kind === 'truck' ? 62 : 56,
      h: kind === 'truck' ? 150 : 96,
      extra: (this.rng() - 0.5) * 60,
      color,
      phase: this.rng() * Math.PI * 2,
      passed: false,      // scored a near-miss / pass yet?
      nearMissed: false,
    });
  }
  draw(ctx, bikeY) {
    for (const c of this.cars) {
      const closeness = Math.max(0, 1 - Math.abs(c.y - bikeY) / 420);
      ctx.save();
      ctx.translate(c.x, c.y);
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-c.w / 2 + 4, -c.h / 2 + 6, c.w, c.h);
      // body
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(-c.w / 2, -c.h / 2 + c.h * 0.55, c.w, 10);
      // windshield + roof
      ctx.fillStyle = '#1c2733';
      ctx.fillRect(-c.w / 2 + 6, -c.h / 2 + 12, c.w - 12, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(-c.w / 2 + 6, -c.h / 2 + 38, c.w - 12, 12);
      if (c.kind === 'taxi') {
        ctx.fillStyle = '#111';
        ctx.font = '900 13px Arial'; ctx.textAlign = 'center';
        ctx.fillText('TAXI', 0, -c.h / 2 + 62);
        ctx.fillStyle = '#111';
        ctx.fillRect(-14, -c.h / 2 - 6, 28, 8);
        ctx.fillStyle = '#ffd23f';
        ctx.font = '900 7px Arial'; ctx.fillText('TAXI', 0, -c.h / 2 + 1);
      }
      if (c.kind === 'truck') {
        ctx.fillStyle = '#e8e8e8';
        ctx.font = '900 12px Arial'; ctx.textAlign = 'center';
        ctx.fillText('FREIGHT', 0, 10);
      }
      // headlights (front, facing the bike) + brake lights (rear, brightest when close)
      ctx.fillStyle = '#fff6b0';
      ctx.fillRect(-c.w / 2 + 4, c.h / 2 - 6, 10, 5);
      ctx.fillRect(c.w / 2 - 14, c.h / 2 - 6, 10, 5);
      const glow = 0.45 + 0.55 * closeness;
      ctx.fillStyle = `rgba(255,32,32,${glow})`;
      ctx.fillRect(-c.w / 2 + 4, -c.h / 2 + 1, 10, 5);
      ctx.fillRect(c.w / 2 - 14, -c.h / 2 + 1, 10, 5);
      if (closeness > 0.65) {
        ctx.fillStyle = `rgba(255,32,32,${0.18 * closeness})`;
        ctx.beginPath(); ctx.arc(0, -c.h / 2, 30 + closeness * 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }
}
