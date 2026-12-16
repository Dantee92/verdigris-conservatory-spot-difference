// juice.js — the satisfying layer: gold rings that bloom on a find,
// petal bursts, floating score text, a soft shake on a miss, and the
// hint halo that breathes around a forgery without naming it.

import { easeOut } from './rng.js';
import { GOLD_LIGHT, CORAL } from './layout.js';

export function createJuice() {
  return { bursts: [], floaters: [], shake: 0, hintPulse: null };
}

/** Petal burst at a stage point, in the plate's accent colours. */
export function spawnBurst(juice, x, y, colors) {
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 130;
    juice.bursts.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0,
      ttl: 0.7 + Math.random() * 0.5,
      size: 3 + Math.random() * 5,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI,
    });
  }
}

/** Floating text that rises and fades ("+250", "×4 COMBO", "−5s"). */
export function spawnFloater(juice, x, y, text, color = GOLD_LIGHT, size = 26) {
  juice.floaters.push({ x, y, text, color, size, life: 0, ttl: 1.25 });
}

/** Start the hint halo on a forgery (stage coords on both panels). */
export function startHintPulse(juice, points) {
  juice.hintPulse = { points, life: 0, ttl: 2.6 };
}

export function updateJuice(juice, dt) {
  for (const p of juice.bursts) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.vx *= 0.92;
    p.rot += dt * 4;
  }
  juice.bursts = juice.bursts.filter((p) => p.life < p.ttl);
  for (const f of juice.floaters) {
    f.life += dt;
    f.y -= 42 * dt;
  }
  juice.floaters = juice.floaters.filter((f) => f.life < f.ttl);
  if (juice.shake > 0) juice.shake = Math.max(0, juice.shake - dt * 26);
  if (juice.hintPulse) {
    juice.hintPulse.life += dt;
    if (juice.hintPulse.life >= juice.hintPulse.ttl) juice.hintPulse = null;
  }
}

/** Current shake offset for the stage transform. */
export function shakeOffset(juice, time) {
  if (juice.shake <= 0) return { x: 0, y: 0 };
  return {
    x: Math.sin(time * 70) * juice.shake * 0.35,
    y: Math.cos(time * 63) * juice.shake * 0.3,
  };
}

export function drawJuice(ctx, juice) {
  for (const p of juice.bursts) {
    const t = 1 - p.life / p.ttl;
    ctx.save();
    ctx.globalAlpha = t;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const f of juice.floaters) {
    const t = easeOut(f.life / f.ttl);
    ctx.save();
    ctx.globalAlpha = 1 - t * t;
    ctx.font = `900 ${f.size}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(8,40,32,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
  if (juice.hintPulse) {
    const { points, life } = juice.hintPulse;
    const pulse = 34 + Math.sin(life * 7) * 9;
    for (const point of points) {
      ctx.save();
      ctx.strokeStyle = CORAL;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -life * 40;
      ctx.beginPath();
      ctx.arc(point.x, point.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * A found marker in the player's chosen style — ring, diamond or star —
 * blooming in over the first half-second after the find.
 */
export function drawMarker(ctx, x, y, radius, style, age, reducedMotion) {
  const bloom = reducedMotion ? 1 : easeOut(Math.min(1, age / 0.45));
  const r = radius * (0.4 + 0.6 * bloom) + (reducedMotion ? 0 : Math.sin(Math.min(1, age / 0.45) * Math.PI) * 7);
  ctx.save();
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(8,40,32,0.75)';
  traceMarker(ctx, x, y, r + 2.5, style);
  ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = GOLD_LIGHT;
  traceMarker(ctx, x, y, r, style);
  ctx.stroke();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(x, y - r, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function traceMarker(ctx, x, y, r, style) {
  ctx.beginPath();
  if (style === 'diamond') {
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
  } else if (style === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.55;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
}
