// layout.js — the conservatory floor plan: a fixed 1280×720 stage that
// scales to any window, the two panel rectangles, and the shared drawing
// helpers (buttons, chips, ornamental rules) every screen builds with.

export const STAGE_W = 1280;
export const STAGE_H = 720;

export const PANEL_LEFT = { x: 34, y: 124, w: 588, h: 444 };
export const PANEL_RIGHT = { x: 658, y: 124, w: 588, h: 444 };

export const INK = '#122e28';
export const PAPER = '#fdf6e0';
export const VERDIGRIS = '#0e4f43';
export const VERDIGRIS_DARK = '#08332b';
export const GOLD = '#c9973f';
export const GOLD_LIGHT = '#f2b134';
export const CORAL = '#e4572e';

/** Fit the stage into the window, letterboxed, and return the transform. */
export function fitStage(canvas, ctx) {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  const offsetX = (window.innerWidth - STAGE_W * scale) / 2;
  const offsetY = (window.innerHeight - STAGE_H * scale) / 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#06231d';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  return { scale, offsetX, offsetY };
}

/** Convert a pointer event to stage coordinates. */
export function pointerToStage(event, view) {
  return {
    x: (event.clientX - view.offsetX) / view.scale,
    y: (event.clientY - view.offsetY) / view.scale,
  };
}

/** Rounded rectangle path. */
export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** A brass-rimmed button; registers itself in `buttons` for hit testing. */
export function drawButton(ctx, buttons, id, x, y, w, h, label, opts = {}) {
  const hover = opts.hoverId === id;
  const active = !!opts.active;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, h / 2.6);
  ctx.fillStyle = active ? GOLD_LIGHT : hover ? '#17685a' : VERDIGRIS;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = active ? INK : PAPER;
  ctx.font = `700 ${opts.fontSize || 17}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  buttons.push({ id, x, y, w, h });
}

/** A small labelled chip (mode tag, season, difficulty). */
export function drawChip(ctx, x, y, label, fill = VERDIGRIS, text = PAPER) {
  ctx.save();
  ctx.font = '700 14px Georgia, serif';
  const w = ctx.measureText(label).width + 26;
  roundRectPath(ctx, x, y, w, 27, 13);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 14);
  ctx.restore();
  return w;
}

/** Ornamental rule: a line with a diamond at its centre. */
export function drawOrnamentRule(ctx, x, y, w, color = GOLD) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w / 2 - 14, y);
  ctx.moveTo(x + w / 2 + 14, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.save();
  ctx.translate(x + w / 2, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();
  ctx.restore();
}

/** Five-star row, filled up to `earned`. */
export function drawStars(ctx, cx, cy, earned, size = 15) {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const x = cx + (i - 2) * size * 1.7;
    ctx.fillStyle = i < earned ? GOLD_LIGHT : 'rgba(255,255,255,0.22)';
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
      const r = k % 2 === 0 ? size : size * 0.45;
      const px = x + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** Is a stage point inside a rectangle? */
export function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}
