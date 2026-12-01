// Metro Rush — HUD and screens, drawn on the canvas so every screenshot
// shows the same readable layout: score across the TOP, lives in a CORNER,
// wave number beside them, and a game-over screen with the final score.
export function drawHud(ctx, s) {
  // Top bar
  ctx.fillStyle = 'rgba(10,14,18,0.82)';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 34px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE  ${s.score}`, 640, 33);
  // Lives — top-left corner, bike icons
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = '900 20px Arial';
  ctx.fillText('LIVES', 20, 22);
  for (let i = 0; i < 3; i++) {
    const x = 24 + i * 34, y = 46;
    ctx.fillStyle = i < s.lives ? '#0fb5ae' : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(x + 8, y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < s.lives ? '#062a2a' : 'rgba(255,255,255,0.4)';
    ctx.font = '900 11px Arial'; ctx.textAlign = 'center';
    ctx.fillText('●', x + 8, y + 1);
    ctx.textAlign = 'left';
  }
  // Wave — top-right corner
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff';
  ctx.font = '900 22px Arial';
  ctx.fillText(`WAVE ${s.wave}`, 1260, 26);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 16px Arial';
  ctx.fillText(`BEST ${s.best}`, 1260, 50);
  ctx.textAlign = 'left';
  // Combo / floating bonus text
  if (s.flash && s.flashT > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = '900 36px Arial';
    ctx.globalAlpha = Math.min(1, s.flashT * 2);
    ctx.fillText(s.flash, 640, 130);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
  // Wave banner
  if (s.banner) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,14,18,0.75)';
    ctx.fillRect(340, 300, 600, 76);
    ctx.fillStyle = '#ffd23f';
    ctx.font = '900 40px Arial';
    ctx.fillText(s.banner, 640, 338);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(10,14,18,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 96px Arial';
  ctx.fillText('METRO RUSH', 640, 220);
  ctx.fillStyle = '#0fb5ae';
  ctx.font = '900 34px Arial';
  ctx.fillText('COURIER BIKE ARCADE', 640, 275);
  ctx.fillStyle = '#fff';
  ctx.font = '700 30px Arial';
  ctx.fillText('Steer. Don\'t crash. Collect parcels.', 640, 350);
  ctx.font = '700 26px Arial';
  ctx.fillText('Near misses pay +25 — risk pays in Metro Rush.', 640, 392);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 28px Arial';
  ctx.fillText('← →  or  MOUSE  to steer   •   SPACE to start', 640, 470);
  ctx.fillStyle = '#bbb';
  ctx.font = '700 22px Arial';
  ctx.fillText('3 lives  •  waves get faster and busier  •  golden parcels = 50 pts', 640, 520);
  ctx.textAlign = 'left';
}

export function drawGameOver(ctx, s) {
  ctx.fillStyle = 'rgba(10,14,18,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d4d';
  ctx.font = '900 84px Arial';
  ctx.fillText('GAME OVER', 640, 210);
  ctx.fillStyle = '#fff';
  ctx.font = '700 34px Arial';
  ctx.fillText(s.deathReason || 'You crashed.', 640, 275);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 56px Arial';
  ctx.fillText(`FINAL SCORE  ${s.score}`, 640, 360);
  ctx.fillStyle = '#fff';
  ctx.font = '700 30px Arial';
  ctx.fillText(`Wave reached: ${s.wave}   •   Parcels delivered: ${s.delivered}   •   Near misses: ${s.nearMisses}`, 640, 420);
  if (s.score >= s.best && s.score > 0) {
    ctx.fillStyle = '#0fb5ae';
    ctx.font = '900 32px Arial';
    ctx.fillText('★ NEW BEST SCORE ★', 640, 470);
  }
  ctx.fillStyle = '#bbb';
  ctx.font = '700 26px Arial';
  ctx.fillText('Press R or tap RESTART to ride again — instant restart.', 640, 530);
  ctx.textAlign = 'left';
}

export function drawDeathFlash(ctx, t) {
  // t: 0..1 progress of the flash. Red vignette + cause label.
  ctx.fillStyle = `rgba(255,30,30,${0.35 * (1 - t)})`;
  ctx.fillRect(0, 0, 1280, 720);
}
