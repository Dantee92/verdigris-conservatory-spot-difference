// render.js — painting the two plates. The original is the honest
// scene; the forged panel repaints the same scene with each registered
// forgery applied to its prop (vanished, repainted, tilted, doubled…).
// In Mirror Daily the forged panel is flipped whole, frame and all.

import { drawBackdrop, drawPanelFrame } from './painters.js';
import { drawProp } from './propArt.js';
import { forgeryForProp } from './differences.js';
import { drawSeasonTint, drawSeasonParticles } from './seasons.js';
import { drawForeground } from './foreground.js';
import { drawMarker } from './juice.js';
import { PANEL_LEFT, PANEL_RIGHT } from './layout.js';
import { currentMode } from './state.js';
import { drawExpeditionChip } from './expeditions.js';

const REPAINTS = ['#e63946', '#4361ee', '#ffb703', '#7209b7', '#06d6a0', '#fb7185', '#f4f1de'];

/**
 * The prop as the forger left it on the forged panel: a copy with the
 * trick applied, or null when the trick is to make it vanish. The
 * original panel always paints the prop untouched — except a smuggled
 * prop, which only exists on the forged side.
 */
export function forgedProp(prop, forgery, scene) {
  if (!forgery) return { prop, variant: {}, extra: null };
  const p = { ...prop };
  const variant = {};
  let extra = null;
  switch (forgery.kind) {
    case 'missing':
      return { prop: null, variant, extra };
    case 'added':
      return { prop: p, variant, extra, onlyForged: true };
    case 'recolor': {
      const pool = REPAINTS.filter((c) => c !== prop.color);
      p.color = pool[(scene.id + prop.digit) % pool.length];
      p.color2 = pool[(scene.id + prop.digit + 3) % pool.length];
      break;
    }
    case 'resize':
      p.size = prop.size * (prop.digit % 2 ? 1.5 : 0.58);
      break;
    case 'moved':
      p.x = prop.x + (prop.x < 0.5 ? 0.055 : -0.055);
      p.y = prop.y + 0.028;
      break;
    case 'rotated':
      p.rot = (prop.rot || 0) + 0.62;
      p.flip = -(prop.flip || 1);
      break;
    case 'pattern':
      variant.pattern = prop.digit % 2 ? 'dots' : 'stripes';
      break;
    case 'count':
      extra = { ...prop, x: prop.x + 0.045, y: prop.y + 0.035, size: prop.size * 0.62 };
      break;
    case 'shadow':
      variant.shadow = 'rgba(10,20,40,0.5)';
      break;
    case 'glow':
      variant.glow = true;
      break;
    case 'numeral':
      p.type = 'sign';
      p.digit = (prop.digit % 9) + 1;
      p.size = Math.max(prop.size, 0.062);
      break;
    case 'swapped': {
      const swapTypes = { tree: 'pine', pine: 'tree', house: 'tower', tower: 'house', lantern: 'lamp', lamp: 'lantern', boat: 'fish', fish: 'boat', flower: 'mushroom', mushroom: 'flower', bird: 'butterfly', butterfly: 'bird' };
      p.type = swapTypes[prop.type] || 'flower';
      [p.color, p.color2] = [prop.color2, prop.color];
      break;
    }
    case 'inverted':
      p.rot = (prop.rot || 0) + Math.PI;
      break;
    case 'faded':
      variant.faded = true;
      break;
    default:
      break;
  }
  return { prop: p, variant, extra };
}

/** Paint one panel (backdrop, props, season, markers) into a rectangle. */
export function drawPanel(ctx, game, rect, side, season, time) {
  const { scene, props, forgeries } = game;
  const mode = currentMode(game);
  const mirrored = side === 1 && mode.mirror;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  if (mirrored) {
    ctx.translate(rect.x + rect.w, 0);
    ctx.scale(-1, 1);
    ctx.translate(-rect.x, 0);
  }
  drawBackdrop(ctx, scene, rect.x, rect.y, rect.w, rect.h);

  props.forEach((prop, index) => {
    const forgery = forgeryForProp(forgeries, index);
    let draw = { prop, variant: {}, extra: null };
    if (side === 1) {
      draw = forgedProp(prop, forgery, scene);
    } else if (forgery && forgery.kind === 'added') {
      return; // smuggled in: the original never had it
    } else if (forgery && forgery.kind === 'numeral') {
      draw = { prop: { ...prop, type: 'sign', size: Math.max(prop.size, 0.062) }, variant: {}, extra: null };
    } else if (forgery && forgery.kind === 'shadow') {
      draw = { prop, variant: { shadow: 'rgba(10,20,40,0.16)' }, extra: null };
    }
    if (!draw.prop) return;
    const paint = (pr, variant) => drawProp(
      ctx, pr,
      rect.x + pr.x * rect.w,
      rect.y + pr.y * rect.h,
      pr.size * rect.w,
      scene.palette,
      variant,
    );
    paint(draw.prop, draw.variant);
    if (draw.extra) paint(draw.extra, {});
  });

  // v2 foreground density layer — identical on both panels by seed.
  drawForeground(ctx, scene, rect.x, rect.y, rect.w, rect.h, time, game.stats.settings.reducedMotion);
  drawSeasonTint(ctx, season, rect.x, rect.y, rect.w, rect.h);
  drawSeasonParticles(ctx, season, rect.x, rect.y, rect.w, rect.h, time, game.stats.settings.reducedMotion);
  ctx.restore();

  // Markers sit above the glass, un-mirrored, on both panels.
  for (const f of forgeries) {
    if (!f.found) continue;
    const fx = side === 1 && mode.mirror ? 1 - f.x : f.x;
    drawMarker(
      ctx,
      Math.max(rect.x + 33, Math.min(rect.x + rect.w - 33, rect.x + fx * rect.w)),
      Math.max(rect.y + 33, Math.min(rect.y + rect.h - 33, rect.y + f.y * rect.h)),
      30,
      game.stats.settings.markerStyle,
      Math.max(0, time - f.foundAt),
      game.stats.settings.reducedMotion,
    );
  }
  drawPanelFrame(
    ctx, rect.x, rect.y, rect.w, rect.h,
    side === 0 ? 'ORIGINAL PLATE' : mode.mirror ? 'FORGED PLATE · MIRRORED' : 'FORGED PLATE',
    scene.palette,
  );
}

/** Both panels plus the magnifier lens when the hunter leans in. */
export function drawPlates(ctx, game, season, time) {
  drawPanel(ctx, game, PANEL_LEFT, 0, season, time);
  drawPanel(ctx, game, PANEL_RIGHT, 1, season, time);
  if (game.magnifier && game.screen === 'play') drawMagnifier(ctx, game, season, time);
  if (game.reticle.visible && game.screen === 'play') {
    const rect = game.reticle.panel === 0 ? PANEL_LEFT : PANEL_RIGHT;
    const cx = rect.x + game.reticle.x * rect.w;
    const cy = rect.y + game.reticle.y * rect.h;
    ctx.save();
    ctx.strokeStyle = '#e4572e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy);
    ctx.lineTo(cx - 14, cy);
    ctx.moveTo(cx + 14, cy);
    ctx.lineTo(cx + 34, cy);
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx, cy - 14);
    ctx.moveTo(cx, cy + 14);
    ctx.lineTo(cx, cy + 34);
    ctx.stroke();
    ctx.restore();
  }
  drawExpeditionChip(ctx, game);
}

/** A brass lens that repaints the plate beneath it at 1.9× zoom. */
export function drawMagnifier(ctx, game, season, time) {
  const { x, y } = game.pointer;
  const rect = x < 640 ? PANEL_LEFT : PANEL_RIGHT;
  const side = x < 640 ? 0 : 1;
  if (x < rect.x || x > rect.x + rect.w || y < rect.y || y > rect.y + rect.h) return;
  const zoom = 1.9;
  const radius = 104;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);
  drawPanel(ctx, game, rect, side, season, time);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#0e4f43';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + radius * 0.72, y + radius * 0.72);
  ctx.lineTo(x + radius * 1.25, y + radius * 1.25);
  ctx.stroke();
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('1.9×', x, y - radius - 10);
  ctx.restore();
}
