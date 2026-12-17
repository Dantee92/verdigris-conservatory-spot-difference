// celebration.js — the win screen's party: confetti cannons from both
// lower corners, slow gold rays turning behind the stars, and a ring
// of sparkles around the medal line. Everything is a pure function of
// the clock handed in, so a frozen screenshot clock still shows the
// party mid-air, identical on every capture, and reduced-motion
// hunters get the same scene held perfectly still.

const CONFETTI_COLORS = ['#f2b134', '#fb7185', '#2dd4bf', '#fdf6e0', '#e4572e', '#80ffdb'];

/**
 * Confetti: 140 pieces on looping ballistic arcs from two cannons.
 * Each piece's phase is seeded by its index, so the shower never
 * repeats exactly and never needs stored state.
 */
export function drawConfetti(ctx, time, reducedMotion, stageW = 1280, stageH = 720) {
  const t = reducedMotion ? 2.2 : time;
  ctx.save();
  for (let i = 0; i < 140; i++) {
    const cannon = i % 2 === 0 ? 0 : 1;
    const originX = cannon === 0 ? 60 : stageW - 60;
    const originY = stageH - 30;
    const phase = ((i * 0.6180339887) % 1 + t * 0.16) % 1;
    const angle = cannon === 0
      ? -Math.PI * (0.28 + ((i * 37) % 40) / 100)
      : -Math.PI * (0.72 - ((i * 37) % 40) / 100);
    const speed = 620 + ((i * 53) % 380);
    const life = phase * 2.6;
    const px = originX + Math.cos(angle) * speed * life;
    const py = originY + Math.sin(angle) * speed * life + 340 * life * life;
    if (py > stageH + 20 || px < -20 || px > stageW + 20) continue;
    const size = 5 + (i % 4) * 2.2;
    const spin = t * (2 + (i % 5)) + i * 1.7;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(spin);
    ctx.globalAlpha = Math.max(0, 1 - phase * 0.85);
    ctx.fillStyle = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-size / 2, -size / 4, size, size / 2);
    }
    ctx.restore();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/**
 * Slow-turning gold rays behind a centre point (the star row), twelve
 * wedges at low alpha — a sunrise the cleared plate stands in front of.
 */
export function drawSunRays(ctx, cx, cy, radius, time, reducedMotion) {
  const t = reducedMotion ? 0 : time;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.05);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(242,177,52,0.10)' : 'rgba(242,177,52,0.045)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, a, a + Math.PI / 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * A ring of twinkling four-point sparkles around a centre, for the
 * medal line. Twinkle phase is per-sparkle, so the ring shimmers
 * rather than blinking in unison.
 */
export function drawSparkleRing(ctx, cx, cy, radiusX, radiusY, time, reducedMotion) {
  const t = reducedMotion ? 1.4 : time;
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const px = cx + Math.cos(a) * radiusX;
    const py = cy + Math.sin(a) * radiusY;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.8 + i * 2.3));
    const r = 9 * twinkle + 3;
    ctx.globalAlpha = 0.35 + twinkle * 0.6;
    ctx.fillStyle = i % 3 === 0 ? '#fb7185' : '#f2b134';
    ctx.beginPath();
    ctx.moveTo(px, py - r);
    ctx.quadraticCurveTo(px, py, px + r, py);
    ctx.quadraticCurveTo(px, py, px, py + r);
    ctx.quadraticCurveTo(px, py, px - r, py);
    ctx.quadraticCurveTo(px, py, px, py - r);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** The whole party, layered: rays, sparkles, then confetti on top. */
export function drawCelebration(ctx, time, reducedMotion) {
  drawSunRays(ctx, 640, 300, 430, time, reducedMotion);
  drawSparkleRing(ctx, 640, 478, 430, 44, time, reducedMotion);
  drawConfetti(ctx, time, reducedMotion);
}
