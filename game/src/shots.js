// Metro Rush — deterministic screenshot states for ?shot=.
// ?shot=start  title screen over a quiet street
// ?shot=play   mid-game: score top, lives corner, wave number, traffic + parcels
// ?shot=action close-up: near-miss moment, bike threading a tight gap
// ?shot=end    game over with final score
// Every state uses seed=1 (or ?seed=N) so two renders are byte-identical frames.
import { mulberry32 } from './traffic.js';

export function shotState(query) {
  const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
  const shot = params.get('shot') || 'start';
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  const rng = mulberry32(seed);
  const road = { left: 340, right: 940, lanes: [430, 550, 670, 790] };
  if (shot === 'start') {
    return { mode: 'title', score: 0, lives: 3, wave: 1, best: 4860,
      bike: { x: 640, y: 560 }, cars: [], parcels: [], flash: null, banner: null, deathReason: '' };
  }
  if (shot === 'play') {
    const cars = [];
    const ys = [90, 210, 330, 150, 420, 60, 260];
    const xs = [430, 670, 550, 790, 430, 670, 790];
    const kinds = ['car', 'taxi', 'car', 'truck', 'car', 'taxi', 'car'];
    for (let i = 0; i < 7; i++) {
      cars.push({ kind: kinds[i], x: xs[i], y: ys[i], w: kinds[i] === 'truck' ? 62 : 56,
        h: kinds[i] === 'truck' ? 150 : 96, color: ['#e8e8e8', '#ffd23f', '#3f7fbf', '#c0392b', '#7d5ba6', '#ffd23f', '#e8e8e8'][i],
        phase: rng() * 6, extra: 0 });
    }
    return { mode: 'play', score: 1250, lives: 3, wave: 2, best: 4860,
      bike: { x: 550, y: 560 }, cars,
      parcels: [{ x: 670, y: 300, golden: false, bob: 0.5 }, { x: 790, y: 480, golden: true, bob: 1.2 }],
      flash: null, banner: null, deathReason: '', road };
  }
  if (shot === 'action') {
    const cars = [
      { kind: 'taxi', x: 490, y: 470, w: 56, h: 96, color: '#ffd23f', phase: 0.4, extra: 0 },
      { kind: 'car', x: 700, y: 430, w: 56, h: 96, color: '#c0392b', phase: 1.1, extra: 0 },
      { kind: 'truck', x: 790, y: 180, w: 62, h: 150, color: '#e8e8e8', phase: 2.0, extra: 0 },
      { kind: 'car', x: 430, y: 120, w: 56, h: 96, color: '#3f7fbf', phase: 0.9, extra: 0 },
      { kind: 'car', x: 670, y: 90, w: 56, h: 96, color: '#7d5ba6', phase: 0.2, extra: 0 },
    ];
    return { mode: 'play', score: 2340, lives: 2, wave: 3, best: 4860,
      bike: { x: 600, y: 560 }, cars,
      parcels: [{ x: 600, y: 380, golden: true, bob: 0.2 }],
      flash: 'NEAR MISS +25', flashT: 0.9, banner: null, deathReason: '', road };
  }
  // end
  return { mode: 'over', score: 4860, lives: 0, wave: 4, best: 4860,
    bike: { x: 640, y: 560 }, cars: [
      { kind: 'truck', x: 640, y: 540, w: 62, h: 150, color: '#e8e8e8', phase: 0, extra: 0 },
      { kind: 'taxi', x: 430, y: 200, w: 56, h: 96, color: '#ffd23f', phase: 0, extra: 0 },
    ],
    parcels: [], flash: null, banner: null,
    deathReason: 'Crashed into a freight truck — wave 4 traffic was too thick.',
    delivered: 41, nearMisses: 12, road };
}
