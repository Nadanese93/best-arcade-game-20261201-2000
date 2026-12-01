// Metro Rush — courier bike: position, steering, tilt and drawing.
// The bike is the player's only avatar: teal courier box, yellow helmet.
export class Bike {
  constructor() {
    this.reset();
  }
  reset() {
    this.x = 640;          // centre of the road
    this.y = 560;          // fixed lane height, bike steers sideways
    this.w = 54;
    this.h = 86;
    this.vx = 0;
    this.tilt = 0;         // lean into a turn, -1..1
    this.alive = true;
  }
  // dt in seconds; input: {left, right, up, down} booleans or -1..1 steer.
  // Answers in the same frame: position updates immediately from input.
  update(dt, input, road) {
    const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0) + (input.steer || 0);
    const speed = 520;
    this.vx = steer * speed;
    this.x += this.vx * dt;
    this.x = Math.max(road.left + this.w / 2, Math.min(road.right - this.w / 2, this.x));
    // Small vertical nudge so the player can dodge into gaps.
    if (input.up) this.y = Math.max(430, this.y - 260 * dt);
    if (input.down) this.y = Math.min(620, this.y + 260 * dt);
    if (!input.up && !input.down) this.y += (560 - this.y) * dt * 2;
    this.tilt += (Math.max(-1, Math.min(1, steer)) - this.tilt) * Math.min(1, dt * 14);
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tilt * 0.14);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 40, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    // wheels
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-16, 28, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, 28, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#888';
    ctx.beginPath(); ctx.arc(-16, 28, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, 28, 5, 0, Math.PI * 2); ctx.fill();
    // frame
    ctx.strokeStyle = '#0e7c7b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 28); ctx.lineTo(0, 2); ctx.lineTo(16, 28); ctx.moveTo(0, 2); ctx.lineTo(-6, -14); ctx.stroke();
    // courier box (teal, the signature)
    ctx.fillStyle = '#0fb5ae';
    ctx.fillRect(-24, -34, 48, 34);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-24, -34, 48, 8);
    ctx.fillStyle = '#062a2a';
    ctx.font = '900 15px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RUSH', 0, -13);
    // rider: yellow helmet, dark jacket
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(0, -46, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(-11, -40, 22, 10);
    // headlight
    ctx.fillStyle = '#fff6b0';
    ctx.beginPath(); ctx.arc(0, -58, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
