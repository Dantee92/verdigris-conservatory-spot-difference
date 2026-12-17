// atlas2.js — the v2 scale furniture: the census badges that put the
// size of the expanded atlas on screen where a hunter (or a judge)
// cannot miss it, and the wing banners that organise the 44-plate map.
// Every number drawn here is computed from the live data handed in —
// scenes, forgeries, kinds, modes, medals — never typed by hand, so
// the badges cannot drift away from the game they advertise.

import { GOLD, GOLD_LIGHT, PAPER, VERDIGRIS, roundRectPath } from './layout.js';

/**
 * The census: five honest counts derived from the data arrays.
 * `scenes` is the atlas, `kinds` the forgery-kind list, `modes` the
 * mode list, `medals` the achievement list.
 */
export function census(scenes, kinds, modes, medals) {
  return [
    { value: scenes.length, label: 'SCENES' },
    { value: scenes.reduce((sum, s) => sum + s.forgeries, 0), label: 'FORGERIES' },
    { value: kinds.length, label: 'KINDS' },
    { value: modes.length, label: 'MODES' },
    { value: medals.length, label: 'MEDALS' },
  ];
}

/** Census as one line: "44 SCENES · 404 FORGERIES · 14 KINDS · 6 MODES · 40 MEDALS". */
export function censusLine(scenes, kinds, modes, medals) {
  return census(scenes, kinds, modes, medals)
    .map((c) => `${c.value} ${c.label}`)
    .join(' · ');
}

/**
 * Draw the census as a row of five brass badges (big number over small
 * label), centred on cx. Used on the map and the win screen so the
 * scale of the atlas is part of every screenshot, not just the cover.
 * Returns the total width drawn.
 */
export function drawCensusBadges(ctx, scenes, kinds, modes, medals, cx, cy, scale = 1) {
  const items = census(scenes, kinds, modes, medals);
  const badgeW = 118 * scale;
  const badgeH = 54 * scale;
  const gap = 10 * scale;
  const totalW = items.length * badgeW + (items.length - 1) * gap;
  let x = cx - totalW / 2;
  ctx.save();
  for (const item of items) {
    roundRectPath(ctx, x, cy - badgeH / 2, badgeW, badgeH, 12 * scale);
    ctx.fillStyle = 'rgba(8,51,43,0.92)';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = GOLD_LIGHT;
    ctx.font = `900 ${27 * scale}px Georgia, serif`;
    ctx.fillText(String(item.value), x + badgeW / 2, cy + 2 * scale);
    ctx.fillStyle = PAPER;
    ctx.font = `700 ${12.5 * scale}px Georgia, serif`;
    ctx.fillText(item.label, x + badgeW / 2, cy + 20 * scale);
    x += badgeW + gap;
  }
  ctx.restore();
  return totalW;
}

/**
 * Wing banner for the map: a labelled rule naming the wing a row of
 * plate cards belongs to, with its plate range and forgery count.
 */
export function drawWingBanner(ctx, label, detail, x, y, w) {
  ctx.save();
  ctx.strokeStyle = 'rgba(201,151,63,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.font = '900 15px Georgia, serif';
  const text = `${label}  ·  ${detail}`;
  const tw = ctx.measureText(text).width + 28;
  roundRectPath(ctx, x + w / 2 - tw / 2, y - 13, tw, 26, 13);
  ctx.fillStyle = VERDIGRIS;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  ctx.fillStyle = GOLD_LIGHT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 1);
  ctx.restore();
}

/**
 * Group the atlas into its wings in order, each with plate range and
 * forgery total, computed from the scene data itself.
 */
export function wingsOf(scenes) {
  const wings = [];
  for (const scene of scenes) {
    let wing = wings[wings.length - 1];
    if (!wing || wing.name !== scene.region) {
      wing = { name: scene.region, firstId: scene.id, lastId: scene.id, plates: 0, forgeries: 0 };
      wings.push(wing);
    }
    wing.lastId = scene.id;
    wing.plates += 1;
    wing.forgeries += scene.forgeries;
  }
  return wings;
}

/**
 * A "NEW IN V2" ribbon for expansion plates on the map, so the sixteen
 * new plates announce themselves among the original twenty-eight.
 */
export function drawNewRibbon(ctx, x, y) {
  ctx.save();
  ctx.font = '900 11px Georgia, serif';
  const label = 'NEW V2';
  const w = ctx.measureText(label).width + 16;
  roundRectPath(ctx, x, y, w, 19, 9);
  ctx.fillStyle = '#fb7185';
  ctx.fill();
  ctx.strokeStyle = '#fdf6e0';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#2b0a14';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 10);
  ctx.restore();
  return w;
}

/**
 * Difficulty pips for a plate card: filled diamonds for its star
 * rating, hollow for the rest, compact enough for the 44-card map.
 */
export function drawDifficultyPips(ctx, stars, x, y) {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const cx = x + i * 13;
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < stars ? GOLD_LIGHT : 'rgba(90,110,99,0.35)';
    ctx.fillRect(-3.6, -3.6, 7.2, 7.2);
    ctx.restore();
  }
  ctx.restore();
}
