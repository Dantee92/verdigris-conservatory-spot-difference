// foreground.js — the v2 density layer. The first atlas painted a
// backdrop and about sixty props; v2 hangs a whole foreground in front
// of the glass: bunting garlands strung across the top, hanging vines
// and lantern strings in the corners, a silhouette hedge along the
// bottom edge, drifting motes and sparkles through the air, and a
// soft vignette that makes the plate feel deep instead of flat.
//
// Fairness rule, and it is absolute: every element here is seeded from
// the plate alone and painted identically on BOTH panels, in the same
// place, at the same size, with the same drift. The foreground can
// make a forgery harder to spot, but it can never itself be a
// difference — what differs between the panels is still exactly the
// registered forgery list, nothing else.

import { makeRng, range, pick } from './rng.js';

const GARLAND_COLORS = ['#f2b134', '#fb7185', '#2dd4bf', '#fdf6e0', '#e4572e'];

/**
 * Bunting garlands: two catenary strings of pennant flags across the
 * top of the plate, seeded per plate so each scene hangs its own.
 */
function drawGarlands(ctx, scene, x, y, w, h) {
  const rng = makeRng(`${scene.seed}-garlands`);
  ctx.save();
  for (let string = 0; string < 2; string++) {
    const y0 = y + h * (0.015 + string * 0.055);
    const sag = h * (0.05 + rng() * 0.03);
    const flags = 11 + Math.floor(rng() * 4);
    ctx.strokeStyle = 'rgba(20,40,34,0.55)';
    ctx.lineWidth = Math.max(1.2, w * 0.0022);
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const px = x + t * w;
      const py = y0 + Math.sin(t * Math.PI) * sag;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    for (let i = 0; i < flags; i++) {
      const t = (i + 0.5) / flags;
      const px = x + t * w;
      const py = y0 + Math.sin(t * Math.PI) * sag;
      const fw = w * 0.028;
      const fh = h * (0.038 + rng() * 0.014);
      ctx.fillStyle = pick(rng, GARLAND_COLORS);
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(px - fw / 2, py);
      ctx.lineTo(px + fw / 2, py);
      ctx.lineTo(px, py + fh);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/**
 * Hanging vines with leaves and small lanterns down both top corners,
 * framing the plate like a glasshouse doorway. Corner-only, so the
 * hunt in the middle of the glass stays readable.
 */
function drawCornerVines(ctx, scene, x, y, w, h) {
  const rng = makeRng(`${scene.seed}-vines`);
  const palette = scene.palette;
  ctx.save();
  for (const side of [0, 1]) {
    const baseX = side === 0 ? x + w * 0.012 : x + w * 0.988;
    const inward = side === 0 ? 1 : -1;
    for (let vine = 0; vine < 4; vine++) {
      const vx = baseX + inward * vine * w * 0.026;
      const length = h * range(rng, 0.16, 0.34);
      const sway = range(rng, -6, 6);
      ctx.strokeStyle = palette[4];
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = Math.max(1.4, w * 0.003);
      ctx.beginPath();
      ctx.moveTo(vx, y);
      ctx.quadraticCurveTo(vx + sway, y + length * 0.55, vx + sway * 1.6, y + length);
      ctx.stroke();
      const leaves = 5 + Math.floor(rng() * 4);
      for (let i = 0; i < leaves; i++) {
        const t = (i + 0.6) / leaves;
        const lx = vx + sway * t * 1.4 + inward * range(rng, 2, 9);
        const ly = y + length * t;
        const size = w * range(rng, 0.012, 0.02);
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(inward * range(rng, 0.4, 1.1));
        ctx.fillStyle = i % 3 === 0 ? palette[7] : palette[5];
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // A small lantern at the tip of every second vine.
      if (vine % 2 === 0) {
        const lx = vx + sway * 1.6;
        const ly = y + length + h * 0.02;
        const r = w * 0.016;
        const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, r * 2.6);
        glow.addColorStop(0, 'rgba(255,214,64,0.8)');
        glow.addColorStop(1, 'rgba(255,214,64,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly, r * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette[8];
        ctx.beginPath();
        ctx.ellipse(lx, ly, r * 0.75, r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = palette[9];
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/**
 * Silhouette hedge along the bottom edge: overlapping leaf mounds,
 * grass blades and tiny foreground flowers in the plate's near colour,
 * darkened — the near plane the eye reads as "closest to the glass".
 * Kept to the bottom strip so it frames rather than hides forgeries.
 */
function drawForegroundHedge(ctx, scene, x, y, w, h) {
  const rng = makeRng(`${scene.seed}-hedge`);
  const palette = scene.palette;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const baseY = y + h * 1.01;
  for (let i = 0; i < 26; i++) {
    const cx = x + (i / 25) * w + range(rng, -8, 8);
    const r = w * range(rng, 0.035, 0.07);
    ctx.fillStyle = palette[4];
    ctx.globalAlpha = range(rng, 0.55, 0.85);
    ctx.beginPath();
    ctx.arc(cx, baseY, r, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = palette[4];
  ctx.lineWidth = Math.max(1.4, w * 0.003);
  for (let i = 0; i < 70; i++) {
    const gx = x + rng() * w;
    const gh = h * range(rng, 0.03, 0.075);
    ctx.beginPath();
    ctx.moveTo(gx, y + h);
    ctx.quadraticCurveTo(gx - 3, y + h - gh * 0.6, gx + range(rng, -9, 9), y + h - gh);
    ctx.stroke();
  }
  for (let i = 0; i < 34; i++) {
    const fx = x + rng() * w;
    const fy = y + h * range(rng, 0.945, 0.995);
    const r = w * range(rng, 0.004, 0.008);
    ctx.fillStyle = pick(rng, [palette[7], palette[8], '#fdf6e0']);
    ctx.globalAlpha = range(rng, 0.7, 1);
    for (let petal = 0; petal < 5; petal++) {
      const a = (petal / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2b134';
    ctx.beginPath();
    ctx.arc(fx, fy, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/**
 * Airborne motes and four-point sparkles drifting through the whole
 * plate — 64 particles seeded by index and time, identical on both
 * panels (same seed, same clock), frozen still for screenshots.
 */
function drawMotes(ctx, scene, x, y, w, h, time, reducedMotion) {
  const drift = reducedMotion ? 0 : time;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let i = 0; i < 64; i++) {
    const seedX = ((i * 271 + scene.id * 37) % 997) / 997;
    const seedY = ((i * 389 + scene.id * 53) % 991) / 991;
    const px = x + ((seedX + drift * 0.006 * (1 + (i % 3))) % 1) * w;
    const py = y + ((seedY + Math.sin(drift * 0.5 + i * 1.9) * 0.012 + 1) % 1) * h;
    const size = 1.2 + (i % 4) * 0.7;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.14;
    if (i % 7 === 0) {
      // Four-point sparkle.
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      const r = size * 3.2;
      ctx.moveTo(px, py - r);
      ctx.quadraticCurveTo(px, py, px + r, py);
      ctx.quadraticCurveTo(px, py, px, py + r);
      ctx.quadraticCurveTo(px, py, px - r, py);
      ctx.quadraticCurveTo(px, py, px, py - r);
      ctx.fill();
    } else {
      ctx.fillStyle = i % 3 === 0 ? scene.palette[8] : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** Soft vignette: darkened corners so the plate centre glows. */
function drawVignette(ctx, x, y, w, h) {
  const g = ctx.createRadialGradient(
    x + w / 2, y + h / 2, Math.min(w, h) * 0.42,
    x + w / 2, y + h / 2, Math.max(w, h) * 0.72,
  );
  g.addColorStop(0, 'rgba(4,24,20,0)');
  g.addColorStop(1, 'rgba(4,24,20,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/**
 * Ornamental corner flourishes: a curling tendril with three leaves
 * and a gold bead in each corner of the plate, mirrored by corner so
 * the frame feels grown rather than drawn. Seeded by plate and
 * corner, identical on both panels like everything in this layer.
 */
function drawCornerFlourishes(ctx, scene, x, y, w, h) {
  const palette = scene.palette;
  ctx.save();
  for (const [cx, cy, sx, sy] of [
    [x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1],
  ]) {
    const rng = makeRng(`${scene.seed}-corner-${sx}-${sy}`);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.strokeStyle = palette[8];
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = Math.max(1.6, w * 0.0035);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.16);
    ctx.quadraticCurveTo(w * 0.012, h * 0.03, w * 0.07, h * 0.018);
    ctx.quadraticCurveTo(w * 0.13, h * 0.008, w * 0.17, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.055, h * 0.055, w * 0.026, Math.PI * 0.2, Math.PI * 1.7);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const lx = w * (0.03 + i * 0.045) + range(rng, -3, 3);
      const ly = h * (0.075 - i * 0.022);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(0.7 - i * 0.35);
      ctx.fillStyle = i === 1 ? palette[7] : palette[5];
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.016, w * 0.007, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f2b134';
    ctx.beginPath();
    ctx.arc(w * 0.055, h * 0.055, Math.max(2.4, w * 0.005), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/**
 * The whole foreground, painted over the props of one panel. Call it
 * identically for both panels — see the fairness rule at the top.
 */
export function drawForeground(ctx, scene, x, y, w, h, time, reducedMotion) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  drawGarlands(ctx, scene, x, y, w, h);
  drawCornerVines(ctx, scene, x, y, w, h);
  drawMotes(ctx, scene, x, y, w, h, time, reducedMotion);
  drawForegroundHedge(ctx, scene, x, y, w, h);
  drawVignette(ctx, x, y, w, h);
  drawCornerFlourishes(ctx, scene, x, y, w, h);
  ctx.restore();
}
