// painters.js — growing the backdrop of a plate: layered skies, distant
// silhouettes, water and ground, and the verdigris glass ribs that frame
// every scene in the conservatory. Twelve biomes share one painter with
// different bones, so 44 plates feel like 44 places, not 44 recolours.

import { makeRng, range } from './rng.js';

function skyGradient(ctx, palette, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, palette[0]);
  g.addColorStop(0.55, palette[1]);
  g.addColorStop(1, palette[2]);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function sunOrMoon(ctx, scene, x, y, w, h) {
  const rng = makeRng(`${scene.seed}-sun`);
  const cx = x + w * range(rng, 0.16, 0.84);
  const cy = y + h * range(rng, 0.13, 0.26);
  const r = h * 0.075;
  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 3.2);
  glow.addColorStop(0, 'rgba(255,244,200,0.85)');
  glow.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,20,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function ridge(ctx, rng, x, y, w, baseY, amp, color, jagged) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + baseY);
  const steps = jagged ? 14 : 9;
  for (let i = 0; i <= steps; i++) {
    const px = x + (i / steps) * w;
    const py = y + baseY - Math.abs(Math.sin(i * 1.7 + rng() * 2)) * amp - rng() * amp * 0.4;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x + w, y + baseY + amp * 2);
  ctx.lineTo(x, y + baseY + amp * 2);
  ctx.closePath();
  ctx.fill();
}

function speckleField(ctx, rng, x, y, w, h, count, color, maxR) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    ctx.globalAlpha = 0.12 + rng() * 0.3;
    ctx.beginPath();
    ctx.arc(px, py, 0.8 + rng() * maxR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function waterBand(ctx, palette, x, y, w, h, top) {
  const g = ctx.createLinearGradient(x, y + top, x, y + h);
  g.addColorStop(0, palette[6]);
  g.addColorStop(1, palette[3]);
  ctx.fillStyle = g;
  ctx.fillRect(x, y + top, w, h - top);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.6;
  const rng = makeRng('water-lines');
  for (let i = 0; i < 22; i++) {
    const ly = y + top + 6 + rng() * (h - top - 14);
    const lx = x + rng() * w * 0.85;
    const len = 14 + rng() * 46;
    ctx.globalAlpha = 0.25 + rng() * 0.4;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.quadraticCurveTo(lx + len / 2, ly - 3, lx + len, ly);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function groundBand(ctx, palette, x, y, w, h, top) {
  const g = ctx.createLinearGradient(x, y + top, x, y + h);
  g.addColorStop(0, palette[5]);
  g.addColorStop(1, palette[4]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + top + h * 0.03);
  ctx.quadraticCurveTo(x + w * 0.3, y + top - h * 0.035, x + w * 0.55, y + top + h * 0.015);
  ctx.quadraticCurveTo(x + w * 0.8, y + top + h * 0.05, x + w, y + top);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
}

function glassRibs(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = 'rgba(20,80,70,0.20)';
  ctx.lineWidth = Math.max(2, w * 0.006);
  for (let i = 1; i < 6; i++) {
    const rx = x + (i / 6) * w;
    ctx.beginPath();
    ctx.moveTo(rx, y + h);
    ctx.quadraticCurveTo(rx + (x + w / 2 - rx) * 0.35, y + h * 0.28, x + w / 2, y - h * 0.06);
    ctx.stroke();
  }
  for (const t of [0.22, 0.45, 0.68]) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * (t + 0.55), w * (0.62 - t * 0.28), h * 0.5, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.13)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.8, 'rgba(255,255,255,0.07)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function volcanoCone(ctx, palette, x, y, w, h) {
  const cx = x + w * 0.62;
  const top = y + h * 0.16;
  ctx.fillStyle = palette[4];
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.34, y + h * 0.72);
  ctx.lineTo(cx - w * 0.055, top);
  ctx.lineTo(cx + w * 0.055, top);
  ctx.lineTo(cx + w * 0.36, y + h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette[6];
  ctx.beginPath();
  ctx.ellipse(cx, top + 3, w * 0.055, h * 0.018, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette[7];
  ctx.lineWidth = Math.max(2, w * 0.008);
  ctx.beginPath();
  ctx.moveTo(cx, top + 4);
  ctx.quadraticCurveTo(cx - w * 0.05, y + h * 0.45, cx - w * 0.1, y + h * 0.7);
  ctx.stroke();
}

function terraceSteps(ctx, palette, x, y, w, h) {
  for (let i = 0; i < 6; i++) {
    const top = y + h * (0.52 + i * 0.08);
    ctx.fillStyle = i % 2 ? palette[5] : palette[3];
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(x, top + Math.sin(i * 2.1) * 5);
    ctx.quadraticCurveTo(x + w * 0.5, top - h * 0.045, x + w, top + Math.cos(i * 1.7) * 5);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function caveArches(ctx, palette, x, y, w, h) {
  ctx.fillStyle = palette[4];
  for (const [cx, r] of [[0.18, 0.3], [0.55, 0.38], [0.88, 0.28]]) {
    ctx.beginPath();
    ctx.ellipse(x + w * cx, y + h * 1.02, w * r, h * 0.78, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = palette[0];
  for (const [cx, r] of [[0.18, 0.22], [0.55, 0.3], [0.88, 0.2]]) {
    ctx.beginPath();
    ctx.ellipse(x + w * cx, y + h * 1.02, w * r, h * 0.64, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Paint one plate backdrop into a rectangle. The same call paints both
 * panels (and the atlas thumbnails), so the panels can only differ where
 * a registered forgery says they do.
 */
export function drawBackdrop(ctx, scene, x, y, w, h) {
  const palette = scene.palette;
  const rng = makeRng(`${scene.seed}-backdrop`);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  skyGradient(ctx, palette, x, y, w, h);
  speckleField(ctx, rng, x, y, w, h * 0.45, 115, '#ffffff', 1.8);
  sunOrMoon(ctx, scene, x, y, w, h);

  const biome = scene.biome;
  if (biome === 'volcano') volcanoCone(ctx, palette, x, y, w, h);
  if (biome === 'cave') caveArches(ctx, palette, x, y, w, h);

  ridge(ctx, rng, x, y, w, h * 0.58, h * 0.2, palette[3], biome === 'alpine' || biome === 'fjord' || biome === 'canyon');
  ctx.globalAlpha = 0.85;
  ridge(ctx, rng, x, y, w, h * 0.68, h * 0.14, palette[4], biome === 'canyon');
  ctx.globalAlpha = 1;

  if (biome === 'terraces') terraceSteps(ctx, palette, x, y, w, h);
  else if (['reef', 'harbor', 'fjord', 'canal', 'marsh'].includes(biome)) waterBand(ctx, palette, x, y, w, h, h * 0.66);
  else groundBand(ctx, palette, x, y, w, h, h * 0.68);

  if (biome === 'glasshouse' || biome === 'shrine' || biome === 'market') {
    // A distant dome / roofline silhouette behind the props.
    ctx.fillStyle = palette[4];
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.7, w * 0.3, h * 0.34, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  speckleField(ctx, rng, x, y + h * 0.55, w, h * 0.45, 155, palette[2], 2.2);

  // Cloud puffs drifting in the upper glass.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 10; i++) {
    const cx = x + rng() * w;
    const cy = y + h * (0.06 + rng() * 0.22);
    const r = h * (0.03 + rng() * 0.035);
    for (const [dx, dy, rr] of [[-1.4, 0.25, 0.7], [0, 0, 1], [1.4, 0.25, 0.75]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * r, cy + dy * r, r * rr * 1.5, r * rr * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // A distant skyline of rooftops and tree crowns along the horizon.
  ctx.fillStyle = palette[4];
  ctx.globalAlpha = 0.8;
  let sx = x + w * 0.02;
  while (sx < x + w * 0.97) {
    const bw = w * (0.035 + rng() * 0.05);
    const bh = h * (0.05 + rng() * 0.09);
    const base = y + h * 0.7;
    if (rng() < 0.45) {
      ctx.beginPath();
      ctx.arc(sx + bw / 2, base - bh, bw * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(sx + bw * 0.44, base - bh, bw * 0.12, bh);
    } else {
      ctx.fillRect(sx, base - bh, bw, bh);
      ctx.beginPath();
      ctx.moveTo(sx - bw * 0.08, base - bh);
      ctx.lineTo(sx + bw / 2, base - bh - h * 0.045);
      ctx.lineTo(sx + bw * 1.08, base - bh);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,233,168,0.9)';
      ctx.fillRect(sx + bw * 0.2, base - bh * 0.62, bw * 0.18, bh * 0.22);
      ctx.fillRect(sx + bw * 0.58, base - bh * 0.62, bw * 0.18, bh * 0.22);
      ctx.fillStyle = palette[4];
    }
    sx += bw + w * 0.012;
  }
  ctx.globalAlpha = 1;

  // Foreground tufts and path stones so the lower glass is never empty.
  ctx.strokeStyle = palette[4];
  ctx.lineWidth = Math.max(1.6, w * 0.004);
  for (let i = 0; i < 82; i++) {
    const gx = x + rng() * w;
    const gy = y + h * (0.78 + rng() * 0.2);
    const gh = h * (0.025 + rng() * 0.04);
    ctx.globalAlpha = 0.5 + rng() * 0.4;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx - 3, gy - gh * 0.6, gx - 6, gy - gh);
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 2, gy - gh * 0.7, gx + 5, gy - gh * 1.1);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  glassRibs(ctx, x, y, w, h);
  ctx.restore();
}

/** The ornamental verdigris frame drawn around each panel. */
export function drawPanelFrame(ctx, x, y, w, h, label, palette) {
  ctx.save();
  ctx.strokeStyle = '#0e4f43';
  ctx.lineWidth = 7;
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = '#0e4f43';
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2b134';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e4f43';
  }
  if (label) {
    ctx.font = '700 15px Georgia, serif';
    const tw = ctx.measureText(label).width + 28;
    ctx.fillStyle = '#0e4f43';
    ctx.beginPath();
    ctx.roundRect(x + w / 2 - tw / 2, y + 9, tw, 27, 13);
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fdf3d8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + 23);
  }
  ctx.restore();
}
