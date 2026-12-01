// Metro Rush — main game loop: state machine, input, collisions, scoring.
// One rule learned in ten seconds: steer, don't crash, collect parcels.
// Near misses pay for risk (+25); golden parcels pay 50; waves escalate.
import { Bike } from './bike.js';
import { Traffic, mulberry32 } from './traffic.js';
import { Parcels } from './parcels.js';
import { Waves } from './waves.js';
import { drawHud, drawTitle, drawGameOver, drawDeathFlash } from './hud.js';
import { AudioFX } from './audio.js';
import { shotState } from './shots.js';

const W = 1280, H = 720;
const ROAD = { left: 340, right: 940, lanes: [430, 550, 670, 790] };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const muteBtn = document.getElementById('muteBtn');

const audio = new AudioFX();
const rng = mulberry32(20261201);
const bike = new Bike();
const traffic = new Traffic(rng);
const parcels = new Parcels(rng);
const waves = new Waves();

const state = {
  mode: 'title',           // title | play | dying | over
  score: 0,
  lives: 3,
  best: 4860,
  delivered: 0,
  nearMisses: 0,
  deathReason: '',
  flash: null,
  flashT: 0,
  deathT: 0,               // 0..1 death-flash progress
  scroll: 0,               // road scroll offset for lane dashes
  mouseX: null,
  shot: null,              // deterministic screenshot state, if any
};

const input = { left: false, right: false, up: false, down: false, steer: 0 };

// ---- deterministic screenshot mode (?shot=start|play|action|end) ----
const params = new URLSearchParams(location.search);
if (params.get('shot')) {
  state.shot = shotState(location.search);
  renderShot();
} else {
  requestAnimationFrame(loop);
}

function renderShot() {
  const s = state.shot;
  drawRoad(s.mode === 'play' ? 300 : 0);
  if (s.mode === 'play') {
    drawEntities(s);
    drawHud(ctx, { score: s.score, lives: s.lives, wave: s.wave, best: s.best,
      flash: s.flash, flashT: s.flashT || 0, banner: s.banner });
  } else if (s.mode === 'title') {
    drawRoad(0);
    // a few parked cars for street life on the title screen
    traffic.cars = [];
    drawHud(ctx, { score: 0, lives: 3, wave: 1, best: s.best, flash: null, flashT: 0, banner: null });
    drawTitle(ctx);
  } else {
    drawEntities(s);
    drawHud(ctx, { score: s.score, lives: s.lives, wave: s.wave, best: s.best,
      flash: null, flashT: 0, banner: null });
    drawGameOver(ctx, { score: s.score, wave: s.wave, best: s.best,
      deathReason: s.deathReason, delivered: s.delivered || 41, nearMisses: s.nearMisses || 12 });
  }
  startBtn.style.display = 'none';
  restartBtn.style.display = 'none';
  muteBtn.style.display = 'none';
}

function drawEntities(s) {
  // parcels under cars, bike on top
  const pv = new Parcels(mulberry32(1));
  pv.items = s.parcels || [];
  pv.draw(ctx);
  const tv = new Traffic(mulberry32(1));
  tv.cars = s.cars || [];
  tv.draw(ctx, s.bike.y);
  const b = new Bike();
  b.x = s.bike.x; b.y = s.bike.y;
  b.tilt = s.mode === 'play' && s.flash ? -0.4 : 0;
  b.draw(ctx);
}

// ---- road ----
function drawRoad(scroll) {
  // asphalt + sidewalks + buildings
  ctx.fillStyle = '#2e3138'; ctx.fillRect(0, 0, 340, H);
  ctx.fillStyle = '#2e3138'; ctx.fillRect(940, 0, 340, H);
  ctx.fillStyle = '#3a3f46'; ctx.fillRect(340, 0, 600, H);
  // buildings (flat blocks, alternating warm greys)
  const cols = ['#4a4f58', '#55504a', '#464a55', '#5a5348'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(20 + i * 82, 60 + (i % 2) * 40, 66, 180);
    ctx.fillStyle = '#ffd23f';
    for (let w = 0; w < 3; w++) for (let r = 0; r < 4; r++)
      ctx.fillRect(30 + i * 82 + w * 20, 80 + (i % 2) * 40 + r * 38, 10, 14);
  }
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = cols[(i + 2) % cols.length];
    ctx.fillRect(980 + i * 76, 420 - (i % 2) * 30, 60, 170);
    ctx.fillStyle = '#0fb5ae';
    for (let w = 0; w < 2; w++) for (let r = 0; r < 3; r++)
      ctx.fillRect(990 + i * 76 + w * 26, 440 - (i % 2) * 30 + r * 42, 12, 16);
  }
  // sidewalk strips
  ctx.fillStyle = '#6b6f76'; ctx.fillRect(320, 0, 20, H); ctx.fillRect(940, 0, 20, H);
  // lane dashes, scrolling
  ctx.fillStyle = '#f5f5f5';
  for (const x of [490, 610, 730]) {
    for (let y = -60 + (scroll % 90); y < H; y += 90) ctx.fillRect(x - 4, y, 8, 48);
  }
  // edge lines
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(348, 0, 6, H); ctx.fillRect(926, 0, 6, H);
}

// ---- game flow ----
function resetGame() {
  bike.reset();
  traffic.reset();
  parcels.reset();
  waves.reset();
  state.score = 0;
  state.lives = 3;
  state.delivered = 0;
  state.nearMisses = 0;
  state.deathReason = '';
  state.flash = null;
  state.flashT = 0;
  state.deathT = 0;
  state.mode = 'play';
  startBtn.style.display = 'none';
  restartBtn.style.display = 'none';
  audio.click();
}

function startGame() { resetGame(); }

function die(reason) {
  state.lives -= 1;
  state.deathReason = reason;
  state.deathT = 0;
  audio.crash();
  if (state.lives <= 0) {
    state.mode = 'over';
    if (state.score > state.best) state.best = state.score;
    restartBtn.style.display = 'block';
  } else {
    state.mode = 'dying';
    state.flash = reason;
    state.flashT = 1.4;
    // brief invulnerability + clear the car that hit us
    traffic.cars = traffic.cars.filter((c) => Math.abs(c.y - bike.y) > 160);
    bike.x = 640;
  }
}

function crashReason(car) {
  if (car.kind === 'truck') return `Crashed into a freight truck — it filled the whole lane.`;
  if (car.kind === 'taxi') return `Clipped a taxi — it swerved into your lane.`;
  return `Hit a car in traffic — no gap to thread.`;
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode === 'play') update(dt);
  else if (state.mode === 'dying') {
    state.deathT += dt * 1.6;
    if (state.deathT >= 1) { state.mode = 'play'; state.deathT = 0; }
  }
  render();
  requestAnimationFrame(loop);
}

function update(dt) {
  const advanced = waves.update(dt);
  if (advanced) { audio.waveUp(); state.flash = waves.bannerText; state.flashT = 2.2; }
  if (state.flashT > 0) state.flashT -= dt;
  const cfg = waves.config;
  state.scroll += cfg.speed * dt;
  // mouse steering: bike follows the pointer x within the road
  if (state.mouseX !== null) {
    const target = Math.max(ROAD.left + 30, Math.min(ROAD.right - 30, state.mouseX));
    input.steer = Math.max(-1, Math.min(1, (target - bike.x) / 90));
  } else input.steer = 0;
  bike.update(dt, input, ROAD);
  traffic.update(dt, cfg, ROAD);
  parcels.update(dt, cfg, ROAD);
  // survival trickle: staying alive pays a little (kept fractional here;
  // display floors it — flooring every frame would eat the trickle)
  state.score += dt * 2;
  // collisions + pickups + near misses
  for (const c of traffic.cars) {
    const dx = Math.abs(c.x - bike.x), dy = Math.abs(c.y - bike.y);
    if (dx < (c.w + bike.w) / 2 - 8 && dy < (c.h + bike.h) / 2 - 10) {
      die(crashReason(c));
      return;
    }
    // near miss: car just passed the bike's row, close sideways, no touch
    if (!c.passed && c.y > bike.y + 60) {
      c.passed = true;
      if (dx < 110 && !c.nearMissed) {
        c.nearMissed = true;
        state.nearMisses += 1;
        state.score += cfg.nearMissValue;
        state.flash = `NEAR MISS +${cfg.nearMissValue}`;
        state.flashT = 1.1;
        audio.nearMiss();
      }
    }
  }
  for (const p of [...parcels.items]) {
    if (Math.abs(p.x - bike.x) < 46 && Math.abs(p.y - bike.y) < 52) {
      parcels.items = parcels.items.filter((q) => q !== p);
      const v = p.golden ? cfg.goldenValue : cfg.parcelValue;
      state.score += v;
      state.delivered += 1;
      state.flash = p.golden ? `GOLDEN PARCEL +${v}` : `PARCEL +${v}`;
      state.flashT = 0.9;
      audio.pickup(p.golden);
    }
  }
}

function render() {
  drawRoad(state.scroll);
  // parcels, then traffic, then bike
  parcels.draw(ctx);
  traffic.draw(ctx, bike.y);
  if (state.mode !== 'over') bike.draw(ctx);
  drawHud(ctx, {
    score: Math.floor(state.score), lives: Math.max(0, state.lives),
    wave: waves.number, best: Math.max(state.best, Math.floor(state.score)),
    flash: state.flashT > 0 ? state.flash : null, flashT: state.flashT,
    banner: waves.banner > 0 ? waves.bannerText : null,
  });
  if (state.mode === 'title') drawTitle(ctx);
  if (state.mode === 'dying') drawDeathFlash(ctx, state.deathT);
  if (state.mode === 'over') drawGameOver(ctx, {
    score: Math.floor(state.score), wave: waves.number, best: state.best,
    deathReason: state.deathReason, delivered: state.delivered, nearMisses: state.nearMisses,
  });
}

// ---- input: keyboard + mouse, same-frame response ----
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') input.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') input.right = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') input.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') input.down = true;
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (state.mode === 'title' || state.mode === 'over') startGame();
  }
  if (e.key === 'r' || e.key === 'R') {
    if (state.mode === 'over' || state.mode === 'play' || state.mode === 'dying') resetGame();
  }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') input.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') input.right = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') input.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') input.down = false;
});
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  state.mouseX = ((e.clientX - r.left) / r.width) * W;
});
canvas.addEventListener('mouseleave', () => { state.mouseX = null; });
canvas.addEventListener('click', () => { if (state.mode === 'title') startGame(); });
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', resetGame);
muteBtn.addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  muteBtn.textContent = audio.muted ? 'SOUND: OFF' : 'SOUND: ON';
});
