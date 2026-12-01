# Metro Rush — Courier Bike Arcade

[![bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Nadanese93/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Nadanese93/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A courier-bike traffic-dodger arcade game for the [best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000) bounty on make.fun ($100 prize, 50 paid places).

## The game

You are a courier on a teal bike, threading a scrolling city street full of
taxis, cars and freight trucks. One rule, learned in ten seconds: **steer,
don't crash, collect parcels.**

- **Steer** with ← → (or A/D) and the mouse; ↑ ↓ nudge the bike up and down the road.
- **Collect parcels** (+10, golden parcels +50) — they sit in the tightest gaps, so they pay for risk.
- **Near misses pay +25** — threading past a car without touching it is the fastest way to score.
- **Crash = lose a life.** You have 3 lives; every death names its cause ("Clipped a taxi — it swerved into your lane") with a red flash.
- **Waves escalate**: every 25 seconds the traffic gets denser, faster, and the gaps narrower — Wave 1 Morning Rush through Wave 6 Midnight Madness.
- Score across the top, lives in the top-left corner, wave number top-right. Game over shows the final score, and R (or the RESTART button) restarts instantly.

Bold flat city look: asphalt grey, taxi yellow, courier teal, red brake lights —
the nearest threat is always the brightest, so the danger is readable at a glance.

## Play it

Open `game/index.html` in any browser (no build step, no network — all art is
canvas-drawn, all sound is WebAudio-synthesised). Press SPACE or START DELIVERY.

## Structure

- `game/index.html` — page + canvas shell
- `game/src/main.js` — game loop, state machine, input, collisions, scoring
- `game/src/bike.js` — the courier bike: steering, lean, drawing
- `game/src/traffic.js` — cars, taxis, trucks: spawning, weaving, brake lights
- `game/src/parcels.js` — parcels and golden parcels: spawning, collection
- `game/src/waves.js` — wave escalation: density, speed, gap tightening
- `game/src/hud.js` — HUD, title screen, game-over screen, death flash
- `game/src/audio.js` — WebAudio-synthesised sound effects
- `game/src/shots.js` — deterministic screenshot states (`?shot=start|play|action|end`)
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 4 real browser renders of the game (title, mid-game, action, game over)

## License

MIT — see [LICENSE](LICENSE).
